
import { Redis } from "ioredis";

export const redis = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: Number(process.env.REDIS_PORT || 6379),

  password: process.env.REDIS_PASSWORD || undefined,

  maxRetriesPerRequest: null,

  enableReadyCheck: true,
});

redis.on("connect", () => {
  console.log("Worker Redis connecting...");
});

redis.on("ready", () => {
  console.log("Worker Redis ready");
});

redis.on("error", (error) => {
  console.error("Worker Redis error:", error);
});

redis.on("close", () => {
  console.warn("Worker Redis connection closed");
});
