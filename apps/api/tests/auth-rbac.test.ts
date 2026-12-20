
import express, {
  type ErrorRequestHandler,
  type RequestHandler,
} from "express";
import request from "supertest";
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("../src/utils/jwt.js", () => ({
  verifyAccessToken: vi.fn(),
}));

import { verifyAccessToken } from "../src/utils/jwt.js";
import { authenticate } from "../src/middleware/auth.middleware.js";
import {
  authorize,
  superAdminOnly,
  organizationAdminOnly,
  jobOperatorAccess,
  analyticsAccess,
} from "../src/middleware/rbac.middleware.js";
import { AppError } from "../src/errors/AppError.js";
import { ERROR_CODES } from "../src/errors/error.code.js";

const mockedVerifyAccessToken = vi.mocked(verifyAccessToken);

const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  const appError = error as AppError;

  res.status(appError.statusCode ?? 500).json({
    success: false,
    code: appError.code ?? "INTERNAL_SERVER_ERROR",
    message: appError.message,
  });
};

const createApp = (...middlewares: RequestHandler[]) => {
  const app = express();

  app.get(
    "/protected",
    ...middlewares,
    (req, res) => {
      res.status(200).json({
        success: true,
        user: req.user ?? null,
      });
    }
  );

  app.use(errorHandler);

  return app;
};

const validPayload = () =>
  ({
    sub: "user-123",
    role: "SUPER_ADMIN",
    organizationId: "org-123",
  }) as ReturnType<typeof verifyAccessToken>;

describe("Authentication Middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows access with a valid access token", async () => {
    mockedVerifyAccessToken.mockReturnValue(validPayload());

    const app = createApp(authenticate);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user).toEqual({
      id: "user-123",
      role: "SUPER_ADMIN",
      organizationId: "org-123",
    });

    expect(mockedVerifyAccessToken).toHaveBeenCalledWith(
      "valid-token"
    );
  });

  it("rejects requests without an Authorization header", async () => {
    const app = createApp(authenticate);

    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe(ERROR_CODES.UNAUTHORIZED);
    expect(mockedVerifyAccessToken).not.toHaveBeenCalled();
  });

  it("rejects requests with an unsupported authorization scheme", async () => {
    const app = createApp(authenticate);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Basic abc123");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe(ERROR_CODES.UNAUTHORIZED);
  });

  it("rejects an empty Bearer token", async () => {
    const app = createApp(authenticate);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer ");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe(ERROR_CODES.UNAUTHORIZED);
    expect(mockedVerifyAccessToken).not.toHaveBeenCalled();
  });

  it("rejects an invalid or expired token", async () => {
    mockedVerifyAccessToken.mockImplementation(() => {
      throw new AppError(
        "Invalid or expired access token",
        401,
        ERROR_CODES.UNAUTHORIZED
      );
    });

    const app = createApp(authenticate);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer expired-token");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe(ERROR_CODES.UNAUTHORIZED);
  });

  it("passes token verification errors to the error handler", async () => {
    mockedVerifyAccessToken.mockImplementation(() => {
      throw new Error("Unexpected JWT failure");
    });

    const app = createApp(authenticate);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer token");

    expect(response.status).toBe(500);
  });
});

describe("RBAC Middleware", () => {
  it("rejects access when req.user is missing", async () => {
    const app = createApp(authorize("SUPER_ADMIN"));

    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe(ERROR_CODES.UNAUTHORIZED);
  });

  it("allows a user with an authorized role", async () => {
    mockedVerifyAccessToken.mockReturnValue(validPayload());

    const app = createApp(
      authenticate,
      authorize("SUPER_ADMIN")
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe("SUPER_ADMIN");
  });

  it("rejects a user with an unauthorized role", async () => {
    mockedVerifyAccessToken.mockReturnValue({
      ...validPayload(),
      role: "GUEST",
    } as ReturnType<typeof verifyAccessToken>);

    const app = createApp(
      authenticate,
      authorize("SUPER_ADMIN")
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer guest-token");

    expect(response.status).toBe(403);
    expect(response.body.code).toBe(ERROR_CODES.FORBIDDEN);
  });

  it("allows any role included in the allowed roles list", async () => {
    mockedVerifyAccessToken.mockReturnValue({
      ...validPayload(),
      role: "ANALYST",
    } as ReturnType<typeof verifyAccessToken>);

    const app = createApp(
      authenticate,
      authorize("SUPER_ADMIN", "ORG_ADMIN", "ANALYST")
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer analyst-token");

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe("ANALYST");
  });
});

describe("RBAC Role Presets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows only SUPER_ADMIN through superAdminOnly", async () => {
    mockedVerifyAccessToken.mockReturnValue(validPayload());

    const app = createApp(authenticate, superAdminOnly);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer admin-token");

    expect(response.status).toBe(200);
  });

  it("allows SUPER_ADMIN and ORG_ADMIN through organizationAdminOnly", async () => {
    mockedVerifyAccessToken.mockReturnValue({
      ...validPayload(),
      role: "ORG_ADMIN",
    } as ReturnType<typeof verifyAccessToken>);

    const app = createApp(authenticate, organizationAdminOnly);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer org-admin-token");

    expect(response.status).toBe(200);
  });

  it("allows SUPER_ADMIN, ORG_ADMIN and OPERATOR through jobOperatorAccess", async () => {
    mockedVerifyAccessToken.mockReturnValue({
      ...validPayload(),
      role: "OPERATOR",
    } as ReturnType<typeof verifyAccessToken>);

    const app = createApp(authenticate, jobOperatorAccess);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer operator-token");

    expect(response.status).toBe(200);
  });

  it("allows SUPER_ADMIN, ORG_ADMIN and ANALYST through analyticsAccess", async () => {
    mockedVerifyAccessToken.mockReturnValue({
      ...validPayload(),
      role: "ANALYST",
    } as ReturnType<typeof verifyAccessToken>);

    const app = createApp(authenticate, analyticsAccess);

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer analyst-token");

    expect(response.status).toBe(200);
  });
});
