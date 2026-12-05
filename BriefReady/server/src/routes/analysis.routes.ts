import { Router } from 'express';
import { analyzeRequestHandler } from '../controllers/analysis.controller';
import { validateRequest } from '../middleware/validate.middleware';
import { AnalyzeRequestSchema } from '../validators/request.schema';

const router = Router();

router.post(
  '/',
  validateRequest({ body: AnalyzeRequestSchema }),
  analyzeRequestHandler
);

export default router;

