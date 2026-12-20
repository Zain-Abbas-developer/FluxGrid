
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("FluxGrid API", () => {
  it("should return API information from root endpoint", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.version).toBe("v1");
  });

  it("should return 404 for an unknown endpoint", async () => {
    const response = await request(app).get(
      "/api/v1/this-route-does-not-exist"
    );

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe("NOT_FOUND");
  });

  it("should return JSON for API requests", async () => {
    const response = await request(app).get("/");

    expect(response.headers["content-type"]).toContain(
      "application/json"
    );
  });

  it("should reject requests from an unapproved browser origin", async () => {
    const response = await request(app)
      .get("/")
      .set("Origin", "https://untrusted-example.com");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
