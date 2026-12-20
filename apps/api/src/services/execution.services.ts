
import { executionRepository } from "../repositories/execution.repository.js";
import { jobRepository } from "../repositories/job.repository.js";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

export class ExecutionService {
  async createExecution(data: {
    organizationId: string;
    jobId: string;
    attempt: number;
    workerId: string;
  }) {
    const job = await jobRepository.findByIdAndOrganization(
      data.jobId,
      data.organizationId
    );

    if (!job) {
      throw new AppError(
        "Job not found",
        404,
        ERROR_CODES.JOB_NOT_FOUND
      );
    }

    return executionRepository.create({
      ...data,
      status: "PENDING",
    });
  }

  async startExecution(id: string) {
    const execution = await executionRepository.startExecution(
      id
    );

    if (!execution) {
      throw new AppError(
        "Execution cannot be started",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return execution;
  }

  async completeExecution(
    id: string,
    data: {
      result?: unknown;
      cpuTimeMs?: number;
      memoryUsedMB?: number;
    }
  ) {
    const execution = await executionRepository.completeExecution(
      id,
      data
    );

    if (!execution) {
      throw new AppError(
        "Execution is not running or has already finished",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return execution;
  }

  async failExecution(
    id: string,
    error: {
      code: string;
      message: string;
    },
    status: "FAILED" | "TIMEOUT" | "CANCELLED" = "FAILED"
  ) {
    const execution = await executionRepository.failExecution(
      id,
      error,
      status
    );

    if (!execution) {
      throw new AppError(
        "Execution cannot be updated",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    return execution;
  }

  async getJobExecutions(jobId: string) {
    return executionRepository.findByJobId(jobId);
  }

  async getOrganizationExecutions(
    organizationId: string,
    options: {
      page?: number;
      limit?: number;
      status?: string;
      workerId?: string;
    } = {}
  ) {
    return executionRepository.findByOrganization(
      organizationId,
      options
    );
  }

  async getWorkerExecutions(workerId: string) {
    return executionRepository.findLatestByWorker(workerId);
  }

  async getStatistics(organizationId: string) {
    return executionRepository.countByStatus(
      organizationId
    );
  }
}

export const executionService = new ExecutionService();
