
import {
  Schema,
  model,
  type InferSchemaType,
} from "mongoose";

export const USER_ROLES = [
  "SUPER_ADMIN",
  "ORG_ADMIN",
  "OPERATOR",
  "ANALYST",
  "GUEST",
] as const;

export const USER_STATUSES = [
  "ACTIVE",
  "PENDING",
  "SUSPENDED",
  "DISABLED",
] as const;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: "GUEST",
      required: true,
    },

    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      default: null,
      index: true,
    },

    status: {
      type: String,
      enum: USER_STATUSES,
      default: "PENDING",
      required: true,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    avatar: {
      type: String,
      default: null,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

userSchema.index(
  { organizationId: 1, role: 1, status: 1 }
);

userSchema.index(
  { organizationId: 1, createdAt: -1 }
);

export type User = InferSchemaType<typeof userSchema>;

export const UserModel = model<User>("User", userSchema);
