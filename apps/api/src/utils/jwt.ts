
import jwt, {
  type JwtPayload,
  type SignOptions,
} from "jsonwebtoken";

import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

export interface TokenPayload {
  sub: string;
  role: string;
  organizationId?: string;
}

export interface VerifiedToken extends JwtPayload {
  sub: string;
  role: string;
  organizationId?: string;
}

export const generateAccessToken = (
  payload: TokenPayload
): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: "fluxgrid-api",
    audience: "fluxgrid-client",
  });
};

export const generateRefreshToken = (
  payload: TokenPayload
): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: "fluxgrid-api",
    audience: "fluxgrid-client",
  });
};

export const verifyAccessToken = (
  token: string
): VerifiedToken => {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET,
      {
        issuer: "fluxgrid-api",
        audience: "fluxgrid-client",
      }
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      typeof decoded.role !== "string"
    ) {
      throw new Error("Invalid token payload");
    }

    return decoded as VerifiedToken;
  } catch (error) {
    if (
      error instanceof jwt.TokenExpiredError
    ) {
      throw new AppError(
        "Access token has expired",
        401,
        ERROR_CODES.TOKEN_EXPIRED
      );
    }

    throw new AppError(
      "Invalid access token",
      401,
      ERROR_CODES.INVALID_TOKEN
    );
  }
};

export const verifyRefreshToken = (
  token: string
): VerifiedToken => {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET,
      {
        issuer: "fluxgrid-api",
        audience: "fluxgrid-client",
      }
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      typeof decoded.role !== "string"
    ) {
      throw new Error("Invalid token payload");
    }

    return decoded as VerifiedToken;
  } catch {
    throw new AppError(
      "Invalid or expired refresh token",
      401,
      ERROR_CODES.INVALID_TOKEN
    );
  }
};
