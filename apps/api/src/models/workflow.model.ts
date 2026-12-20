
import {
  Schema,
  model,
  type InferSchemaType,
} from "mongoose";

export const WORKFLOW_STATUSES = [
  "DRAFT",
  "ACTIVE",
  "PAUSED",
  "ARCHIVED",
] as const;

const workflowStepSchema = new Schema(
  {
    stepId: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        "PYTHON",
        "HTTP",
        "TASK",
      ],
      required: true,
    },

    dependencies: {
      type: [String],
      default: [],
    },

    config: {
      type: Schema.Types.Mixed,
      default: {},
    },

    timeoutMs: {
      type: Number,
      default: 300000,
      min: 1000,
    },
  },
  {
    _id: false,
  }
);

const workflowSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200,
    },

    description: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: WORKFLOW_STATUSES,
      default: "DRAFT",
    },

    version: {
      type: Number,
      default: 1,
      min: 1,
    },

    steps: {
      type: [workflowStepSchema],
      default: [],
    },

    settings: {
      failureStrategy: {
        type: String,
        enum: [
          "STOP",
          "CONTINUE",
        ],
        default: "STOP",
      },

      maxParallelSteps: {
        type: Number,
        default: 5,
        min: 1,
      },
    },

    lastExecutedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

workflowSchema.index({
  organizationId: 1,
  status: 1,
  createdAt: -1,
});

workflowSchema.index({
  organizationId: 1,
  name: 1,
});

export type Workflow = InferSchemaType<
  typeof workflowSchema
>;

export const WorkflowModel = model(
  "Workflow",
  workflowSchema
);
