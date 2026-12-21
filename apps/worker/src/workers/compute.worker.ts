
import { Worker } from "bullmq";

import { redis } from "../config/redis.js";

import { processComputeJob } from "../processors/compute.processor.js";

import { attachWorkerEvents } from "./dead-letter.js";

export const computeWorker = new Worker(
  "compute",
  processComputeJob,
  {
    connection: redis,
    concurrency: Number(
      process.env.COMPUTE_CONCURRENCY || 5
    ),
  }
);

attachWorkerEvents(computeWorker, "compute");

console.log("Compute worker registered");
