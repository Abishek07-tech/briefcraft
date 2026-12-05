import { NextFunction, Request, Response } from 'express';
import { isSupportedLanguage, SUPPORTED_LANGUAGES } from '../config/languages';
import { Project } from '../models/Project.model';
import { translateText } from '../services/translation.service';
import { AppError } from '../utils/AppError';

export function getSupportedLanguagesHandler(
  _req: Request,
  res: Response
): void {
  res.status(200).json({
    success: true,
    data: SUPPORTED_LANGUAGES,
  });
}

export async function translateTextHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { text, targetLanguage, sourceLanguage } = req.body as {
      text: string;
      targetLanguage: string;
      sourceLanguage?: string;
    };
    const result = await translateText({
      text,
      targetLanguage,
      sourceLanguage,
    });
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProjectLanguagesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { freelancerLanguage, clientLanguage } = req.body as {
      freelancerLanguage?: string;
      clientLanguage?: string;
    };

    if (freelancerLanguage && !isSupportedLanguage(freelancerLanguage)) {
      throw new AppError(
        `Unsupported freelancer language: ${freelancerLanguage}`,
        400,
        'UNSUPPORTED_LANGUAGE'
      );
    }
    if (clientLanguage && !isSupportedLanguage(clientLanguage)) {
      throw new AppError(
        `Unsupported client language: ${clientLanguage}`,
        400,
        'UNSUPPORTED_LANGUAGE'
      );
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
    }

    if (freelancerLanguage) project.freelancerLanguage = freelancerLanguage.toLowerCase();
    if (clientLanguage) project.clientLanguage = clientLanguage.toLowerCase();

    project.activityLog.push({
      eventType: 'LANGUAGE_PREFERENCES_UPDATED',
      actor: 'Freelancer',
      details: `Updated languages (Freelancer: ${project.freelancerLanguage}, Client: ${project.clientLanguage}).`,
      timestamp: new Date(),
    });
    await project.save();

    res.status(200).json({
      success: true,
      data: {
        freelancerLanguage: project.freelancerLanguage,
        clientLanguage: project.clientLanguage,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function translateProjectBriefHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { targetLanguage } = req.body as { targetLanguage: string };
    const project = await Project.findById(req.params.id);
    if (!project) {
      throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
    }

    const sourceContent = project.brief?.content || project.originalText;
    const result = await translateText({
      text: sourceContent,
      targetLanguage,
    });

    const langCode = targetLanguage.toLowerCase();
    const existingIdx = project.briefTranslations.findIndex(
      (t) => t.language === langCode
    );
    if (existingIdx >= 0) {
      project.briefTranslations[existingIdx].content = result.translatedText;
      project.briefTranslations[existingIdx].updatedAt = new Date();
    } else {
      project.briefTranslations.push({
        language: langCode,
        content: result.translatedText,
        updatedAt: new Date(),
      });
    }

    project.activityLog.push({
      eventType: 'BRIEF_TRANSLATED',
      actor: 'System',
      details: `Translated project brief to ${langCode}.`,
      timestamp: new Date(),
    });
    await project.save();

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

