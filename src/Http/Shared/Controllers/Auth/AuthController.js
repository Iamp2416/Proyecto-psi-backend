import { UserBusinessLogic } from '../../../Shared/BusinessLogic/Mantenedores/UserBusinessLogic.js';
import { AuthBusinessLogic } from '../../../Shared/BusinessLogic/Auth/AuthBusinessLogic.js';

import { JwtService } from '../../../Services/JwtService.js';
import { RefreshTokenService } from '../../../Services/RefreshTokenService.js';
import { TokenService } from '../../../Services/TokenService.js';

export class AuthController {
  constructor({ db }) {
    const jwtService = new JwtService({
      secret: process.env.JWT_SECRET,
      expiresIn: process.env.JWT_EXPIRES_IN,
    });

    const refreshTokenService = new RefreshTokenService({ 
      RefreshToken: db.RefreshToken 
    });

    const tokenService = new TokenService({
      jwtService,
      refreshTokenService
    });

    this.userBL = new UserBusinessLogic({
      UserModel       : db.User,
      RoleModel       : db.Role,
      PermissionModel : db.Permission,
      AzureUserModel  : db.AzureUser,
      sequelize       : db.sequelize,
    });


    this.authBL = new AuthBusinessLogic({ tokenService });

    this.tokenService = tokenService;
    this.db = db;
  }

  register = async (req, res) => {
    try {
      const result = await this.userBL.registerLocalUser(req.body);
      return res
        .status(result.status)
        .json({ message: result.message, data: result.data ?? null });
    } catch (err) {
      return res
        .status(500)
        .json({ message: 'Ocurrió un error al crear el registro de usuario.' });
    }
  };

  login = async (req, res) => {
    try {
      const result = await this.userBL.verifyLocalCredentials(req.body);
      if (!result.ok) return res.status(result.status).json({ message: result.message });

      const token       = await this.authBL.issueTokens(result.user);
      
      const roleName    = result.user.role?.Name ?? null;
      const permissions = (result.user.role?.permissions ?? []).map(p => p.name);

      return res.status(200).json({
        message: 'Ha ingresado al sistema satisfactoriamente.',
        data: {
          user: {
            Id         : result.user.Id,
            Username   : result.user.Username,
            Email      : result.user.Email,
            RoleId     : result.user.RoleId,
            RoleName   : roleName,
            Permission : permissions,
          },
          token,
        },
      });
    } catch (err) {
      console.error('Login error',err);
      return res.status(500).json({ 

        message: 'Ocurrió un error al iniciar la sesión de usuario.',
        error: err?.message ?? String(err),

      });
    }
  };

  refresh = async (req, res) => {
    try {
      const refreshToken = req.body?.refreshToken;
      if (!refreshToken) return res.status(400).json({ message: 'refreshToken requerido.' });

      const row = await this.authBL.refreshTokenService.findValid(refreshToken);
      if (!row) return res.status(401).json({ message: 'Refresh token inválido o expirado.' });

      const user = await this.db.User.findByPk(row.user_id);
      if (!user) return res.status(401).json({ message: 'Usuario no válido.' });

      const out = await this.authBL.refresh(refreshToken, user);
      return res.status(out.status).json({ message: out.ok ? 'OK' : out.message, data: out.data ?? null });
    } catch {
      return res.status(500).json({ message: 'Error al refrescar token.' });
    }
  };

  logout = async (req, res) => {
    try {
      const refreshToken = req.body?.refreshToken;
      if (!refreshToken) return res.status(400).json({ message: 'refreshToken requerido.' });

      await this.authBL.logout(refreshToken);
      return res.status(200).json({ message: 'OK' });
    } catch {
      return res.status(500).json({ message: 'Error al cerrar sesión.' });
    }
  };
}
