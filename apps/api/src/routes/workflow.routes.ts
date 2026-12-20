
import { Router } from "express";
import { validateRequest } from '../middleware/validation.middleware.js';
import { createWorkflowSchema, updateWorkflowSchema, updateWorkflowStatusSchema, workflowIdParamsSchema } from '../validators/workflow.validator.js';
import { workflowController } from "../controllers/workflow.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize as authorizeRoles } from "../middleware/rbac.middleware.js";

const router: Router = Router();

router.use(authenticate);

// Read workflows
router.get(
  "/",
  authorizeRoles(
    "SUPER_ADMIN",
    "ORG_ADMIN",
    "OPERATOR",
    "ANALYST"
  ),
  workflowController.getAll
);

router.get(
  "/:id",
  authorizeRoles(
    "SUPER_ADMIN",
    "ORG_ADMIN",
    "OPERATOR",
    "ANALYST"
  ),
  workflowController.getOne
);

// Create and modify workflows
router.post(
  "/",
  validateRequest(createWorkflowSchema),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"),
  workflowController.create
);

router.patch(
  "/:id",
  validateRequest(workflowIdParamsSchema, "params"),
  validateRequest(updateWorkflowSchema),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"),
  workflowController.update
);

// Workflow lifecycle
router.patch(
  "/:id/status",
  validateRequest(workflowIdParamsSchema, "params"),
  validateRequest(updateWorkflowStatusSchema),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"),
  workflowController.activate
);

router.delete(
  "/:id",
  validateRequest(workflowIdParamsSchema, "params"),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN"),
  workflowController.delete
);

export default router;
