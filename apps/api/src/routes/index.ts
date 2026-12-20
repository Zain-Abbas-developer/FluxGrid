
import { Router } from "express";

import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import organizationRoutes from "./organization.routes.js";
import jobRoutes from "./job.routes.js";
import workflowRoutes from "./workflow.routes.js";
import analyticsRoutes from "./analytics.routes.js";
import adminRoutes from "./admin.routes.js";
import systemRoutes from "./system.routes.js";
import healthRoutes from "./health.routes.js";

const router: Router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/organizations", organizationRoutes);
router.use("/jobs", jobRoutes);
router.use("/workflows", workflowRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/admin", adminRoutes);
router.use("/system", systemRoutes);
router.use("/health", healthRoutes);

export default router;
