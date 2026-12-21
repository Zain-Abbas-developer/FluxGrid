
import { jobRepository } from "../repositories/job.repository.js";

import { organizationRepository } from "../repositories/organization.repository.js";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";
import { logger } from "../utils/logger.js";

import type { CreateJobData, QueueName, JobPriority } from "../repositories/job.repository.js";

interface JobDispatcherInput {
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

export type CreateJobRequest =
  Omit<CreateJobData, "priority" | "queueName"> & {
    type: string;
    priority: number;
    queueName?: QueueName;
    maxRetries?: number;
    timeout?: number;
  };

type JobDispatcher = (job: {
  id: string;
  organizationId: string;
  name: string;
  type: string;
  payload: Record<string, unknown>;
  queueName: QueueName;
  priority: string;
  maxAttempts: number;
  timeoutMs: number;
  scheduledAt: Date;
}) => Promise<void>;

let dispatchJob: JobDispatcher | undefined;

export const configureJobDispatcher = (
  dispatcher: JobDispatcher
) => {
  dispatchJob = dispatcher;
};

// function resolveQueue(type: string): QueueName {
//   const normalized = type.toLowerCase().trim();

//   if (
//     ["email", "report", "data", "compute"].includes(normalized)
//   ) {
//     return normalized;
//   }

//   return "compute";
// }

function resolveQueue(type: string): QueueName {
  const normalized = type.toLowerCase().trim();

  switch (normalized) {
    case "email":
    case "report":
    case "data":
    case "compute":
      return normalized;
    default:
      return "compute";
  }
}

function resolvePriority(value: number): JobPriority {
  if (value <= 2) return "CRITICAL";
  if (value <= 4) return "HIGH";
  if (value <= 7) return "NORMAL";

  return "LOW";
}

export class JobService {
  async createJob(
    data: CreateJobRequest
  ) {
    const organizationId = String(data.organizationId);

    if (!dispatchJob) {
      throw new AppError(
        "Job dispatcher is not configured",
        503,
        ERROR_CODES.INTERNAL_SERVER_ERROR
      );
    }

    const slot =
      await organizationRepository.reserveJobSlot(
        organizationId
      );

    if (!slot) {
      throw new AppError(
        "Organization job quota exceeded or organization inactive",
        429,
        ERROR_CODES.TOO_MANY_REQUESTS
      );
    }

    const type = data.type.toLowerCase().trim();

    const queueName = resolveQueue(type);

    const maxAttempts = (data.maxRetries ?? 3) + 1;

    const timeoutMs = data.timeout ?? 60000;

    const scheduledAt = data.scheduledAt;

    const createData = {
      ...data,

      type,

      queueName,

      priority: resolvePriority(data.priority),

      maxAttempts,

      timeoutMs,

      scheduledAt,

      status: "QUEUED" as const,
    };

    let job;

    try {
      job = await jobRepository.create(createData);
    } catch (error) {
      await organizationRepository.releaseActiveJobSlot(
        organizationId
      );

      throw error;
    }

    try {
      await dispatchJob({
        id: String(job.id),
        organizationId,
        name: job.name,
        type: job.type,
        payload: job.payload as Record<string, unknown>,
        queueName: job.queueName,
        priority: job.priority,
        maxAttempts: job.maxAttempts,
        timeoutMs: job.timeoutMs,
        scheduledAt: job.scheduledAt,
      });

      logger.info(
        {
          jobId: job.id,
          queueName,
        },
        "Job dispatched successfully"
      );
    } catch (error) {
      logger.error(
        {
          err: error,
          jobId: job.id,
        },
        "Job dispatch failed"
      );

      throw new AppError(
        "Job was saved but dispatch failed; reconciliation required",
        503,
        ERROR_CODES.REDIS_ERROR
      );
    }

    return job;
  }

  async getJob(
    id: string,
    organizationId: string
  ) {
    const job =
      await jobRepository.findByIdAndOrganization(
        id,
        organizationId
      );

    if (!job) {
      throw new AppError(
        "Job not found",
        404,
        ERROR_CODES.JOB_NOT_FOUND
      );
    }

    return job;
  }

  async getJobs(options: {
    organizationId: string;
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    createdBy?: string;
    workflowId?: string;
    search?: string;
  }) {
    return jobRepository.findAll(options);
  }

  async cancelJob(
    id: string,
    organizationId: string
  ) {
    const job = await jobRepository.cancelJob(
      id,
      organizationId
    );

    if (!job) {
      throw new AppError(
        "Job cannot be cancelled or was not found",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return job;
  }

  async retryJob(
    id: string,
    organizationId: string
  ) {
    if (!dispatchJob) {
      throw new AppError(
        "Job dispatcher is not configured",
        503,
        ERROR_CODES.INTERNAL_SERVER_ERROR
      );
    }

    const job = await this.getJob(
      id,
      organizationId
    );

    if (job.status !== "FAILED") {
      throw new AppError(
        "Only failed jobs can be manually retried",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    const updated =
      await jobRepository.prepareManualRetry(
        id,
        organizationId
      );

    if (!updated) {
      throw new AppError(
        "Job state changed; retry again",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    try {
      await dispatchJob({
        id: String(updated.id),
        organizationId,
        name: updated.name,
        type: updated.type,
        payload: updated.payload as Record<string, unknown>,
        queueName: updated.queueName,
        priority: updated.priority,
        maxAttempts: updated.maxAttempts,
        timeoutMs: updated.timeoutMs,
        scheduledAt: new Date(),
        // dispatchKey?: string,
      });

      return updated;
    } catch (error) {
      logger.error(
        { err: error, jobId: id },
        "Manual retry dispatch failed"
      );

      throw new AppError(
        "Retry dispatch failed; reconciliation required",
        503,
        ERROR_CODES.REDIS_ERROR
      );
    }
  }

  async getJobStatistics(
    organizationId: string
  ) {
    return jobRepository.countByStatus(
      organizationId
    );
  }
}

export const jobService = new JobService();
