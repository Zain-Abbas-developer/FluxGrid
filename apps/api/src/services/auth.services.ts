
import bcrypt from "bcryptjs";

import { userRepository } from "../repositories/user.repository.js";
import { organizationRepository } from "../repositories/organization.repository.js";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

import type {
  LoginInput,
  RegisterInput,
} from "../validators/auth.validator.js";

import { logger } from "../utils/logger.js";

const SALT_ROUNDS = 12;

export class AuthService {
  async register(input: RegisterInput) {
    const existingUser = await userRepository.existsByEmail(
      input.email
    );

    if (existingUser) {
      throw new AppError(
        "Email already registered",
        409,
        ERROR_CODES.CONFLICT
      );
    }

    const hashedPassword = await bcrypt.hash(
      input.password,
      SALT_ROUNDS
    );

    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: "GUEST",
      status: "PENDING",
    });

    let organization = null;

    if (input.organizationName) {
      organization = await organizationRepository.create({
        name: input.organizationName,
        slug: `${input.organizationName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")}-${user.id.slice(-6)}`,
        ownerId: user._id.toString(),
        status: "PENDING",
      });
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      organization,
    };
  }

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(
      input.email
    );

    if (!user) {
      throw new AppError(
        "Invalid email or password",
        401,
        ERROR_CODES.INVALID_CREDENTIALS
      );
    }

    const validPassword = await bcrypt.compare(
      input.password,
      user.password
    );

    if (!validPassword) {
      throw new AppError(
        "Invalid email or password",
        401,
        ERROR_CODES.INVALID_CREDENTIALS
      );
    }

    if (user.status !== "ACTIVE") {
      throw new AppError(
        "Account is not active",
        403,
        ERROR_CODES.FORBIDDEN
      );
    }

    const payload = {
      sub: user.id,
      role: user.role,
      organizationId: user.organizationId?.toString(),
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await userRepository.updateLastLogin(user.id);

    logger.info(
      { userId: user.id },
      "User logged in"
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);

    const user = await userRepository.findById(
      payload.sub
    );

    if (!user || user.status !== "ACTIVE") {
      throw new AppError(
        "User account is unavailable",
        401,
        ERROR_CODES.UNAUTHORIZED
      );
    }

    const accessToken = generateAccessToken({
      sub: user.id,
      role: user.role,
      organizationId: user.organizationId?.toString(),
    });

    return { accessToken };
  }

  async logout(userId: string) {
    await userRepository.incrementTokenVersion(userId);

    return {
      message: "Logged out successfully",
    };
  }
}

export const authService = new AuthService();
