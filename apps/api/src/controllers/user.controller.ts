
// import type { Request, Response, NextFunction } from "express";
// import { userService } from "../services/user.services.js";

// export class UserController {
//   async getProfile(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await userService.getProfile(req.user.id);

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async updateProfile(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await userService.updateProfile(
//         req.user.id,
//         req.body
//       );

//       res.json({
//         success: true,
//         message: "Profile updated",
//         data: result,
//       });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getUsers(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await userService.getUsers({
//         organizationId: req.user.organizationId,
//         page: Number(req.query.page) || 1,
//         limit: Number(req.query.limit) || 20,
//         role: req.query.role as string,
//         status: req.query.status as string,
//         search: req.query.search as string,
//       });

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async getOrganizationUsers(
//     req: Request,
//     res: Response,
//     next: NextFunction
//   ) {
//     try {
//       const result = await userService.getOrganizationUsers(
//         req.user.organizationId,
//         Number(req.query.page) || 1,
//         Number(req.query.limit) || 20
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async updateStatus(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await userService.updateUserStatus(
//         req.params.id,
//         req.body.status
//       );

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }

//   async deleteUser(req: Request, res: Response, next: NextFunction) {
//     try {
//       const result = await userService.deleteUser(req.params.id);

//       res.json({ success: true, data: result });
//     } catch (error) {
//       next(error);
//     }
//   }
// }

// export const userController = new UserController();


import type { Request, Response, NextFunction } from "express";
import { userService } from "../services/user.services.js";

export class UserController {
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getProfile(req.user!.id);          // FIX

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.updateProfile(
        req.user!.id,                                                      // FIX
        req.body
      );

      res.json({
        success: true,
        message: "Profile updated",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.getUsers({
        organizationId: req.user!.organizationId as string,                // FIX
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

  async getOrganizationUsers(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await userService.getOrganizationUsers(
        req.user!.organizationId as string,                                // FIX
        Number(req.query.page) || 1,
        Number(req.query.limit) || 20
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.updateUserStatus(
        req.params.id as string,                                           // FIX
        req.body.status
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.deleteUser(
        req.params.id as string                                            // FIX
      );

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();