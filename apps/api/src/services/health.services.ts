
import mongoose from "mongoose";

import { redisConnection } from "../config/redis.js";

export class HealthService {
  async checkDatabase() {
    const connected =
      mongoose.connection.readyState === 1;

    return {
      service: "mongodb",
      status: connected ? "UP" : "DOWN",
      readyState: mongoose.connection.readyState,
    };
  }

  async checkRedis() {
    try {
      const result = await redisConnection.ping();

      return {
        service: "redis",
        status: result === "PONG" ? "UP" : "DOWN",
      };
    } catch {
      return {
        service: "redis",
        status: "DOWN",
      };
    }
  }

  async checkHealth() {
    const [database, redis] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
    ]);

    const healthy =
      database.status === "UP" &&
      redis.status === "UP";

    return {
      status: healthy ? "HEALTHY" : "DEGRADED",
      services: {
        api: "UP",
        database,
        redis,
      },
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }

  getLiveness() {
    return {
      status: "ALIVE",
      timestamp: new Date().toISOString(),
    };
  }

  async getReadiness() {
    const health = await this.checkHealth();

    return {
      ready: health.status === "HEALTHY",
      ...health,
    };
  }
}

export const healthService = new HealthService();
