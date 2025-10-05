import { Request, Response, NextFunction } from 'express';
import { UserService } from '../../services/UserService';
import { EnrollRequestDto, ApiResponse } from '../../types';

/**
 * Controller para endpoints de enrollment
 */
export class EnrollController {
  constructor(private userService: UserService) {}

  /**
   * POST /enroll/request
   * Solicitar enrollment con identity commitment
   */
  async enrollRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto: EnrollRequestDto = req.body;

      // Validar input
      if (!dto.identityCommitment || typeof dto.identityCommitment !== 'string') {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'identityCommitment is required and must be a string'
          }
        } as ApiResponse);
        return;
      }

      const result = await this.userService.enrollRequest(dto.identityCommitment);

      res.status(201).json({
        success: true,
        data: result
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
