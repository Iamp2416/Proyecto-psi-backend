import { authJwt } from './AuthJwt.js';

export function authJwtForumOptional(req, res, next) {
  const authHeader = req.headers.authorization || "";
  
  console.log('=== AUTH JWT OPTIONAL ===');
  console.log('Header completo:', authHeader);
  
  const [type, token] = authHeader.split(" ");

  if (type !== "Bearer" || !token) {
    console.log('❌ No hay token Bearer');
    req.user = null;
    return next();
  }

  console.log('✅ Token Bearer encontrado:', token.substring(0, 20) + '...');

  authJwt(req, res, (err) => {
    if (err) {
      console.log('❌ Error validando token:', err);
      req.user = null;
      return next();
    }

    console.log('✅ Token válido, req.auth:', req.auth);

    if (req.auth) {
      req.user = {
        Id: req.auth.sub,
        id: req.auth.sub,
        RoleId: req.auth.roleId,
        Username: req.auth.username,
        Email: req.auth.email
      };
      console.log('✅ req.user creado:', req.user);
    }

    next();
  });
}