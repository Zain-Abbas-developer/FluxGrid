
import type { Job as BullJob } from "bullmq";
import { Job } from "../models/job.model.js";

export interface FluxJobData {
  jobId: string;
  organizationId: string;
  name: string;
  type: string;
  payload: Record<string, unknown>;
  timeoutMs: number;
}

type Executor = (
  data: FluxJobData,
  bullJob: BullJob<FluxJobData>
) => Promise<unknown>;

export async function executeFluxJob(
  bullJob: BullJob<FluxJobData>,
  executor: Executor
) {
  const data = bullJob.data;

  if (!data.jobId || !data.organizationId) {
    throw new Error(
      "jobId and organizationId are required"
    );
  }

  const claimedJob = await Job.findOneAndUpdate(
    {
      _id: data.jobId,
      organizationId: data.organizationId,

      status: {
        $in: ["QUEUED", "RETRYING", "ACTIVE"],
      },
    },
    {
      $set: {
        status: "ACTIVE",
        startedAt: new Date(),
        workerId: `worker-${process.pid}`,
      },

      $inc: {
        attempts: 1,
      },
    },
    {
      new: true,
    }
  );

  // A completed/cancelled job must not execute again.
  if (!claimedJob) {
    console.warn(
      `Job ${data.jobId} skipped: unavailable or already finished`
    );

    return {
      skipped: true,
      jobId: data.jobId,
    };
  }

  try {
    const result = await executor(data, bullJob);

    await Job.findOneAndUpdate(
      {
        _id: data.jobId,
        organizationId: data.organizationId,
        status: "ACTIVE",
      },
      {
        $set: {
          status: "COMPLETED",
          result,
          completedAt: new Date(),
          error: {
            code: null,
            message: null,
            stack: null,
          },
        },
      }
    );

    return result;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown worker error";

    const stack =
      error instanceof Error
        ? error.stack
        : undefined;

    const currentAttempt =
      bullJob.attemptsMade + 1;

    const maxAttempts =
      bullJob.opts.attempts ?? 1;

    const finalFailure =
      currentAttempt >= maxAttempts;

    await Job.findOneAndUpdate(
      {
        _id: data.jobId,
        organizationId: data.organizationId,
        status: "ACTIVE",
      },
      {
        $set: {
          status: finalFailure
            ? "FAILED"
            : "RETRYING",

          error: {
            code: "WORKER_EXECUTION_ERROR",
            message,
            stack: finalFailure ? stack : null,
          },

          ...(finalFailure
            ? { completedAt: new Date() }
            : {}),
        },
      }
    );

    console.error(
      `Job ${data.jobId} failed: ${message}`
    );

    throw error;
  }
}
