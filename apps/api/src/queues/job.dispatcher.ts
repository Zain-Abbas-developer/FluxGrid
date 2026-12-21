
import {
  emailQueue,
  reportQueue,
  dataQueue,
  computeQueue,
} from "./job.queue.js";

export interface DispatchJobInput {
  id: string;
  organizationId: string;
  name: string;
  type: string;
  payload: Record<string, unknown>;
  queueName: string;
  priority: string;
  maxAttempts: number;
  timeoutMs: number;
  scheduledAt?: Date;
  dispatchKey?: string;
}

const queues = {
  email: emailQueue,
  report: reportQueue,
  data: dataQueue,
  compute: computeQueue,
};

function resolveQueue(type: string): keyof typeof queues {
  const normalized = type.toLowerCase().trim();

  if (
    normalized === "email" ||
    normalized === "report" ||
    normalized === "data" ||
    normalized === "compute"
  ) {
    return normalized;
  }

  return "compute";
}

// function resolvePriority(priority: string): JobPriority {
//   switch (priority) {
//     case "CRITICAL":
//       return 1;

//     case "HIGH":
//       return 5;

//     case "NORMAL":
//       return 10;

//     case "LOW":
//       return 20;

//     default:
//       return 10;
//   }
// }

type JobPriority = number;

function resolvePriority(priority: string): JobPriority {
  switch (priority) {
    case "CRITICAL":
      return 1;
    case "HIGH":
      return 2;
    case "NORMAL":
      return 5;
    case "LOW":
      return 10;
    default:
      return 5;
  }
}

export async function dispatchFluxJob(
  job: DispatchJobInput
): Promise<void> {
  const queueName = resolveQueue(job.type);

  const queue = queues[queueName];

  const delay = job.scheduledAt
    ? Math.max(
        0,
        job.scheduledAt.getTime() - Date.now()
      )
    : 0;

  await queue.add(
    job.type,
    {
      jobId: job.id,
      organizationId: job.organizationId,
      name: job.name,
      type: job.type,
      payload: job.payload,
      timeoutMs: job.timeoutMs,
    },
    {
      jobId: job.dispatchKey ?? job.id,

      attempts: job.maxAttempts,

      backoff: {
        type: "exponential",
        delay: 1000,
      },

      priority: resolvePriority(job.priority),

      delay,

      removeOnComplete: 1000,

      removeOnFail: 5000,
    }
  );
}

export async function closeJobQueues() {
  await Promise.all([
    emailQueue.close(),
    reportQueue.close(),
    dataQueue.close(),
    computeQueue.close(),
  ]);
}