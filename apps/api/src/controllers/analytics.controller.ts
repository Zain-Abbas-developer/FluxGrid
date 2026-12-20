import type { Request, Response, NextFunction } from "express";
import { analyticsService } from "../services/analytics.services.js";

export class AnalyticsController {
  async dashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await analyticsService.getDashboardAnalytics(
        req.user!.organizationId as string                    // FIX (2 errors)
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async jobs(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await analyticsService.getJobStatistics(
        req.user!.organizationId as string                    // FIX (2 errors)
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async executions(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await analyticsService.getExecutionStatistics(
        req.user!.organizationId as string                    // FIX (2 errors)
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async usage(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await analyticsService.getOrganizationUsage(
        req.user!.organizationId as string                    // FIX (2 errors)
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();