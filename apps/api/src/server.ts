
import { createServer } from "node:http";

import app from "./app.js";

import { env } from "./config/env.js";
import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";

import { 
  configureJobDispatcher
} from "./services/job.services.js";
import { 
  dispatchFluxJob 
} from './queues/job.dispatcher.js';
import {
  closeJobQueues
} from './queues/job.dispatcher.js';

import {
  connectRedis,
  disconnectRedis,
} from "./config/redis.js";

import { logger } from "./utils/logger.js";

const server = createServer(app as any);

let shuttingDown = false;

const startServer = async (): Promise<void> => {
  try {
    logger.info("Starting FluxGrid API...");

    await connectDatabase();

    await connectRedis();

    configureJobDispatcher(dispatchFluxJob);

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);

      server.listen(env.PORT, () => {
        server.removeListener("error", reject);
        resolve();
      });
    });

    logger.info(
      {
        port: env.PORT,
        environment: env.NODE_ENV,
        api: env.API_PREFIX,
      },
      "FluxGrid API started successfully"
    );
  } catch (error) {
    logger.fatal({ err: error }, "API startup failed");

    await shutdown("startup_failure");

    process.exitCode = 1;
  }
};

const shutdown = async (signal: string): Promise<void> => {
  if (shuttingDown) return;

  shuttingDown = true;

  logger.info({ signal }, "Shutting down FluxGrid API...");

  try {
    if (server.listening) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }

    await closeJobQueues();
    await disconnectRedis();
    await disconnectDatabase();

    logger.info("FluxGrid API shutdown completed");
  } catch (error) {
    logger.error({ err: error }, "Shutdown encountered an error");
    process.exitCode = 1;
  }
};

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

void startServer();
