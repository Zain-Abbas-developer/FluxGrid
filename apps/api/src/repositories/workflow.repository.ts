
import { WorkflowModel } from "../models/workflow.model.js";
import type { Types } from "mongoose";

export interface CreateWorkflowData {
  organizationId: Types.ObjectId | string;
  createdBy: Types.ObjectId | string;
  name: string;
  description?: string;
  status?: string;
  steps?: Array<{
    stepId: string;
    name: string;
    type: string;
    dependencies?: string[];
    config?: Record<string, unknown>;
    timeoutMs?: number;
  }>;
  settings?: {
    failureStrategy?: string;
    maxParallelSteps?: number;
  };
}

export interface UpdateWorkflowData {
  name?: string;
  description?: string;
  status?: string;
  steps?: CreateWorkflowData["steps"];
  settings?: CreateWorkflowData["settings"];
}

export class WorkflowRepository {
  async create(data: CreateWorkflowData) {
    return WorkflowModel.create(data as any);
  }

  async findById(id: string) {
    return WorkflowModel.findById(id, {_id: 1 });
  }

  async findByIdAndOrganization(
    id: string,
    organizationId: string
  ) {
    return WorkflowModel.findOne({
      _id: id,
      organizationId,
    });
  }

  async findAll(options: {
    organizationId: string;
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }) {
    const {
      organizationId,
      page = 1,
      limit = 20,
      status,
      search,
    } = options;

    const filter: Record<string, unknown> = {
      organizationId,
    };

    if (status) filter.status = status;

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.name = {
        $regex: escaped,
        $options: "i",
      };
    }

    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const [workflows, total] = await Promise.all([
      WorkflowModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),

      WorkflowModel.countDocuments(filter),
    ]);

    return {
      workflows,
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
    data: UpdateWorkflowData
  ) {
    return WorkflowModel.findOneAndUpdate(
      {
        _id: id,
        organizationId,
      },
      {
        $set: data,
        $inc: {
          version: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async updateStatus(
    id: string,
    organizationId: string,
    expectedStatus: string,
    newStatus: string
  ) {
    return WorkflowModel.findOneAndUpdate(
      {
        _id: id,
        organizationId,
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

  async updateLastExecutedAt(id: string) {
    return WorkflowModel.findByIdAndUpdate(
      id,
      {
        $set: {
          lastExecutedAt: new Date(),
        },
      },
      {
        new: true,
      }
    );
  }

  async deleteByIdAndOrganization(
    id: string,
    organizationId: string
  ) {
    return WorkflowModel.findOneAndDelete({
      _id: id,
      organizationId,
      status: {
        $in: ["DRAFT", "ARCHIVED"],
      },
    });
  }

  async countByOrganization(
    organizationId: string
  ) {
    return WorkflowModel.countDocuments({
      organizationId,
    });
  }
}

export const workflowRepository =
  new WorkflowRepository();
