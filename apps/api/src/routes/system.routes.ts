
import { Router } from "express";
import { systemController } from "../controllers/system.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize as authorizeRoles } from "../middleware/rbac.middleware.js";

const router: Router = Router();

router.use(authenticate);
router.use(authorizeRoles("SUPER_ADMIN"));

router.get("/health", systemController.information);

router.get("/configuration", systemController.infrastructure);

router.patch(
  "/configuration",
  systemController.updateConfiguration
);

export default router;
