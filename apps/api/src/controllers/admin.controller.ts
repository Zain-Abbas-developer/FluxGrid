import type { Request, Response, NextFunction } from "express";
import { adminService } from "../services/admin.services.js";

export class AdminController {
  async dashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getDashboard();

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async organizations(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getOrganizations({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        status: req.query.status as string,
        plan: req.query.plan as string,
        search: req.query.search as string,
      });

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async suspendOrganization(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.suspendOrganization(
        req.params.id as string                                    // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async activateOrganization(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.activateOrganization(
        req.params.id as string                                    // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updatePlan(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.updateOrganizationPlan(
        req.params.id as string,                                   // FIX
        req.body.plan
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async users(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getUsers({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        role: req.query.role as string,
        status: req.query.status as string,
        search: req.query.search as string,
      });

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateUserRole(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.updateUserRole(
        req.params.id as string,                                   // FIX
        req.body.role
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async organizationJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await adminService.getOrganizationJobs(
        req.params.organizationId as string,                       // FIX
        Number(req.query.page) || 1,
        Number(req.query.limit) || 20
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();