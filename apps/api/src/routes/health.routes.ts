
import { Router } from "express";

import {
  liveness,
  readiness,
} from "../controllers/health.controller.js";

const router: Router = Router();

router.get("/", liveness);
router.get("/live", liveness);
router.get("/ready", readiness);

export default router;
