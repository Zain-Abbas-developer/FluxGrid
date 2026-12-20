// import type { Request, Response, NextFunction } from "express";
// import { organizationService } from "../services/organization.services.js";

// export class OrganizationController {
//   async create(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.createOrganization({
//         ...req.body,
//         ownerId: req.user!.id,
//       });

//       res.status(201).json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getOne(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.getOrganizationForActor(
//         req.params.id as string,
//         req.user!
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getAll(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.getOrganizations({
//         page: Number(req.query.page) || 1,
//         limit: Number(req.query.limit) || 20,
//         status: req.query.status as string,
//         plan: req.query.plan as string,
//         search: req.query.search as string,
//       });

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async update(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.updateOrganizationForActor(
//         req.params.id as string,
//         req.body,
//         req.user!
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getMe(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.getMyOrganization(req.user!);
//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async updateMe(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.updateMyOrganization(
//         req.user!,
//         req.body
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async updateStatus(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.updateOrganizationStatus(
//         req.params.id as string,
//         req.body.status
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async updatePlan(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.updatePlan(
//         req.params.id as string,
//         req.body.plan
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getUsage(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.getUsage(
//         req.params.id as string
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async delete(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await organizationService.deleteOrganization(
//         req.params.id as string
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }
// }

// export const organizationController = new OrganizationController();


import type { Request, Response, NextFunction } from "express";
import { organizationService } from "../services/organization.services.js";

export class OrganizationController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.createOrganization({
        ...req.body,
        ownerId: req.user!.id,
      });
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.getOrganizationForActor(
        req.params.id as string,
        req.user!
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.getOrganizationsForActor(
        {
          page: Number(req.query.page) || 1,
          limit: Number(req.query.limit) || 20,
          status: req.query.status as string,
          plan: req.query.plan as string,
          search: req.query.search as string,
        },
        req.user!
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.updateOrganizationForActor(
        req.params.id as string,
        req.body,
        req.user!
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.getMyOrganization(req.user!);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateMe(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.updateMyOrganization(
        req.user!,
        req.body
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const result =
        await organizationService.updateOrganizationStatusForActor(
          req.params.id as string,
          req.body.status,
          req.user!
        );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updatePlan(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.updatePlanForActor(
        req.params.id as string,
        req.body.plan,
        req.user!
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getUsage(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.getUsageForActor(
        req.params.id as string,
        req.user!
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await organizationService.deleteOrganizationForActor(
        req.params.id as string,
        req.user!
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const organizationController = new OrganizationController();