
import { jobRepository } from "../repositories/job.repository.js";
import { executionRepository } from "../repositories/execution.repository.js";
import { organizationRepository } from "../repositories/organization.repository.js";

export class AnalyticsService {
  async getJobStatistics(organizationId: string) {
    const [statuses, total] = await Promise.all([
      jobRepository.countByStatus(organizationId),
      jobRepository.countTotal(organizationId),
    ]);

    return {
      total,
      statuses: Object.fromEntries(
        statuses.map((item) => [
          item._id,
          item.count,
        ])
      ),
    };
  }

  async getExecutionStatistics(
    organizationId: string
  ) {
    const statuses =
      await executionRepository.countByStatus(
        organizationId
      );

    return {
      statuses: Object.fromEntries(
        statuses.map((item) => [
          item._id,
          item.count,
        ])
      ),
    };
  }

  async getOrganizationUsage(
    organizationId: string
  ) {
    const organization =
      await organizationRepository.findById(
        organizationId
      );

    if (!organization) {
      throw new Error("Organization not found");
    }

    return {
      plan: organization.plan,
      limits: organization.limits,
      usage: organization.usage,
    };
  }

  async getDashboardAnalytics(
    organizationId: string
  ) {
    const [
      jobs,
      executions,
      usage,
    ] = await Promise.all([
      this.getJobStatistics(organizationId),
      this.getExecutionStatistics(organizationId),
      this.getOrganizationUsage(organizationId),
    ]);

    return {
      jobs,
      executions,
      usage,
      generatedAt: new Date().toISOString(),
    };
  }
}

export const analyticsService = new AnalyticsService();
