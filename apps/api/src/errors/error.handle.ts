
// import type {
//   ErrorRequestHandler,
//   Request,
//   Response, NextFunction,
// } from "express";

// import mongoose from "mongoose";
// import { ZodError } from "zod";

// import { AppError } from "./AppError.js";
// import { ERROR_CODES } from "./error.code.js";
// import type { ErrorCode } from "./error.code.js";
// import { logger } from "../utils/logger.js";
// import { env } from "../config/env.js";

// export const handleError: ErrorRequestHandler = (
//   error: any,
//   req: Request,
//   res: Response,
//   _next: NextFunction
// ) => {
//   let statusCode = 500;
//   let code: ErrorCode = ERROR_CODES.INTERNAL_SERVER_ERROR;
//   let message = "Internal server error";
//   let details: unknown;

//   if (error instanceof AppError) {
//     statusCode = error.statusCode;
//     code = error.code;
//     message = error.message;
//     details = error.details;
//   } else if (error instanceof ZodError) {
//     statusCode = 400;
//     code = ERROR_CODES.VALIDATION_ERROR;
//     message = "Request validation failed";

//     details = error.issues.map((issue) => ({
//       field: issue.path.join("."),
//       message: issue.message,
//     }));
//   } else if (error instanceof mongoose.Error.ValidationError) {
//     statusCode = 400;
//     code = ERROR_CODES.VALIDATION_ERROR;
//     message = "Database validation failed";
//   } else if (error instanceof mongoose.Error.CastError) {
//     statusCode = 400;
//     code = ERROR_CODES.VALIDATION_ERROR;
//     message = "Invalid resource identifier";
//   }

//   logger.error(
//     {
//       err: error,
//       method: req.method,
//       path: req.originalUrl,
//       statusCode,
//     },
//     "API request error"
//   );

//   res.status(statusCode).json({
//     success: false,
//     error: {
//       code,
//       message,
//       ...(details !== undefined && { details }),
//       ...(env.NODE_ENV !== "production" && {
//         stack: error instanceof Error ? error.stack : undefined,
//       }),
//     },
//     timestamp: new Date().toISOString(),
//   });
// };


import type {
  ErrorRequestHandler,
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";
import { ZodError } from "zod";

import { AppError } from "./AppError.js";
import { ERROR_CODES } from "./error.code.js";
import type { ErrorCode } from "./error.code.js";
import { logger } from "../utils/logger.js";
import { env } from "../config/env.js";

// ← NEW: test isse expect karta hai
export const normalizeError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new AppError(
      "Request validation failed",
      400,
      ERROR_CODES.VALIDATION_ERROR,
      error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return new AppError(
      "Database validation failed",
      400,
      ERROR_CODES.VALIDATION_ERROR
    );
  }

  if (error instanceof mongoose.Error.CastError) {
    return new AppError(
      "Invalid resource identifier",
      400,
      ERROR_CODES.VALIDATION_ERROR
    );
  }

  // const unknownError = new AppError(
  //   "An unexpected error occurred.",
  //   500,
  //   ERROR_CODES.INTERNAL_SERVER_ERROR,
  // );
  // unknownError.isOperational = false;
  // return unknownError;

  return new AppError(
  "An unexpected error occurred.",
  500,
  ERROR_CODES.INTERNAL_SERVER_ERROR,
  false
  );

  // return new AppError(
  //   "Internal server error",
  //   500,
  //   ERROR_CODES.INTERNAL_SERVER_ERROR,
  //   false
  // );
};

export const handleError: ErrorRequestHandler = (
  error: any,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const normalized = normalizeError(error);
  const statusCode = normalized.statusCode;
  const code = normalized.code;
  const message = normalized.message;
  const details = normalized.details;

  logger.error(
    {
      err: error,
      method: req.method,
      path: req.originalUrl,
      statusCode,
    },
    "API request error"
  );

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined && { details }),
      ...(env.NODE_ENV !== "production" && {
        stack: error instanceof Error ? error.stack : undefined,
      }),
    },
    timestamp: new Date().toISOString(),
  });
};