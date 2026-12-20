
import { Router } from "express";
import { validateRequest } from '../middleware/validation.middleware.js';
import { updateMeSchema, updateUserSchema, updateUserStatusSchema, userIdParamsSchema } from '../validators/user.validator.js';
import { userController } from "../controllers/user.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize as authorizeRoles } from "../middleware/rbac.middleware.js";

const router: Router = Router();

router.use(authenticate);

// Current user
router.get("/me", userController.getProfile);
router.patch("/me", validateRequest(updateMeSchema) ,userController.updateProfile);

// User listing and details
router.get(
  "/",
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN"),
  userController.getUsers
);

router.get(
  "/:id",
  validateRequest(userIdParamsSchema, "params"),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN"),
  userController.getProfile
);

// User administration
router.patch(
  "/:id/status",
  validateRequest(userIdParamsSchema, "params"),
  validateRequest(updateUserStatusSchema),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN"),
  userController.updateStatus
);

router.delete(
  "/:id",
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN"),
  userController.deleteUser
);

export default router;
