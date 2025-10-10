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
   * GET /list
   * Listar todas las denuncias
   */
  router.get('/list', (req, res, next) => controller.listReports(req, res, next));

  /**
   * GET /:caseId
   * Obtener caso específico
   */
  router.get('/:caseId', (req, res, next) => controller.getCase(req, res, next));

  /**
   * GET /:caseId/content
   * Descargar contenido cifrado
   */
  router.get('/:caseId/content', (req, res, next) => controller.getCaseContent(req, res, next));

  /**
   * POST /:caseId/assign
   * Asignar caso a reviewer
   */
  router.post('/:caseId/assign', (req, res, next) => controller.assignCase(req, res, next));

  /**
   * POST /:caseId/close
   * Cerrar caso
   */
  router.post('/:caseId/close', (req, res, next) => controller.closeCase(req, res, next));

  return router;
}
