
import type { RequestHandler } from "express";
import mongoose from "mongoose";
import { redisConnection } from "../config/redis.js";

export const liveness: RequestHandler = (_req, res) => {
  res.status(200).json({
    success: true,
    status: "alive",
    service: "fluxgrid-api",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};

export const readiness: RequestHandler = async (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  let redisConnected = false;

  try {
    if (redisConnection.status === "ready") {
      await redisConnection.ping();
      redisConnected = true;
    }
  } catch {
    redisConnected = false;
  }

  const ready = databaseConnected && redisConnected;

  res.status(ready ? 200 : 503).json({
    success: ready,
    status: ready ? "ready" : "not_ready",

    services: {
      database: databaseConnected ? "connected" : "disconnected",
      redis: redisConnected ? "connected" : "disconnected",
    },

    timestamp: new Date().toISOString(),
  });
};
