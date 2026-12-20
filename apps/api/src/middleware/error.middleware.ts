
import type {
  ErrorRequestHandler,
  Request,
  Response, NextFunction,
} from "express";

export { handleError as errormiddleware } from '../errors/error.handle.js';

import { logger } from "../utils/logger.js";
import { env } from "../config/env.js";

export const errorMiddleware: ErrorRequestHandler = (
  error: any,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const statusCode =
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status <= 599
      ? error.status
      : error.statusCode >= 400 &&
          error.statusCode <= 599
        ? error.statusCode
        : 500;

  logger.error(
    {
      err: error,
      method: req.method,
      path: req.originalUrl,
    },
    "Request failed"
  );

  res.status(statusCode).json({
    success: false,

    message:
      statusCode === 500 && env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message || "Something went wrong",

    ...(env.NODE_ENV !== "production" && {
      stack: error.stack,
    }),
  });
};
