
// import type { Request, Response, NextFunction } from "express";
// import { workflowService } from "../services/workflow.services.js";

// export class WorkflowController {
//   async create(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.createWorkflow({
//         ...req.body,
//         organizationId: req.user.organizationId,
//         createdBy: req.user.id,
//       });

//       res.status(201).json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getOne(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.getWorkflow(
//         req.params.id,
//         req.user.organizationId
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getAll(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.getWorkflows({
//         organizationId: req.user.organizationId,
//         page: Number(req.query.page) || 1,
//         limit: Number(req.query.limit) || 20,
//         status: req.query.status as string,
//         search: req.query.search as string,
//       });

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async update(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.updateWorkflow(
//         req.params.id,
//         req.user.organizationId,
//         req.body
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async activate(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.activateWorkflow(
//         req.params.id,
//         req.user.organizationId
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async pause(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.pauseWorkflow(
//         req.params.id,
//         req.user.organizationId
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async archive(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.archiveWorkflow(
//         req.params.id,
//         req.user.organizationId
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async delete(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await workflowService.deleteWorkflow(
//         req.params.id,
//         req.user.organizationId
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }
// }

// export const workflowController = new WorkflowController();



import type { Request, Response, NextFunction } from "express";
import { workflowService } from "../services/workflow.services.js";

export class WorkflowController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await workflowService.createWorkflow({
        ...req.body,
        organizationId: req.user!.organizationId as string,   // FIX
        createdBy: req.user!.id,                               // FIX
      });

      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await workflowService.getWorkflow(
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
      const result = await workflowService.getWorkflows({
        organizationId: req.user!.organizationId as string,    // FIX (2 errors: possibly undefined + string|undefined)
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        status: req.query.status as string,
        search: req.query.search as string,
      });

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await workflowService.updateWorkflow(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string,                    // FIX
        req.body
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async activate(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await workflowService.activateWorkflow(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async pause(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await workflowService.pauseWorkflow(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async archive(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await workflowService.archiveWorkflow(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await workflowService.deleteWorkflow(
        req.params.id as string,                               // FIX
        req.user!.organizationId as string                     // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const workflowController = new WorkflowController();