import { NextFunction, Request, Response } from 'express';
import * as projectService from '../services/project.service';
import * as riskService from '../services/risk.service';

export async function createProjectHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await projectService.createProject(req.body);
    res.status(201).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProjectsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = req.query as unknown as projectService.ListProjectsQuery;
    const result = await projectService.getProjects(query);
    res.status(200).json({
      success: true,
      data: result.projects,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProjectByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await projectService.getProjectById(
      req.params.id as string
    );
    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProjectBriefHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await projectService.updateProjectBrief(
      req.params.id as string,
      req.body
    );
    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProjectHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await projectService.deleteProject(req.params.id as string);
    res.status(200).json({
      success: true,
      message: 'Project and related client answers deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function createShareTokenHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await projectService.createProjectShareToken(
      req.params.id as string
    );
    res.status(201).json({
      success: true,
      data: {
        shareToken: result.rawToken,
        expiresAt: result.expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function revokeShareTokenHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await projectService.revokeProjectShareToken(req.params.id as string);
    res.status(200).json({
      success: true,
      message: 'Share token revoked successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function generateRisksHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const risks = await riskService.generateWrongGuessRisks(req.params.id as string);
    res.status(200).json({
      success: true,
      data: risks,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateRiskStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { resolutionStatus } = req.body as { resolutionStatus: 'Open' | 'Resolved' };
    const risks = await riskService.updateRiskResolution(
      req.params.id as string,
      req.params.riskId as string,
      resolutionStatus
    );
    res.status(200).json({
      success: true,
      data: risks,
    });
  } catch (error) {
    next(error);
  }
}

export async function reviseRequirementHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const project = await projectService.reviseRequirement(
      req.params.id as string,
      req.params.pointId as string,
      req.body
    );
    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
}
