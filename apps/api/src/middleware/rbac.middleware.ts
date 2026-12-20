import type {
  RequestHandler,
} from "express";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

export const ROLES = [
  "SUPER_ADMIN",
  "ORG_ADMIN",
  "OPERATOR",
  "ANALYST",
  "GUEST",
] as const;

export type UserRole = (typeof ROLES)[number];

export const authorize = (
  ...allowedRoles: UserRole[]
): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError(
          "Authentication required",
          401,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return next(
        new AppError(
          "You do not have permission to access this resource",
          403,
          ERROR_CODES.FORBIDDEN
        )
      );
    }

    next();
  };
};

export const superAdminOnly: RequestHandler = authorize("SUPER_ADMIN");                           // FIX

export const organizationAdminOnly: RequestHandler = authorize(                                    // FIX
  "SUPER_ADMIN",
  "ORG_ADMIN"
);

export const jobOperatorAccess: RequestHandler = authorize(                                        // FIX
  "SUPER_ADMIN",
  "ORG_ADMIN",
  "OPERATOR"
);

export const analyticsAccess: RequestHandler = authorize(                                          // FIX
  "SUPER_ADMIN",
  "ORG_ADMIN",
  "ANALYST"
);