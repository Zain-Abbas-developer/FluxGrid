
import { Worker } from "bullmq";

import { redis } from "../config/redis.js";

import { processEmailJob } from "../processors/email.processor.js";

import { attachWorkerEvents } from "./dead-letter.js";

export const emailWorker = new Worker(
  "email",
  processEmailJob,
  {
    connection: redis,
    concurrency: Number(
      process.env.EMAIL_CONCURRENCY || 5
    ),
  }
);

attachWorkerEvents(emailWorker, "email");

console.log("Email worker registered");
