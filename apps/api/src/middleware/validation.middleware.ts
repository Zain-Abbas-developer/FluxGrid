
import type { Request, RequestHandler } from "express";
import type { z } from "zod";

type RequestTarget = "body" | "query" | "params";

export const validateRequest = (
  schema: z.ZodType,
  target: RequestTarget = "body"
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Request validation failed.",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    // Use parsed values, including defaults and transformations.
    (req as Request & { [key: string]: unknown })[target] = result.data;

     return next();
  };
};
