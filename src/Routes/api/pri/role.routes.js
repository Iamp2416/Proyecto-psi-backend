import { Router } from 'express';
import { RoleController } from '../../../Http/Shared/Controllers/Mantenedores/RoleController.js';

export function createRoleRoutes({ db }) {
  const router = Router();
  const controller = new RoleController({ db });

  router.get('/public', controller.publicRoles);

  return router;
}
