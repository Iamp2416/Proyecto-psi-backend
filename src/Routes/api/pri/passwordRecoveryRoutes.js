import { Router } from 'express';
import { PasswordRecoveryController } from '../../../Http/Shared/Controllers/Auth/PasswordRecoveryController.js';

export function PasswordRecoveryRoutes({ db }) {
  const router = Router();
  const controller = new PasswordRecoveryController({ db });

  router.post('/request', controller.request);
  router.post('/reset', controller.reset);

  return router;
}
