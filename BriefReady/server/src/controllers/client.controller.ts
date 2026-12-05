import { NextFunction, Request, Response } from 'express';
import * as clientService from '../services/client.service';

export async function getProjectQuestionsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const questions = await clientService.getProjectQuestions(
      req.params.id as string
    );
    res.status(200).json({
      success: true,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
}

export async function submitClientAnswerHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const answer = await clientService.submitClientAnswer(
      req.params.id as string,
      req.body
    );
    res.status(201).json({
      success: true,
      data: answer,
    });
  } catch (error) {
    next(error);
  }
}

export async function getClientAnswersHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const answers = await clientService.getClientAnswers(
      req.params.id as string
    );
    res.status(200).json({
      success: true,
      data: answers,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPublicProjectByTokenHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await clientService.getProjectByShareToken(
      req.params.token as string
    );
    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
}
