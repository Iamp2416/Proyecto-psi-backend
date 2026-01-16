import { createAuthRoutes } from '../Routes/api/AuthRoutes.js';
import { createRoleRoutes } from '../Routes/api/pri/role.routes.js';


import webRoutes from '../Routes/web.js';

export class RouteServiceProvider {
  static registerRoutes(app, db) {
    app.use('/api', createAuthRoutes({ db }));
    app.use('/api/roles', createRoleRoutes({ db }));



    app.use('/', webRoutes);
  }
}
