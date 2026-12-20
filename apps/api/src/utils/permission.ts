
import type { UserRole } from "../middleware/rbac.middleware.js";

export const PERMISSIONS = {
  JOB_CREATE: "job:create",
  JOB_READ: "job:read",
  JOB_CANCEL: "job:cancel",
  JOB_RETRY: "job:retry",

  USER_MANAGE: "user:manage",
  ORGANIZATION_MANAGE: "organization:manage",

  ANALYTICS_READ: "analytics:read",
  SYSTEM_MANAGE: "system:manage",
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const rolePermissions: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    ...Object.values(PERMISSIONS),
  ],

  ORG_ADMIN: [
    PERMISSIONS.JOB_CREATE,
    PERMISSIONS.JOB_READ,
    PERMISSIONS.JOB_CANCEL,
    PERMISSIONS.JOB_RETRY,
    PERMISSIONS.USER_MANAGE,
    PERMISSIONS.ORGANIZATION_MANAGE,
    PERMISSIONS.ANALYTICS_READ,
  ],

  OPERATOR: [
    PERMISSIONS.JOB_CREATE,
    PERMISSIONS.JOB_READ,
    PERMISSIONS.JOB_CANCEL,
    PERMISSIONS.JOB_RETRY,
  ],

  ANALYST: [
    PERMISSIONS.JOB_READ,
    PERMISSIONS.ANALYTICS_READ,
  ],

  GUEST: [
    PERMISSIONS.JOB_READ,
  ],
};

export const hasPermission = (
  role: UserRole,
  permission: Permission
): boolean => {
  return rolePermissions[role]?.includes(permission) ?? false;
};

export const getRolePermissions = (
  role: UserRole
): Permission[] => {
  return [...(rolePermissions[role] ?? [])];
};
