import { RoleBusinessLogic } from '../../../Shared/BusinessLogic/Mantenedores/RoleBusinessLogic.js';

export class RoleController {
  constructor({ db }) {
    this.roleBL = new RoleBusinessLogic({ RoleModel: db.Role });
  }

  publicRoles = async (_req, res) => {
    try {
      const roles = await this.roleBL.getPublicRoles();
      return res.status(200).json({ message: 'OK', data: roles });
    } catch (_err) {
      return res.status(500).json({ message: 'Error al obtener roles.' });
    }
  };
}
