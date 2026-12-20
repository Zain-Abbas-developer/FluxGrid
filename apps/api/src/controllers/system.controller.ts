
import type { Request, Response, NextFunction } from "express";
import { systemService } from "../services/system.services.js";

export class SystemController {
  async information(req: Request, res: Response, next: NextFunction) {
    try {
      const result = systemService.getSystemInformation();

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async infrastructure(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await systemService.getInfrastructureStatus();

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateConfiguration(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await systemService.updateRuntimeConfiguration(
        req.body.key,
        req.body.value
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const systemController = new SystemController();
