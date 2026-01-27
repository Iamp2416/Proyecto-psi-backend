import { Router } from 'express';

import { createAuthRoutes } from '../Routes/api/AuthRoutes.js';
import { createRoleRoutes } from '../Routes/api/pri/role.routes.js';
import { PasswordRecoveryRoutes } from '../Routes/api/pri/passwordRecoveryRoutes.js';
import { createForumRoutes } from '../Routes/api/pri/forum.routes.js';

import webRoutes from '../Routes/web.js';

export class RouteServiceProvider {
  static Routes(app, db) {
    const api = Router();

    api.use('/', createAuthRoutes({ db }));
    api.use('/roles', createRoleRoutes({ db }));
    api.use('/password-recovery', PasswordRecoveryRoutes({ db }));
    api.use('/forum', createForumRoutes({ db }));

    app.use('/api', api);

    app.use('/', webRoutes);
  }
}
