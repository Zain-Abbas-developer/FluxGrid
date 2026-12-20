import { jobRepository } from '../repositories/job.repository.js';
import { organizationRepository } from '../repositories/organization.repository.js';

import { AppError } from '../errors/AppError.js';
import { ERROR_CODES } from '../errors/error.code.js';
import { logger } from '../utils/logger.js';

import type { CreateJobData } from '../repositories/job.repository.js';

type JobDispatcher = (job: {
  id: string;
  organizationId: string;
  payload: Record<string, unknown>;
  queueName: string;
  priority: string;
}) => Promise<void>;

let dispatchJob: JobDispatcher | undefined;

export const configureJobDispatcher = (dispatcher: JobDispatcher) => {
  dispatchJob = dispatcher;
};

export class JobService {
  async createJob(data: CreateJobData) {
    const organizationId = String(data.organizationId);

    if (!dispatchJob) {
      throw new AppError(
        'Job dispatcher is not configured',
        503,
        ERROR_CODES.INTERNAL_SERVER_ERROR,
      );
    }

    const slot = await organizationRepository.reserveJobSlot(organizationId);

    if (!slot) {
      throw new AppError(
        'Organization job quota exceeded or organization inactive',
        429,
        ERROR_CODES.TOO_MANY_REQUESTS,
      );
    }

    let job;

    try {
      job = await jobRepository.create({
        ...data,
        status: 'QUEUED',
      });
    } catch (error) {
      await organizationRepository.releaseActiveJobSlot(organizationId);
      throw error;
    }

    try {
      await dispatchJob({
        id: job.id,
        organizationId,
        payload: data.payload,
        queueName: job.queueName,
        priority: job.priority,
      });

      logger.info({ jobId: job.id }, 'Job submitted to dispatcher');
    } catch (error) {
      logger.error({ err: error, jobId: job.id }, 'Job dispatch failed');

      // Do not release the slot here: the persisted job
      // requires reconciliation before its reservation is released.
      throw new AppError(
        'Job was saved but dispatch failed; reconciliation required',
        503,
        ERROR_CODES.DATABASE_ERROR,
      );
    }

    return job;
  }

  async getJob(id: string, organizationId: string) {
    const job = await jobRepository.findByIdAndOrganization(id, organizationId);

    if (!job) {
      throw new AppError('Job not found', 404, ERROR_CODES.JOB_NOT_FOUND);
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

  async cancelJob(id: string, organizationId: string) {
    const job = await jobRepository.cancelJob(id, organizationId);

    if (!job) {
      throw new AppError('Job cannot be cancelled or was not found', 409, ERROR_CODES.CONFLICT);
    }

    return job;
  }

  async retryJob(id: string, organizationId: string) {
    const job = await this.getJob(id, organizationId);

    if (job.status !== 'FAILED') {
      throw new AppError('Only failed jobs can be manually retried', 409, ERROR_CODES.CONFLICT);
    }

    if (job.attempts >= job.maxAttempts) {
      throw new AppError('Maximum retry attempts reached', 409, ERROR_CODES.CONFLICT);
    }

    if (!dispatchJob) {
      throw new AppError(
        'Job dispatcher is not configured',
        503,
        ERROR_CODES.INTERNAL_SERVER_ERROR,
      );
    }

    const updated = await jobRepository.updateStatus(id, organizationId, 'FAILED', 'RETRYING');

    if (!updated) {
      throw new AppError('Job state changed; retry again', 409, ERROR_CODES.CONFLICT);
    }

    try {
      await dispatchJob({
        id: updated.id,
        organizationId,
        payload: (updated as any).payload as Record<string, unknown>, // FIX
        queueName: (updated as any).queueName, // FIX
        priority: (updated as any).priority, // FIX
      });

      return updated;
    } catch (error) {
      logger.error({ err: error, jobId: id }, 'Retry dispatch failed');

      throw new AppError(
        'Retry dispatch failed; reconciliation required',
        503,
        ERROR_CODES.REDIS_ERROR,
      );
    }
  }

  async getJobStatistics(organizationId: string) {
    return jobRepository.countByStatus(organizationId);
  }
}

export const jobService = new JobService();
