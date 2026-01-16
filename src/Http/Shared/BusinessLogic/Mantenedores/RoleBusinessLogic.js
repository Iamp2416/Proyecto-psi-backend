export class RoleBusinessLogic {
  constructor({ RoleModel }) {
    if (!RoleModel) throw new Error('RoleBusinessLogic: RoleModel requerido');
    this.Role = RoleModel;
  }

  async getPublicRoles() {
    return this.Role.findAll({
      attributes: ['Id', 'Name'],
      order: [['Id', 'ASC']],
    });
  }
}
