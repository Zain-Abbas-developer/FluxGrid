
import mongoose, { Schema } from "mongoose";

const jobSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    workflowId: {
      type: Schema.Types.ObjectId,
      default: null,
    },

    name: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      required: true,
      default: "compute",
    },

    description: {
      type: String,
      default: "",
    },

    queueName: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "QUEUED",
        "WAITING",
        "ACTIVE",
        "COMPLETED",
        "FAILED",
        "RETRYING",
        "CANCELLED",
        "DELAYED",
      ],
      default: "QUEUED",
      index: true,
    },

    priority: {
      type: String,
      enum: ["LOW", "NORMAL", "HIGH", "CRITICAL"],
      default: "NORMAL",
    },

    payload: {
      type: Schema.Types.Mixed,
      required: true,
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
    },

    maxAttempts: {
      type: Number,
      default: 4,
    },

    timeoutMs: {
      type: Number,
      default: 60000,
    },

    scheduledAt: {
      type: Date,
      default: Date.now,
    },

    startedAt: Date,
    completedAt: Date,
    cancelledAt: Date,

    idempotencyKey: String,
    workerId: String,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Job = mongoose.model(
  "Job",
  jobSchema
);
