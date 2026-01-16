export function loginAuth(req, res, next) {
  const errors = {};

  if (!req.body.identifier) {
    errors.identifier = 'Debe ingresar su usuario o correo.';
  } else if (typeof req.body.identifier !== 'string') {
    errors.identifier = 'Debe ingresar un usuario o correo válido.';
  }

  if (!req.body.password) {
    errors.password = 'Debe ingresar su contraseña.';
  } else if (typeof req.body.password !== 'string') {
    errors.password = 'La contraseña debe ser una cadena.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ message: 'Errores de validación', errors });
  }

  next();
}
