
import {
  Schema,
  model,
  type InferSchemaType,
} from "mongoose";

export const JOB_STATUSES = [
  "QUEUED",
  "WAITING",
  "ACTIVE",
  "COMPLETED",
  "FAILED",
  "RETRYING",
  "CANCELLED",
  "DELAYED",
] as const;

export const JOB_PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
  "CRITICAL",
] as const;

const jobSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    workflowId: {
      type: Schema.Types.ObjectId,
      ref: "Workflow",
      default: null,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    type: {
      type: String,
      required: true,
      default: "compute",
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    queueName: {
      type: String,
      required: true,
      default: "compute",
      enum: ["email", "report", "data", "compute"],
    },

    status: {
      type: String,
      enum: JOB_STATUSES,
      default: "QUEUED",
      required: true,
    },

    priority: {
      type: String,
      enum: JOB_PRIORITIES,
      default: "NORMAL",
    },

    payload: {
      type: Schema.Types.Mixed,
      required: true,
      default: {},
    },

    result: {
      type: Schema.Types.Mixed,
      default: null,
    },

    error: {
      code: { type: String, default: null },
      message: { type: String, default: null },
      stack: { type: String, default: null, select: false },
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    maxAttempts: {
      type: Number,
      default: 4,
      min: 1,
      max: 20,
    },

    timeoutMs: {
      type: Number,
      default: 60000,
      min: 1000,
    },

    scheduledAt: {
      type: Date,
      default: Date.now,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    idempotencyKey: {
      type: String,
      default: null,
    },

    workerId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

jobSchema.index({
  organizationId: 1,
  status: 1,
  createdAt: -1,
});

jobSchema.index({
  organizationId: 1,
  createdBy: 1,
  createdAt: -1,
});

jobSchema.index({
  organizationId: 1,
  workflowId: 1,
});

jobSchema.index({
  status: 1,
  scheduledAt: 1,
});

jobSchema.index(
  {
    organizationId: 1,
    idempotencyKey: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $type: "string" },
    },
  }
);

export type Job = InferSchemaType<typeof jobSchema>;

export const JobModel = model<Job>(
  "Job",
  jobSchema
);
