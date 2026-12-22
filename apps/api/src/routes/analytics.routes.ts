import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize as authorizeRoles } from '../middleware/rbac.middleware.js';

const router: Router = Router();

router.use(authenticate);

router.get(
  '/overview',
  authorizeRoles('SUPER_ADMIN', 'ORG_ADMIN', 'ANALYST'),
  analyticsController.dashboard,
);

router.get(
  '/jobs',
  authorizeRoles('SUPER_ADMIN', 'ORG_ADMIN', 'ANALYST'),
  analyticsController.jobs,
);

router.get(
  '/executions',
  authorizeRoles('SUPER_ADMIN', 'ORG_ADMIN', 'ANALYST'),
  analyticsController.executions,
);

export default router;
