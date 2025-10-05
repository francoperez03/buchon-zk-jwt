import { Router } from 'express';
import { EnrollController } from '../controllers';

export function createEnrollRoutes(controller: EnrollController): Router {
  const router = Router();

  /**
   * POST /enroll/request
   * Solicitar enrollment
   */
  router.post('/request', (req, res, next) => controller.enrollRequest(req, res, next));

  return router;
}
