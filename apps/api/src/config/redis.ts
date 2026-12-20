import { Redis } from "ioredis";                          // ← FIX 1: named import
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export const redisConnection = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD || undefined,

  maxRetriesPerRequest: null,

  enableReadyCheck: true,

  lazyConnect: true,

  retryStrategy(times: number) {                          // ← FIX 2: explicit type
    const delay = Math.min(times * 500, 5000);

    logger.warn(
      { attempt: times, delay },
      "Retrying Redis connection"
    );

    return delay;
  },
});

redisConnection.on("connect", () => {
  logger.info("Redis connection established");
});

redisConnection.on("ready", () => {
  logger.info("Redis is ready to accept commands");
});

redisConnection.on("error", (error: Error) => {           // ← FIX 3: explicit type
  logger.error({ err: error }, "Redis connection error");
});

redisConnection.on("close", () => {
  logger.warn("Redis connection closed");
});

redisConnection.on("reconnecting", () => {
  logger.warn("Redis reconnecting...");
});

export const connectRedis = async (): Promise<void> => {
  try {
    if (redisConnection.status === "ready") {
      logger.info("Redis is already connected");
      return;
    }

    if (redisConnection.status === "wait") {
      await redisConnection.connect();
    }

    await redisConnection.ping();

    logger.info("Redis connection verified successfully");
  } catch (error) {
    logger.error({ err: error }, "Redis connection failed");
    throw error;
  }
};

export const disconnectRedis = async (): Promise<void> => {
  try {
    if (redisConnection.status === "end") {
      return;
    }

    await redisConnection.quit();

    logger.info("Redis disconnected successfully");
  } catch (error) {
    logger.error({ err: error }, "Redis disconnection failed");
    throw error;
  }
};