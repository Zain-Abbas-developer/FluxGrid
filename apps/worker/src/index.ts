
import "dotenv/config";

import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";

import { redis } from "./config/redis.js";

import {
  computeWorker,
  emailWorker,
  reportWorker,
  dataWorker,
  deadLetterQueue,
} from "./workers/index.js";

const workers = [
  computeWorker,
  emailWorker,
  reportWorker,
  dataWorker,
];

async function startWorker() {
  try {
    await connectDatabase();

    await redis.ping();

    console.log("--------------------------------");
    console.log("FluxGrid Worker Started");
    console.log("--------------------------------");

    console.log("Compute Worker: Ready");
    console.log("Email Worker: Ready");
    console.log("Report Worker: Ready");
    console.log("Data Worker: Ready");
    console.log("Dead Letter Queue: Ready");

    console.log("--------------------------------");
  } catch (error) {
    console.error(
      "Worker startup failed:",
      error
    );

    await shutdown("startup_failure");

    process.exitCode = 1;
  }
}

let shuttingDown = false;

async function shutdown(signal: string) {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log(
    `${signal} received. Shutting down FluxGrid workers...`
  );

  try {
    await Promise.all(
      workers.map((worker) => worker.close())
    );

    await deadLetterQueue.close();

    await redis.quit();

    await disconnectDatabase();

    console.log("Worker shutdown completed");
  } catch (error) {
    console.error(
      "Worker shutdown error:",
      error
    );

    process.exitCode = 1;
  }
}

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

await startWorker();
