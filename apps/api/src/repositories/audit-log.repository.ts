
import { AuditLogModel } from "../models/audit-log.model.js";
import type { Types } from "mongoose";

export interface CreateAuditLogData {
  organizationId?: Types.ObjectId | string | null;
  actorId?: Types.ObjectId | string | null;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  description: string;

  changes?: {
    before?: unknown;
    after?: unknown;
  };

  metadata?: {
    ipAddress?: string | null;
    userAgent?: string | null;
    requestId?: string | null;
  };
}

export class AuditLogRepository {
  async create(data: CreateAuditLogData) {
    return AuditLogModel.create(data as any);
  }

  async findById(id: string) {
    return AuditLogModel.findById(id);
  }

  async findByOrganization(options: {
    organizationId: string;
    page?: number;
    limit?: number;
    action?: string;
    actorId?: string;
    resourceType?: string;
  }) {
    const {
      organizationId,
      page = 1,
      limit = 20,
      action,
      actorId,
      resourceType,
    } = options;

    const filter: Record<string, unknown> = {
      organizationId,
    };

    if (action) filter.action = action;
    if (actorId) filter.actorId = actorId;
    if (resourceType) filter.resourceType = resourceType;

    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const [logs, total] = await Promise.all([
      AuditLogModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),

      AuditLogModel.countDocuments(filter),
    ]);

    return {
      logs,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findByActor(
    actorId: string,
    limit = 20
  ) {
    return AuditLogModel.find({
      actorId,
    })
      .sort({ createdAt: -1 })
      .limit(Math.min(Math.max(limit, 1), 100));
  }

  async findByResource(
    resourceType: string,
    resourceId: string
  ) {
    return AuditLogModel.find({
      resourceType,
      resourceId,
    }).sort({ createdAt: -1 });
  }

  async countByAction(
    organizationId: string
  ) {
    return AuditLogModel.aggregate([
      {
        $match: {
          organizationId,
        },
      },
      {
        $group: {
          _id: "$action",
          count: {
            $sum: 1,
          },
        },
      },
    ]);
  }

  // Audit logs are intentionally append-only.
  // Do not expose update or delete operations.
}

export const auditLogRepository =
  new AuditLogRepository();
