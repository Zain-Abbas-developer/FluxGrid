
import type {
  RequestHandler,
} from "express";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export const createRateLimiter = ({
  windowMs,
  maxRequests,
}: RateLimitOptions): RequestHandler => {
  const requests = new Map<string, RateLimitEntry>();

  let lastCleanup = Date.now();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || "unknown";

    if (now - lastCleanup > windowMs) {
      for (const [ip, entry] of requests) {
        if (entry.resetAt <= now) {
          requests.delete(ip);
        }
      }

      lastCleanup = now;
    }

    let entry = requests.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = {
        count: 0,
        resetAt: now + windowMs,
      };
    }

    entry.count += 1;
    requests.set(key, entry);

    res.setHeader("RateLimit-Limit", maxRequests);
    res.setHeader(
      "RateLimit-Remaining",
      Math.max(0, maxRequests - entry.count)
    );

    if (entry.count > maxRequests) {
      res.setHeader(
        "Retry-After",
        Math.ceil((entry.resetAt - now) / 1000)
      );

      return next(
        new AppError(
          "Too many requests. Please try again later.",
          429,
          ERROR_CODES.TOO_MANY_REQUESTS
        )
      );
    }

    next();
  };
};

export const globalRateLimiter: RequestHandler = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 100,
});

export const authRateLimiter: RequestHandler = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
});
