
import { Router } from "express";
import { validateRequest } from '../middleware/validation.middleware.js';
import { createJobSchema, jobIdParamsSchema, listJobsQuerySchema } from '../validators/job.validator.js';
import { jobController } from "../controllers/job.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize as authorizeRoles } from "../middleware/rbac.middleware.js";

const router: Router = Router();

router.use(authenticate);

// Job creation
router.post(
  "/",
  validateRequest(createJobSchema),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"),
  jobController.create
);

// Job listing
router.get(
  "/",
  validateRequest(listJobsQuerySchema, "query"),
  authorizeRoles(
    "SUPER_ADMIN",
    "ORG_ADMIN",
    "OPERATOR",
    "ANALYST"
  ),
  jobController.getAll
);

// Job details
router.get(
  "/:id",
  validateRequest(jobIdParamsSchema, "params"),
  authorizeRoles(
    "SUPER_ADMIN",
    "ORG_ADMIN",
    "OPERATOR",
    "ANALYST"
  ),
  jobController.getOne
);

// Job operations
router.post(
  "/:id/cancel",
  validateRequest(jobIdParamsSchema, "params"),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"),
  jobController.cancel
);

router.post(
  "/:id/retry",
  validateRequest(jobIdParamsSchema, 'params'),
  authorizeRoles("SUPER_ADMIN", "ORG_ADMIN", "OPERATOR"),
  jobController.retry
);

export default router;
