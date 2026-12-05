import { Router } from 'express';
import {
  getClientAnswersHandler,
  getProjectQuestionsHandler,
  getPublicProjectByTokenHandler,
  submitClientAnswerHandler,
  submitPublicClientReviewHandler,
} from '../controllers/client.controller';
import { validateRequest } from '../middleware/validate.middleware';
import {
  ProjectIdParamSchema,
  ShareTokenParamSchema,
  SubmitClientAnswerSchema,
} from '../validators/request.schema';

const router = Router();

router.get(
  '/projects/:id/questions',
  validateRequest({ params: ProjectIdParamSchema }),
  getProjectQuestionsHandler
);

router.post(
  '/projects/:id/answers',
  validateRequest({ params: ProjectIdParamSchema, body: SubmitClientAnswerSchema }),
  submitClientAnswerHandler
);

router.get(
  '/projects/:id/answers',
  validateRequest({ params: ProjectIdParamSchema }),
  getClientAnswersHandler
);

router.get(
  '/public/:token',
  validateRequest({ params: ShareTokenParamSchema }),
  getPublicProjectByTokenHandler
);

router.post(
  '/public/:token/approve',
  validateRequest({ params: ShareTokenParamSchema }),
  submitPublicClientReviewHandler
);

export default router;

