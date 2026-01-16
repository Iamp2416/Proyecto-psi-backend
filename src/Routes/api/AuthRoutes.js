import { Router } from 'express';

import { AuthController } from '../../Http/Shared/Controllers/Auth/AuthController.js';

import { registerAuth } from '../../Http/Request/RegisterAuth.js';
import { loginAuth } from '../../Http/Request/LoginAuth.js';

import { authJwt } from '../../Http/Middlewares/AuthJwt.js';

export function createAuthRoutes({ db }) {
  const router = Router();
  const controller = new AuthController({ db });


  //Ruta para el registro de usuarios
  router.post('/register', registerAuth, controller.register.bind(controller));
  //Ruta para el login de usuarios
  router.post('/login', loginAuth, controller.login.bind(controller));
  router.post('/logout', authJwt, controller.logout.bind(controller));

  //Ruta para refrescar tokens
  router.post('/refresh', controller.refresh.bind(controller));

  return router;
}
