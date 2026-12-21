
import { Queue, type Worker } from "bullmq";
import { redis } from "../config/redis.js";

export const deadLetterQueue = new Queue(
  "dead-letter",
  {
    connection: redis,
  }
);

export function attachWorkerEvents(
  worker: Worker,
  queueName: string
) {
  worker.on("completed", (job) => {
    console.log(
      `${queueName} completed job: ${job.id}`
    );
  });

  worker.on("failed", async (job, error) => {
    if (!job) return;

    console.error(
      `${queueName} job ${job.id} failed:`,
      error.message
    );

    const maxAttempts =
      job.opts.attempts ?? 1;

    if (job.attemptsMade < maxAttempts) {
      return;
    }

    try {
      await deadLetterQueue.add(
        "failed-job",
        {
          originalJobId: job.data.jobId,
          organizationId: job.data.organizationId,
          originalQueue: queueName,
          jobData: job.data,
          error: error.message,
          attempts: job.attemptsMade,
          failedAt: new Date().toISOString(),
        }
      );

      console.error(
        `Job ${job.id} moved to DLQ`
      );
    } catch (dlqError) {
      console.error(
        "Failed to move job to DLQ:",
        dlqError
      );
    }
  });

  worker.on("error", (error) => {
    console.error(
      `${queueName} worker error:`,
      error
    );
  });
}
