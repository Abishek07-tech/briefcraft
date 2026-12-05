import { Router } from 'express';
import {
  createProjectHandler,
  createShareTokenHandler,
  deleteProjectHandler,
  generateRisksHandler,
  getProjectByIdHandler,
  getProjectsHandler,
  reviseRequirementHandler,
  revokeShareTokenHandler,
  updateProjectBriefHandler,
  updateRiskStatusHandler,
} from '../controllers/project.controller';
import { validateRequest } from '../middleware/validate.middleware';
import {
  CreateProjectSchema,
  PaginationQuerySchema,
  ProjectIdParamSchema,
  UpdateBriefSchema,
} from '../validators/request.schema';

const router = Router();

router.post(
  '/',
  validateRequest({ body: CreateProjectSchema }),
  createProjectHandler
);

router.get(
  '/',
  validateRequest({ query: PaginationQuerySchema }),
  getProjectsHandler
);

router.get(
  '/:id',
  validateRequest({ params: ProjectIdParamSchema }),
  getProjectByIdHandler
);

router.patch(
  '/:id/brief',
  validateRequest({ params: ProjectIdParamSchema, body: UpdateBriefSchema }),
  updateProjectBriefHandler
);

router.delete(
  '/:id',
  validateRequest({ params: ProjectIdParamSchema }),
  deleteProjectHandler
);

router.post(
  '/:id/share-token',
  validateRequest({ params: ProjectIdParamSchema }),
  createShareTokenHandler
);

router.delete(
  '/:id/share-token',
  validateRequest({ params: ProjectIdParamSchema }),
  revokeShareTokenHandler
);

router.post(
  '/:id/risks/generate',
  validateRequest({ params: ProjectIdParamSchema }),
  generateRisksHandler
);

router.patch(
  '/:id/risks/:riskId',
  updateRiskStatusHandler
);

router.patch(
  '/:id/requirements/:pointId',
  reviseRequirementHandler
);

export default router;

