export function registerAuth(req, res, next) {
    const errors = {};

    const {
        RoleId,
        FirstName,
        MiddleName,
        LastName1,
        LastName2,
        Email,
        PasswordHash: password,
        PasswordConfirm,
    } = req.body;

    const isString = (v) => typeof v === 'string';
    const isNonEmptyString = (v) => isString(v) && v.trim().length > 0;

    const roleIdNum = Number(RoleId);
    if (RoleId === undefined || RoleId === null || RoleId === '') {
        errors.RoleId = 'Debe seleccionar un rol.';
    } else if (Number.isNaN(roleIdNum) || roleIdNum <= 0) {
        errors.RoleId = 'El rol seleccionado no es válido.';
    }

    if (!isNonEmptyString(FirstName)) errors.FirstName = 'El primer nombre es obligatorio.';
    else if (!isString(FirstName)) errors.FirstName = 'El primer nombre debe ser string.';
    else if (FirstName.length < 3) errors.FirstName = 'El primer nombre debe tener mínimo 3 caracteres.';
    else if (FirstName.length > 20) errors.FirstName = 'El primer nombre debe tener máximo 20 caracteres.';

    if (!MiddleName != null && MiddleName !== '') {
        if (!isString(MiddleName)) errors.MiddleName = 'El segundo nombre debe ser string.';
        else if (MiddleName.length < 3) errors.MiddleName = 'El segundo nombre debe tener mínimo 3 caracteres.';
        else if (MiddleName.length > 20) errors.MiddleName = 'El segundo nombre debe tener máximo 20 caracteres.';
    }

    if (!isNonEmptyString(LastName1)) errors.LastName1 = 'El primer apellido es obligatorio.';
    else if (!isString(LastName1)) errors.LastName1 = 'El primer apellido debe ser string.';
    else if (LastName1.length < 3) errors.LastName1 = 'El primer apellido debe tener mínimo 3 caracteres.';
    else if (LastName1.length > 20) errors.LastName1 = 'El primer apellido debe tener máximo 20 caracteres.';

    if (!LastName2 != null && LastName2 !== '') {
        if (!isString(LastName2)) errors.LastName2 = 'El segundo apellido debe ser string.';
        else if (LastName2.length < 3) errors.LastName2 = 'El segundo apellido debe tener mínimo 3 caracteres.';
        else if (LastName2.length > 20) errors.LastName2 = 'El segundo apellido debe tener máximo 20 caracteres.';
    }

    if (!isNonEmptyString(Email)) errors.Email = 'El Email es obligatorio.';
    else if (!isString(Email)) errors.Email = 'El Email debe ser string.';
    else if (Email.length < 6) errors.Email = 'El Email debe tener mínimo 6 caracteres.';
    else if (Email.length > 50) errors.Email = 'El Email debe tener máximo 50 caracteres.';
    else if (!/^\S+@\S+\.\S+$/.test(Email)) errors.Email = 'Debe ingresar un Email válido.';

    if (!isNonEmptyString(password)) {
        errors.PasswordHash = 'Debe ingresar su contraseña.';
    } else {
        if (!isString(password)) errors.PasswordHash = 'La contraseña debe ser string.';
        else if (password.length < 8) errors.PasswordHash = 'La contraseña debe tener mínimo 8 caracteres.';
        
        if (!errors.PasswordHash) {
            if (!isNonEmptyString(PasswordConfirm)) {
                errors.PasswordConfirm = 'Debe confirmar su contraseña.';
            } else if (password !== PasswordConfirm) {
                errors.PasswordConfirm = 'La confirmación de contraseña no coincide.';
            }
        }
    }

    if (Object.keys(errors).length > 0) {
        return res.status(422).json({
            message: 'Errores de validación',
            errors
        });
    }

    next();
}