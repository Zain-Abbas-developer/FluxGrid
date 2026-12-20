
import { ExecutionModel } from "../models/execution.model.js";
import type { Types } from "mongoose";

export interface CreateExecutionData {
  organizationId: Types.ObjectId | string;
  jobId: Types.ObjectId | string;
  attempt: number;
  workerId: string;
  status?: string;
  metadata?: Record<string, unknown>;
}

export class ExecutionRepository {
  async create(data: CreateExecutionData) {
    return ExecutionModel.create(data as any);
  }

  async findById(id: string) {
    return ExecutionModel.findById(id);
  }

  async findByJobId(jobId: string) {
    return ExecutionModel.find({
      jobId,
    }).sort({ attempt: 1 });
  }

  async findByJobAndAttempt(
    jobId: string,
    attempt: number
  ) {
    return ExecutionModel.findOne({
      jobId,
      attempt,
    });
  }

  async findByOrganization(
    organizationId: string,
    options: {
      page?: number;
      limit?: number;
      status?: string;
      workerId?: string;
    } = {}
  ) {
    const {
      page = 1,
      limit = 20,
      status,
      workerId,
    } = options;

    const filter: Record<string, unknown> = {
      organizationId,
    };

    if (status) filter.status = status;
    if (workerId) filter.workerId = workerId;

    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const [executions, total] = await Promise.all([
      ExecutionModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),

      ExecutionModel.countDocuments(filter),
    ]);

    return {
      executions,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async updateStatus(
    id: string,
    expectedStatus: string,
    newStatus: string
  ) {
    return ExecutionModel.findOneAndUpdate(
      {
        _id: id,
      },
      {
        $set: {
          status: newStatus,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async startExecution(id: string) {
    return ExecutionModel.findOneAndUpdate(
      {
        _id: id,
        status: "PENDING",
      },
      {
        $set: {
          status: "RUNNING",
          startedAt: new Date(),
        },
      },
      {
        new: true,
      }
    );
  }

  async completeExecution(
    id: string,
    data: {
      result?: unknown;
      cpuTimeMs?: number;
      memoryUsedMB?: number;
    }
  ) {
    const completedAt = new Date();

    return ExecutionModel.findOneAndUpdate(
      {
        _id: id,
        status: "RUNNING",
      },
      [
        {
          $set: {
            status: "COMPLETED",
            completedAt,
            result: data.result ?? null,
            "resourceUsage.cpuTimeMs": data.cpuTimeMs ?? null,
            "resourceUsage.memoryUsedMB": data.memoryUsedMB ?? null,
            durationMs: {
              $cond: [
                { $ne: ["$startedAt", null] },
                {
                  $subtract: [
                    completedAt,
                    "$startedAt",
                  ],
                },
                null,
              ],
            },
          },
        },
      ],
      {
        new: true,
        updatePipeline: true,
      }
    );
  }

  async failExecution(
    id: string,
    error: {
      code: string;
      message: string;
    },
    status: "FAILED" | "TIMEOUT" | "CANCELLED" = "FAILED"
  ) {
    const completedAt = new Date();

    return ExecutionModel.findOneAndUpdate(
      {
        _id: id,
        status: {
          $in: ["PENDING", "RUNNING"],
        },
      },
      [
        {
          $set: {
            status,
            error,
            completedAt,
            durationMs: {
              $cond: [
                { $ne: ["$startedAt", null] },
                {
                  $subtract: [
                    completedAt,
                    "$startedAt",
                  ],
                },
                null,
              ],
            },
          },
        },
      ],
      {
        new: true,
        updatePipeline: true,
      }
    );
  }

  async countByStatus(organizationId: string) {
    return ExecutionModel.aggregate([
      {
        $match: {
          organizationId,
        },
      },
      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1,
          },
        },
      },
    ]);
  }

  async findLatestByWorker(workerId: string) {
    return ExecutionModel.find({
      workerId,
    })
      .sort({ createdAt: -1 })
      .limit(20);
  }
}

export const executionRepository =
  new ExecutionRepository();
