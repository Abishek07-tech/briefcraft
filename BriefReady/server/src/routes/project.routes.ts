import { Router } from 'express';
import {
  createProjectHandler,
  createShareTokenHandler,
  deleteProjectHandler,
  getProjectByIdHandler,
  getProjectsHandler,
  revokeShareTokenHandler,
  updateProjectBriefHandler,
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

export default router;

