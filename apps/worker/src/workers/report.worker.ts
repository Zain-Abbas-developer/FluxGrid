
import { Worker } from "bullmq";

import { redis } from "../config/redis.js";

import { processReportJob } from "../processors/report.processor.js";

import { attachWorkerEvents } from "./dead-letter.js";

export const reportWorker = new Worker(
  "report",
  processReportJob,
  {
    connection: redis,
    concurrency: Number(
      process.env.REPORT_CONCURRENCY || 2
    ),
  }
);

attachWorkerEvents(reportWorker, "report");

console.log("Report worker registered");
