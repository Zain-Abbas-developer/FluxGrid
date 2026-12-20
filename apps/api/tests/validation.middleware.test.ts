
import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";
import { z } from "zod";

import { validateRequest } from "../src/middleware/validation.middleware.js";
import { errorMiddleware } from "../src/middleware/error.middleware.js";

const app = express();

app.use(express.json());

const testSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
});

app.post(
  "/test",
  validateRequest(testSchema),
  (req, res) => {
    res.status(200).json({
      success: true,
      data: req.body,
    });
  }
);

app.use(errorMiddleware);

describe("Validation Middleware", () => {
  it("should accept valid request data", async () => {
    const response = await request(app)
      .post("/test")
      .send({
        name: "FluxGrid",
        email: "test@example.com",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("should reject invalid email", async () => {
    const response = await request(app)
      .post("/test")
      .send({
        name: "FluxGrid",
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });

  it("should reject missing required fields", async () => {
    const response = await request(app)
      .post("/test")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should reject empty name", async () => {
    const response = await request(app)
      .post("/test")
      .send({
        name: "",
        email: "test@example.com",
      });

    expect(response.status).toBe(400);
  });
});
