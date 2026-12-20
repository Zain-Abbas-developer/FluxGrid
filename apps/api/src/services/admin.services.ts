
import { userRepository } from "../repositories/user.repository.js";
import { organizationRepository } from "../repositories/organization.repository.js";
import { jobRepository } from "../repositories/job.repository.js";

import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/error.code.js";

export class AdminService {
  async getDashboard() {
    const [
      totalUsers,
      totalOrganizations,
    ] = await Promise.all([
      userRepository.findAll({
        page: 1,
        limit: 1,
      }),
      organizationRepository.countAll(),
    ]);

    return {
      users: totalUsers.pagination.total,
      organizations: totalOrganizations,
    };
  }

  async getOrganizations(options: {
    page?: number;
    limit?: number;
    status?: string;
    plan?: string;
    search?: string;
  }) {
    return organizationRepository.findAll(options);
  }

  async suspendOrganization(id: string) {
    const organization =
      await organizationRepository.updateById(
        id,
        { status: "SUSPENDED" }
      );

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async activateOrganization(id: string) {
    const organization =
      await organizationRepository.updateById(
        id,
        { status: "ACTIVE" }
      );

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async updateOrganizationPlan(
    id: string,
    plan: "FREE" | "STARTER" | "PRO" | "ENTERPRISE"
  ) {
    const organization =
      await organizationRepository.updateById(
        id,
        { plan }
      );

    if (!organization) {
      throw new AppError(
        "Organization not found",
        404,
        ERROR_CODES.ORGANIZATION_NOT_FOUND
      );
    }

    return organization;
  }

  async getOrganizationJobs(
    organizationId: string,
    page = 1,
    limit = 20
  ) {
    return jobRepository.findAll({
      organizationId,
      page,
      limit,
    });
  }

  async getUsers(options: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }) {
    return userRepository.findAll(options);
  }

  async updateUserRole(
    userId: string,
    role: string
  ) {
    const allowedRoles = [
      "SUPER_ADMIN",
      "ORG_ADMIN",
      "OPERATOR",
      "ANALYST",
      "GUEST",
    ];

    if (!allowedRoles.includes(role)) {
      throw new AppError(
        "Invalid user role",
        400,
        ERROR_CODES.VALIDATION_ERROR
      );
    }

    const user = await userRepository.updateById(
      userId,
      { role }
    );

    if (!user) {
      throw new AppError(
        "User not found",
        404,
        ERROR_CODES.NOT_FOUND
      );
    }

    await userRepository.incrementTokenVersion(userId);

    return user;
  }
}

export const adminService = new AdminService();
