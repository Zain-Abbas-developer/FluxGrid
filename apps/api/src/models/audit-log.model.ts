
import {
  Schema,
  model,
  type InferSchemaType,
} from "mongoose";

export const AUDIT_ACTIONS = [
  "USER_CREATED",
  "USER_UPDATED",
  "USER_DELETED",
  "USER_LOGIN",
  "USER_LOGOUT",

  "ORGANIZATION_CREATED",
  "ORGANIZATION_UPDATED",
  "ORGANIZATION_SUSPENDED",

  "JOB_CREATED",
  "JOB_CANCELLED",
  "JOB_RETRIED",

  "WORKFLOW_CREATED",
  "WORKFLOW_UPDATED",
  "WORKFLOW_DELETED",

  "SYSTEM_CONFIGURATION_UPDATED",
  "PERMISSION_CHANGED",
] as const;

const auditLogSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      default: null,
    },

    actorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    actorRole: {
      type: String,
      default: null,
    },

    action: {
      type: String,
      enum: AUDIT_ACTIONS,
      required: true,
    },

    resourceType: {
      type: String,
      required: true,
    },

    resourceId: {
      type: String,
      default: null,
    },

    description: {
      type: String,
      required: true,
      maxlength: 1000,
    },

    changes: {
      before: {
        type: Schema.Types.Mixed,
        default: null,
      },

      after: {
        type: Schema.Types.Mixed,
        default: null,
      },
    },

    metadata: {
      ipAddress: {
        type: String,
        default: null,
      },

      userAgent: {
        type: String,
        default: null,
      },

      requestId: {
        type: String,
        default: null,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

auditLogSchema.index({
  organizationId: 1,
  createdAt: -1,
});

auditLogSchema.index({
  actorId: 1,
  createdAt: -1,
});

auditLogSchema.index({
  resourceType: 1,
  resourceId: 1,
  createdAt: -1,
});

auditLogSchema.index({
  action: 1,
  createdAt: -1,
});

export type AuditLog = InferSchemaType<
  typeof auditLogSchema
>;

export const AuditLogModel = model(
  "AuditLog",
  auditLogSchema
);
