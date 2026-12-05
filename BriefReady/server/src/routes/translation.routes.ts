import { Router } from 'express';
import {
  getSupportedLanguagesHandler,
  translateProjectBriefHandler,
  translateTextHandler,
  updateProjectLanguagesHandler,
} from '../controllers/translation.controller';
import { validateRequest } from '../middleware/validate.middleware';
import { ProjectIdParamSchema } from '../validators/request.schema';

const router = Router();

router.get('/languages', getSupportedLanguagesHandler);
router.post('/translate', translateTextHandler);

router.patch(
  '/projects/:id/languages',
  validateRequest({ params: ProjectIdParamSchema }),
  updateProjectLanguagesHandler
);

router.post(
  '/projects/:id/translate-brief',
  validateRequest({ params: ProjectIdParamSchema }),
  translateProjectBriefHandler
);

export default router;

