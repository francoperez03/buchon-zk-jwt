import { Router } from 'express';
import { GroupController } from '../controllers';

export function createGroupRoutes(controller: GroupController): Router {
  const router = Router();

  /**
   * GET /group/root/:role
   * Obtener merkle root actual
   */
  router.get('/root/:role', (req, res, next) => controller.getGroupRoot(req, res, next));

  /**
   * GET /group/state/:role
   * Obtener estado completo del grupo
   */
  router.get('/state/:role', (req, res, next) => controller.getGroupState(req, res, next));

  /**
   * GET /group/members/:role
   * Obtener miembros del grupo
   */
  router.get('/members/:role', (req, res, next) => controller.getGroupMembers(req, res, next));

  /**
   * GET /groups (desde base /api/group → /api/groups)
   * Listar todos los grupos
   */
  router.get('/all', (req, res, next) => controller.listGroups(req, res, next));

  return router;
}
