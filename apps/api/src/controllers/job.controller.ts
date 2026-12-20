import type { Request, Response, NextFunction } from "express";
import { jobService } from "../services/job.services.js";

export class JobController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await jobService.createJob({
        ...req.body,
        organizationId: req.user!.organizationId as string,   // FIX
        createdBy: req.user!.id,                               // FIX
      });

      res.status(201).json({
        success: true,
        message: "Job submitted",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await jobService.getJob(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await jobService.getJobs({
        organizationId: req.user!.organizationId as string,    // FIX
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        status: req.query.status as string,
        priority: req.query.priority as string,
        search: req.query.search as string,
      });

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await jobService.cancelJob(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async retry(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await jobService.retryJob(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async statistics(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await jobService.getJobStatistics(
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const jobController = new JobController();