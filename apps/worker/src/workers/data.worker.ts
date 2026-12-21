
import { Worker } from "bullmq";

import { redis } from "../config/redis.js";

import { processDataJob } from "../processors/data.processor.js";

import { attachWorkerEvents } from "./dead-letter.js";

export const dataWorker = new Worker(
  "data",
  processDataJob,
  {
    connection: redis,
    concurrency: Number(
      process.env.DATA_CONCURRENCY || 3
    ),
  }
);

attachWorkerEvents(dataWorker, "data");

console.log("Data worker registered");
