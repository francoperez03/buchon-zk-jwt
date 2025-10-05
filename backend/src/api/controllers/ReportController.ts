import { Request, Response, NextFunction } from 'express';
import { ReportService } from '../../services/ReportService';
import { IStorageProvider } from '../../interfaces/providers/IStorageProvider';
import { SubmitReportDto, ApiResponse } from '../../types';

/**
 * Controller para endpoints de denuncias
 */
export class ReportController {
  constructor(
    private reportService: ReportService,
    private storageProvider: IStorageProvider
  ) {}

  /**
   * POST /report/upload
   * Subir payload cifrado y obtener CID
   */
  async uploadPayload(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { content } = req.body;

      if (!content || typeof content !== 'string') {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'content is required and must be a string'
          }
        } as ApiResponse);
        return;
      }

      const cid = await this.storageProvider.upload(content);

      res.json({
        success: true,
        data: { cid }
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /report
   * Enviar denuncia con proof ZK
   */
  async submitReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto: SubmitReportDto = req.body;

      // Validación básica
      if (!dto.proof || !dto.merkleRoot || !dto.nullifierHash || 
          !dto.externalNullifier || !dto.signal || !dto.payloadCID) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields: proof, merkleRoot, nullifierHash, externalNullifier, signal, payloadCID'
          }
        } as ApiResponse);
        return;
      }

      const reportCase = await this.reportService.submitReport(dto);

      res.status(201).json({
        success: true,
        data: reportCase
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /reports
   * Listar todas las denuncias (requiere proof de Reviewer/Admin)
   */
  async listReports(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Por simplicidad, en este MVP no requerimos proof para listar
      // En producción, esto debería verificar proof de Reviewer/Admin
      const cases = await this.reportService.listReports(
        {},  // proof placeholder
        '0', // merkleRoot placeholder
        'Reviewer'
      );

      res.json({
        success: true,
        data: cases
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /reports/:caseId
   * Obtener caso específico
   */
  async getCase(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { caseId } = req.params;

      const reportCase = await this.reportService.getCase(caseId);

      res.json({
        success: true,
        data: reportCase
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /reports/:caseId/content
   * Descargar contenido cifrado
   */
  async getCaseContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { caseId } = req.params;

      const content = await this.reportService.getCaseContent(caseId);

      res.json({
        success: true,
        data: { content: content.toString('utf-8') }
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /reports/:caseId/assign
   * Asignar caso a reviewer
   */
  async assignCase(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { caseId } = req.params;
      const { reviewerId } = req.body;

      if (!reviewerId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'reviewerId is required'
          }
        } as ApiResponse);
        return;
      }

      const reportCase = await this.reportService.assignCase(caseId, reviewerId);

      res.json({
        success: true,
        data: reportCase
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /reports/:caseId/close
   * Cerrar caso con resolución
   */
  async closeCase(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { caseId } = req.params;
      const { resolution, note } = req.body;

      if (!resolution || !['RESOLVED', 'REJECTED'].includes(resolution)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'resolution must be one of: RESOLVED, REJECTED'
          }
        } as ApiResponse);
        return;
      }

      const reportCase = await this.reportService.closeCase(caseId, resolution, note);

      res.json({
        success: true,
        data: reportCase
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
