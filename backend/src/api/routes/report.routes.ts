import { Router } from 'express';
import { ReportController } from '../controllers';

export function createReportRoutes(controller: ReportController): Router {
  const router = Router();

  /**
   * POST /report/upload
   * Subir payload cifrado
   */
  router.post('/upload', (req, res, next) => controller.uploadPayload(req, res, next));

  /**
   * POST /report
   * Enviar denuncia con proof
   */
  router.post('/', (req, res, next) => controller.submitReport(req, res, next));

  /**
   * GET /reports
   * Listar todas las denuncias
   */
  router.get('s', (req, res, next) => controller.listReports(req, res, next));

  /**
   * GET /reports/:caseId
   * Obtener caso específico
   */
  router.get('s/:caseId', (req, res, next) => controller.getCase(req, res, next));

  /**
   * GET /reports/:caseId/content
   * Descargar contenido cifrado
   */
  router.get('s/:caseId/content', (req, res, next) => controller.getCaseContent(req, res, next));

  /**
   * POST /reports/:caseId/assign
   * Asignar caso a reviewer
   */
  router.post('s/:caseId/assign', (req, res, next) => controller.assignCase(req, res, next));

  /**
   * POST /reports/:caseId/close
   * Cerrar caso
   */
  router.post('s/:caseId/close', (req, res, next) => controller.closeCase(req, res, next));

  return router;
}
