import bcrypt from "bcrypt";

import { safeTrim } from "../../../../Helpers/string.helper.js";
import { normalizeEmail } from "../../../../Helpers/email.helper.js";
import { normalizeUsername } from "../../../../Helpers/username.helper.js";

export class UserBusinessLogic {
  constructor({ UserModel, RoleModel, AzureUserModel, PermissionModel, sequelize }) {
    this.user = UserModel;
    this.role = RoleModel;
    this.azureUser = AzureUserModel;
    this.permission = PermissionModel;
    this.sequelize = sequelize;
  }

  async findByEmail(email, opts = {}) {
    return this.user.findOne({
      where: { Email: normalizeEmail(email) },
      ...opts,
    });
  }

  async findByUsername(username, opts = {}) {
    return this.user.findOne({
      where: { Username: safeTrim(username) },
      ...opts,
    });
  }

  async validatePublicRoleId(RoleId, { transaction } = {}) {
    const id = Number(RoleId);
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, message: "RoleId inválido." };
    }

    const role = await this.role.findByPk(id, { transaction });
    if (!role) {
      return { ok: false, message: "El rol seleccionado no existe." };
    }

    const allowedRoleIds = [2, 3]; 
    
    if (!allowedRoleIds.includes(id)) {
      return { ok: false, message: "Rol no permitido para registro." };
    }

    return { ok: true, role };
  }

  async generateUniqueUsername({ FirstName, LastName1 }, { transaction } = {}) {
    const baseRaw = `${safeTrim(FirstName)?.[0] ?? "u"}${safeTrim(LastName1) ?? "ser"}`;
    const base = normalizeUsername(baseRaw) || "user";

    let candidate = base;
    let i = 0;

    while (true) {
      const exists = await this.findByUsername(candidate, { transaction });
      if (!exists) return candidate;

      i += 1;
      candidate = `${base}${String(i).padStart(2, "0")}`;
    }
  }

  async registerLocalUser(payload) {
    const {
      RoleId,
      FirstName,
      MiddleName,
      LastName1,
      LastName2,
      Email,
      PasswordHash: plainPassword,
    } = payload;

    const email = normalizeEmail(Email);

    return this.sequelize.transaction(async (transaction) => {
      const exists = await this.findByEmail(email, { transaction });
      if (exists) {
        return { ok: false, status: 409, message: "El email ya está registrado." };
      }

      const roleValidation = await this.validatePublicRoleId(RoleId, { transaction });
      if (!roleValidation.ok) {
        return { ok: false, status: 422, message: roleValidation.message };
      }

      const Username = await this.generateUniqueUsername(
        { FirstName, LastName1 },
        { transaction }
      );

      const PasswordHash = await bcrypt.hash(plainPassword, 12);

      const user = await this.user.create(
        {
          RoleId: Number(RoleId),
          FirstName: safeTrim(FirstName),
          MiddleName: MiddleName != null ? safeTrim(MiddleName) : null,
          LastName1: safeTrim(LastName1),
          LastName2: LastName2 != null ? safeTrim(LastName2) : null,
          Username,
          Email: email,
          PasswordHash,
          is_active: 1,
        },
        { transaction }
      );

      return {
        ok: true,
        status: 201,
        message: "Usuario registrado correctamente.",
        data: {
          Id: user.Id,
          Username: user.Username,
          Email: user.Email,
          RoleId: user.RoleId,
          RoleName: roleValidation.role.Name,
        },
      };
    });
  }

  async verifyLocalCredentials({ identifier, password }) {
    const value = (identifier ?? '').trim();

    if (!value || !password) {
      return { ok: false, status: 422, message: '* Credenciales inválidas.' };
    }

    const isEmail = value.includes('@');

    const includeRoleWithPerms = [
      {
        model: this.role,
        as: 'role',
        attributes: ['Id', 'Name'],
        include: [
          {
            model: this.permission,
            as: 'permissions',
            attributes: ['id', 'name'],
            through: { attributes: [] },
          },
        ],
      },
    ];

    const user = isEmail
      ? await this.findByEmail(value, { include: includeRoleWithPerms })
      : await this.findByUsername(value, { include: includeRoleWithPerms });

    if (!user) return { ok: false, status: 422, message: '* Credenciales inválidas.' };
    if (!user.is_active) return { ok: false, status: 403, message: '* Usuario desactivado.' };

    if (!user.PasswordHash) {
      return { ok: false, status: 422, message: '* Esta cuenta no tiene contraseña local.' };
    }

    const hash = Buffer.isBuffer(user.PasswordHash)
      ? user.PasswordHash.toString()
      : user.PasswordHash;

    const valid = await bcrypt.compare(password, hash);
    if (!valid) {
      return { ok: false, status: 422, message: '* Credenciales inválidas.' };
    }

    return { ok: true, status: 200, user };
  }

}
