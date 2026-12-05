import { NextFunction, Request, Response } from 'express';
import { analyzeClientRequest } from '../services/analysis.service';
import { prioritiseQuestionsFromAnalysis } from '../services/question.service';

export async function analyzeRequestHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { originalText } = req.body as { originalText: string };
    const analysis = await analyzeClientRequest(originalText);
    const prioritisedQuestions = prioritiseQuestionsFromAnalysis(analysis);

    res.status(200).json({
      success: true,
      data: {
        analysis,
        prioritisedQuestions,
      },
    });
  } catch (error) {
    next(error);
  }
}

