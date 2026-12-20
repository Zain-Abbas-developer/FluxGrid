// import { Router } from "express";
// import { validateRequest } from '../middleware/validation.middleware.js';
// import { createOrganizationSchema,
//   updateOrganizationSchema,
//   updateOrganizationStatusSchema,
//   updateOrganizationPlanSchema,
//   organizationIdParamsSchema
//  } from '../validators/organization.validator.js';
// import { organizationController } from "../controllers/organization.controller.js";
// import { authenticate } from "../middleware/auth.middleware.js";
// import { authorize as authorizeRoles } from "../middleware/rbac.middleware.js";

// const router: Router = Router();

// router.use(authenticate);

// // Organization creation
// router.post(
//   "/",
//   validateRequest(createOrganizationSchema),
//   authorizeRoles("SUPER_ADMIN"),
//   organizationController.create
// );

// // Super Admin organization management
// router.get(
//   "/",
//   authorizeRoles("SUPER_ADMIN"),
//   organizationController.getAll
// );

// router.get(
//   "/:id",
//   validateRequest(organizationIdParamsSchema, "params"),
//   authorizeRoles("SUPER_ADMIN"),
//   organizationController.getOne
// );

// router.patch(
//   "/:id",
//   validateRequest(organizationIdParamsSchema, "params"),
//   validateRequest(updateOrganizationSchema),
//   authorizeRoles("SUPER_ADMIN"),
//   organizationController.update
// );

// router.patch(
//   "/:id/status",
//   authorizeRoles("SUPER_ADMIN"),
//   validateRequest(organizationIdParamsSchema, "params"),
//   validateRequest(updateOrganizationStatusSchema),
//   organizationController.updateStatus
// );

// router.patch(
//   "/:id/plan",
//   authorizeRoles("SUPER_ADMIN"),
//   validateRequest(organizationIdParamsSchema, "params"),
//   validateRequest(updateOrganizationPlanSchema),
//   organizationController.updatePlan
// );

// router.delete(
//   "/:id",
//   authorizeRoles("SUPER_ADMIN"),
//   organizationController.delete
// );

// export default router;


import { Router } from "express";
import { validateRequest } from "../middleware/validation.middleware.js";
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  updateOrganizationStatusSchema,
  updateOrganizationPlanSchema,
  organizationIdParamsSchema,
} from "../validators/organization.validator.js";
import { organizationController } from "../controllers/organization.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";

const router: Router = Router();

router.use(authenticate);

// ORG_ADMIN: own organization only
router.get(
  "/me",
  authorize("ORG_ADMIN"),
  organizationController.getMe
);

router.patch(
  "/me",
  authorize("ORG_ADMIN"),
  validateRequest(updateOrganizationSchema),
  organizationController.updateMe
);

// SUPER_ADMIN: organization management
router.post(
  "/",
  authorize("SUPER_ADMIN"),
  validateRequest(createOrganizationSchema),
  organizationController.create
);

router.get(
  "/",
  authorize("SUPER_ADMIN"),
  organizationController.getAll
);

router.get(
  "/:id",
  authorize("SUPER_ADMIN", "ORG_ADMIN"),
  validateRequest(organizationIdParamsSchema, "params"),
  organizationController.getOne
);

router.patch(
  "/:id",
  authorize("SUPER_ADMIN", "ORG_ADMIN"),
  validateRequest(organizationIdParamsSchema, "params"),
  validateRequest(updateOrganizationSchema),
  organizationController.update
);

router.patch(
  "/:id/status",
  authorize("SUPER_ADMIN"),
  validateRequest(organizationIdParamsSchema, "params"),
  validateRequest(updateOrganizationStatusSchema),
  organizationController.updateStatus
);

router.patch(
  "/:id/plan",
  authorize("SUPER_ADMIN"),
  validateRequest(organizationIdParamsSchema, "params"),
  validateRequest(updateOrganizationPlanSchema),
  organizationController.updatePlan
);

router.get(
  "/:id/usage",
  authorize("SUPER_ADMIN"),
  validateRequest(organizationIdParamsSchema, "params"),
  organizationController.getUsage
);

router.delete(
  "/:id",
  authorize("SUPER_ADMIN"),
  validateRequest(organizationIdParamsSchema, "params"),
  organizationController.delete
);

export default router;
