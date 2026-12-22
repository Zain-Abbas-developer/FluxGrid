import { Schema, model, type InferSchemaType } from 'mongoose';

export const EXECUTION_STATUSES = [
  'PENDING',
  'RUNNING',
  'COMPLETED',
  'FAILED',
  'TIMEOUT',
  'CANCELLED',
] as const;

const executionSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },

    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },

    attempt: {
      type: Number,
      required: true,
      min: 1,
    },

    workerId: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: EXECUTION_STATUSES,
      default: 'PENDING',
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    durationMs: {
      type: Number,
      default: null,
      min: 0,
    },

    result: {
      type: Schema.Types.Mixed,
      default: null,
    },

    error: {
      code: {
        type: String,
        default: null,
      },

      message: {
        type: String,
        default: null,
      },
    },

    resourceUsage: {
      cpuTimeMs: {
        type: Number,
        default: null,
        min: 0,
      },

      memoryUsedMB: {
        type: Number,
        default: null,
        min: 0,
      },
    },

    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

executionSchema.index(
  {
    jobId: 1,
    attempt: 1,
  },
  {
    unique: true,
  },
);

executionSchema.index({
  organizationId: 1,
  createdAt: -1,
});

executionSchema.index({
  workerId: 1,
  status: 1,
});

export type Execution = InferSchemaType<typeof executionSchema>;

export const ExecutionModel = model('Execution', executionSchema);
