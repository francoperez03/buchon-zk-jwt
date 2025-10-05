import { Request, Response, NextFunction } from 'express';
import { UserService } from '../../services/UserService';
import { ApproveUserDto, ApiResponse, UserRole } from '../../types';

/**
 * Controller para endpoints de administración
 */
export class AdminController {
  constructor(private userService: UserService) {}

  /**
   * GET /admin/users/pending
   * Listar usuarios pending de aprobación
   */
  async getPendingUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pending = await this.userService.getPendingUsers();

      res.json({
        success: true,
        data: pending
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/users/approve
   * Aprobar un usuario y agregarlo a grupo Semaphore
   */
  async approveUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto: ApproveUserDto = req.body;

      // Validar input
      if (!dto.userId || typeof dto.userId !== 'string') {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'userId is required and must be a string'
          }
        } as ApiResponse);
        return;
      }

      if (!dto.role || !['Worker', 'Reviewer', 'Admin'].includes(dto.role)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'role must be one of: Worker, Reviewer, Admin'
          }
        } as ApiResponse);
        return;
      }

      const result = await this.userService.approveUser(dto.userId, dto.role);

      res.json({
        success: true,
        data: result
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/users/:userId/reject
   * Rechazar un usuario
   */
  async rejectUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;

      const user = await this.userService.rejectUser(userId);

      res.json({
        success: true,
        data: user
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/users/:userId/role
   * Cambiar rol de usuario
   */
  async changeRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      if (!role || !['Worker', 'Reviewer', 'Admin'].includes(role)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'role must be one of: Worker, Reviewer, Admin'
          }
        } as ApiResponse);
        return;
      }

      const membership = await this.userService.changeUserRole(userId, role as UserRole);

      res.json({
        success: true,
        data: membership
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
