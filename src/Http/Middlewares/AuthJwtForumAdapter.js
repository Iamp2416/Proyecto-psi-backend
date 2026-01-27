import { authJwt } from './AuthJwt.js';

/**
 * Middleware adapter para usar con controladores del foro
 * Mapea req.auth a req.user para mantener consistencia
 */
export function authJwtForum(req, res, next) {
  authJwt(req, res, (err) => {
    if (err) return next(err);

    // Mapear req.auth a req.user para compatibilidad con controladores
    if (req.auth) {
      req.user = {
        Id: req.auth.sub,
        id: req.auth.sub,
        RoleId: req.auth.roleId,
        Username: req.auth.username,
        Email: req.auth.email
      };
    }

    next();
  });
}
