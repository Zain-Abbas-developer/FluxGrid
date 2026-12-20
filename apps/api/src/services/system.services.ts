
import mongoose from "mongoose";

import { redisConnection } from "../config/redis.js";
import { logger } from "../utils/logger.js";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

export class SystemService {
  getSystemInformation() {
    return {
      name: "FluxGrid",
      platform: "Distributed Jobs Platform",
      environment: process.env.NODE_ENV ?? "development",
      version: process.env.npm_package_version ?? "1.0.0",
      uptime: process.uptime(),
      nodeVersion: process.version,
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
    };
  }

  async getInfrastructureStatus() {
    let redisStatus = "DISCONNECTED";

    try {
      redisStatus = redisConnection.status.toUpperCase();
    } catch {
      redisStatus = "ERROR";
    }

    return {
      mongodb:
        mongoose.connection.readyState === 1
          ? "CONNECTED"
          : "DISCONNECTED",
      redis: redisStatus,
      process: "RUNNING",
      uptime: process.uptime(),
    };
  }

  async updateRuntimeConfiguration(
    key: string,
    value: unknown
  ) {
    const allowedKeys = [
      "LOG_LEVEL",
    ];

    if (!allowedKeys.includes(key)) {
      throw new AppError(
        "Configuration cannot be modified at runtime",
        400,
        ERROR_CODES.VALIDATION_ERROR
      );
    }

    if (
      key === "LOG_LEVEL" &&
      typeof value !== "string"
    ) {
      throw new AppError(
        "Invalid log level",
        400,
        ERROR_CODES.VALIDATION_ERROR
      );
    }

    logger.warn(
      { key },
      "Runtime configuration change requested"
    );

    return {
      key,
      value,
      message: "Configuration change recorded",
    };
  }
}

export const systemService = new SystemService();
