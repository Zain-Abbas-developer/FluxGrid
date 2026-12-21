import { Job, JobModel } from "../models/job.model.js";
import type { Types } from "mongoose";

export type QueueName =
  | "compute"
  | "data"
  | "email"
  | "report";


export type JobPriority = 
 | "LOW"
 | "NORMAL"
 | "HIGH"
 | "CRITICAL";


export interface CreateJobData {
  organizationId: Types.ObjectId | string;
  createdBy: Types.ObjectId | string;
  workflowId?: Types.ObjectId | string | null;
  name: string;
  type: string;
  description?: string;
  queueName?: QueueName;
  status?: Job["status"];
  priority?: JobPriority;
  payload: Job["payload"];
  maxAttempts?: number;
  timeoutMs?: number;
  scheduledAt?: Date;
  idempotencyKey?: string | null;
}

export class JobRepository {
  async create(data: CreateJobData) {
    return JobModel.create({
      ...data,
      queueName: data.queueName ?? "compute",
    });              // FIX: cast (TS2769)
  }

  async findById(id: string) {
    return JobModel.findById(id);
  }

  async findByIdAndOrganization(
    id: string,
    organizationId: string
  ) {
    return JobModel.findOne({
      _id: id,
      organizationId,
    });
  }

  async findByIdempotencyKey(
    organizationId: string,
    idempotencyKey: string
  ) {
    return JobModel.findOne({
      organizationId,
      idempotencyKey,
    });
  }

  async findAll(options: {
    organizationId: string;
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    createdBy?: string;
    workflowId?: string;
    search?: string;
  }) {
    const {
      organizationId,
      page = 1,
      limit = 20,
      status,
      priority,
      createdBy,
      workflowId,
      search,
    } = options;

    const filter: Record<string, unknown> = {
      organizationId,
    };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (createdBy) filter.createdBy = createdBy;
    if (workflowId) filter.workflowId = workflowId;

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.name = {
        $regex: escaped,
        $options: "i",
      };
    }

    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const [jobs, total] = await Promise.all([
      JobModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),

      JobModel.countDocuments(filter),
    ]);

    return {
      jobs,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async updateByIdAndOrganization(
    id: string,
    organizationId: string,
    data: Record<string, unknown>
  ) {
    return JobModel.findOneAndUpdate(
      { _id: id, organizationId },
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  async updateStatus(
    id: string,
    organizationId: string,
    expectedStatus: string,
    newStatus: string
  ) {
    return JobModel.findOneAndUpdate(
      {
        _id: id,
        organizationId,
        status: expectedStatus as Job["status"],     // FIX (TS2769)
      },
      {
        $set: {
          status: newStatus as Job["status"],        // FIX (TS2769)
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async claimQueuedJob(id: string) {
    return JobModel.findOneAndUpdate(
      {
        _id: id,
        status: { $in: ["QUEUED", "WAITING", "RETRYING"] },
      },
      {
        $set: {
          status: "ACTIVE",
          startedAt: new Date(),
        },
        $inc: {
          attempts: 1,
        },
      },
      { new: true }
    );
  }

  async completeJob(
    id: string,
    result: unknown
  ) {
    return JobModel.findOneAndUpdate(
      {
        _id: id,
        status: "ACTIVE",
      },
      {
        $set: {
          status: "COMPLETED",
          result,
          completedAt: new Date(),
        },
      },
      { new: true }
    );
  }

  async failJob(
    id: string,
    error: {
      code: string;
      message: string;
      stack?: string;
    }
  ) {
    return JobModel.findOneAndUpdate(
      {
        _id: id,
        status: "ACTIVE",
      },
      {
        $set: {
          status: "FAILED",
          error,
          completedAt: new Date(),
        },
      },
      { new: true }
    );
  }

  async cancelJob(
    id: string,
    organizationId: string
  ) {
    return JobModel.findOneAndUpdate(
      {
        _id: id,
        organizationId,
        status: {
          $in: [
            "QUEUED",
            "WAITING",
            "DELAYED",
            "RETRYING",
          ],
        },
      },
      {
        $set: {
          status: "CANCELLED",
          cancelledAt: new Date(),
        },
      },
      { new: true }
    );
  }

  async countByStatus(organizationId: string) {
    return JobModel.aggregate([
      {
        $match: {
          organizationId,
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);
  }

  async countTotal(organizationId: string) {
    return JobModel.countDocuments({
      organizationId,
    });
  }

  async deleteByIdAndOrganization(
    id: string,
    organizationId: string
  ) {
    return JobModel.findOneAndDelete({
      _id: id,
      organizationId,
    });
  }

  async prepareManualRetry(
  id: string,
  organizationId: string
) {
  return JobModel.findOneAndUpdate(
    {
      _id: id,
      organizationId,
      status: "FAILED",
    },
    {
      $set: {
        status: "RETRYING",
        attempts: 0,
        error: {
          code: null,
          message: null,
          stack: null,
        },
        startedAt: null,
        completedAt: null,
        workerId: null,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );
}


}

export const jobRepository = new JobRepository();