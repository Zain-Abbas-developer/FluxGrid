
import mongoose from "mongoose";
import { describe, it, expect } from "vitest";

import { AppError } from "../src/errors/AppError.js";
import { normalizeError } from "../src/errors/error.handle.js";

describe("Error Handler Utilities", () => {
  it("should preserve an existing AppError", () => {
    const original = new AppError(
      "Access denied",
      403,
      "FORBIDDEN"
    );

    const result = normalizeError(original);

    expect(result).toBe(original);
    expect(result.statusCode).toBe(403);
    expect(result.code).toBe("FORBIDDEN");
  });

  it("should convert unknown errors to internal server errors", () => {
    const result = normalizeError(
      new Error("Unexpected database details")
    );

    expect(result.statusCode).toBe(500);
    expect(result.code).toBe("INTERNAL_SERVER_ERROR");
    expect(result.isOperational).toBe(false);
    expect(result.message).toBe("An unexpected error occurred.");
  });

  it("should convert Mongoose validation errors", () => {
    const error = new mongoose.Error.ValidationError();

    const result = normalizeError(error);

    expect(result.statusCode).toBe(400);
    expect(result.code).toBe("VALIDATION_ERROR");
  });

  it("should convert Mongoose cast errors", () => {
    const error = new mongoose.Error.CastError(
      "ObjectId",
      "invalid-id",
      "_id"
    );

    const result = normalizeError(error);

    expect(result.statusCode).toBe(400);
    expect(result.code).toBe("VALIDATION_ERROR");
  });
});
