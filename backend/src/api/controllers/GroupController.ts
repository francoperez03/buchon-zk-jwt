import { Request, Response, NextFunction } from 'express';
import { GroupService } from '../../services/GroupService';
import { ApiResponse, UserRole } from '../../types';

/**
 * Controller para endpoints de grupos Semaphore
 */
export class GroupController {
  constructor(private groupService: GroupService) {}

  /**
   * GET /group/root/:role
   * Obtener merkle root actual de un grupo
   */
  async getGroupRoot(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role } = req.params;

      // Validar role
      if (!['Worker', 'Reviewer', 'Admin'].includes(role)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'role must be one of: Worker, Reviewer, Admin'
          }
        } as ApiResponse);
        return;
      }

      const root = await this.groupService.getGroupRoot(role as UserRole);

      res.json({
        success: true,
        data: { role, merkleRoot: root }
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /group/state/:role
   * Obtener estado completo de un grupo
   */
  async getGroupState(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role } = req.params;

      if (!['Worker', 'Reviewer', 'Admin'].includes(role)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'role must be one of: Worker, Reviewer, Admin'
          }
        } as ApiResponse);
        return;
      }

      const state = await this.groupService.getGroupState(role as UserRole);

      res.json({
        success: true,
        data: state
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /group/members/:role
   * Obtener lista de commitments de miembros
   */
  async getGroupMembers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role } = req.params;

      if (!['Worker', 'Reviewer', 'Admin'].includes(role)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'role must be one of: Worker, Reviewer, Admin'
          }
        } as ApiResponse);
        return;
      }

      const members = await this.groupService.getGroupMembers(role as UserRole);

      res.json({
        success: true,
        data: { role, members }
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /groups
   * Listar todos los grupos
   */
  async listGroups(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const groups = await this.groupService.listGroups();

      res.json({
        success: true,
        data: groups
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
