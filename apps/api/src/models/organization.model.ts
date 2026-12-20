
import {
  Schema,
  model,
  type InferSchemaType,
} from "mongoose";

export const ORGANIZATION_STATUSES = [
  "ACTIVE",
  "SUSPENDED",
  "PENDING",
  "CANCELLED",
] as const;

export const ORGANIZATION_PLANS = [
  "FREE",
  "STARTER",
  "PRO",
  "ENTERPRISE",
] as const;

const organizationSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      maxlength: 500,
      default: "",
    },

    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ORGANIZATION_STATUSES,
      default: "PENDING",
    },

    plan: {
      type: String,
      enum: ORGANIZATION_PLANS,
      default: "FREE",
    },

    limits: {
      maxJobsPerDay: {
        type: Number,
        default: 100,
        min: 0,
      },

      maxConcurrentJobs: {
        type: Number,
        default: 5,
        min: 0,
      },

      maxUsers: {
        type: Number,
        default: 5,
        min: 1,
      },

      maxStorageMB: {
        type: Number,
        default: 1024,
        min: 0,
      },
    },

    usage: {
      jobsToday: {
        type: Number,
        default: 0,
        min: 0,
      },

      activeJobs: {
        type: Number,
        default: 0,
        min: 0,
      },

      storageUsedMB: {
        type: Number,
        default: 0,
        min: 0,
      },

      usageResetAt: {
        type: Date,
        default: Date.now,
      },
    },

    settings: {
      timezone: {
        type: String,
        default: "UTC",
      },

      notificationsEnabled: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

organizationSchema.index({ status: 1, createdAt: -1 });

export type Organization = InferSchemaType<
  typeof organizationSchema
>;

export const OrganizationModel = model(
  "Organization",
  organizationSchema
);
