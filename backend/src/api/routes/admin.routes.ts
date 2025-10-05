import { Router } from 'express';
import { AdminController } from '../controllers';

export function createAdminRoutes(controller: AdminController): Router {
  const router = Router();

  /**
   * GET /admin/users/pending
   * Listar usuarios pending
   */
  router.get('/users/pending', (req, res, next) => controller.getPendingUsers(req, res, next));

  /**
   * POST /admin/users/approve
   * Aprobar usuario
   */
  router.post('/users/approve', (req, res, next) => controller.approveUser(req, res, next));

  /**
   * POST /admin/users/:userId/reject
   * Rechazar usuario
   */
  router.post('/users/:userId/reject', (req, res, next) => controller.rejectUser(req, res, next));

  /**
   * POST /admin/users/:userId/role
   * Cambiar rol de usuario
   */
  router.post('/users/:userId/role', (req, res, next) => controller.changeRole(req, res, next));

  return router;
}
