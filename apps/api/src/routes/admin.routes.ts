
import { Router } from "express";
import { adminController } from "../controllers/admin.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize as authorizeRoles } from "../middleware/rbac.middleware.js";

const router: Router = Router();

router.use(authenticate);
router.use(authorizeRoles("SUPER_ADMIN"));

router.get("/dashboard", adminController.dashboard);

router.get("/users", adminController.users);

router.get("/organizations", adminController.organizations);

// router.get("/statistics", adminController.statistics);

export default router;
