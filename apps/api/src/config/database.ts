
import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export const connectDatabase = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      logger.info("MongoDB is already connected");
      return;
    }

    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 50,
      minPoolSize: 5,
      autoIndex: env.NODE_ENV !== "production",
    });

    logger.info(
      {
        host: mongoose.connection.host,
        database: mongoose.connection.name,
      },
      "MongoDB connected successfully"
    );
  } catch (error) {
    logger.error({ err: error }, "MongoDB connection failed");
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 0) {
      return;
    }

    await mongoose.disconnect();

    logger.info("MongoDB disconnected successfully");
  } catch (error) {
    logger.error({ err: error }, "MongoDB disconnection failed");
    throw error;
  }
};

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB connection lost");
});

mongoose.connection.on("reconnected", () => {
  logger.info("MongoDB connection restored");
});
