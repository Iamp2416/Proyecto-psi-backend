'use strict';

module.exports = {
  up: async (queryInterface) => {
    // 1) Traer roles
    const [roles] = await queryInterface.sequelize.query(
      `SELECT Id as id, Name as name FROM Roles WHERE Name IN ('ADMIN', 'PSICOLOGOS', 'PACIENTE')`
    );

    const adminRole = roles.find(r => r.name === 'ADMIN');
    const psicologoRole = roles.find(r => r.name === 'PSICOLOGOS');
    const pacienteRole = roles.find(r => r.name === 'PACIENTE');

    // 2) Traer permisos (los que ya existen en tu tabla)
    const [permissions] = await queryInterface.sequelize.query(
      `SELECT id, name FROM permissions`
    );

    const permMap = new Map(permissions.map(p => [p.name, p.id]));
    const now = new Date();

    // 3) Para evitar duplicados si corres el seeder 2 veces
    const [existing] = await queryInterface.sequelize.query(
      `SELECT role_id, permission_id FROM role_has_permissions`
    );
    const existingPairs = new Set(existing.map(x => `${x.role_id}:${x.permission_id}`));

    const rolePermissions = [];

    const addPerm = (roleId, permName) => {
      const permId = permMap.get(permName);
      if (!permId) return; // si no existe en tabla, no lo insertes

      const key = `${roleId}:${permId}`;
      if (existingPairs.has(key)) return;

      rolePermissions.push({
        role_id: roleId,
        permission_id: permId,
        created_at: now
      });
      existingPairs.add(key);
    };

    // ==================== ADMIN: TODOS LOS PERMISOS ====================
    if (adminRole) {
      permissions.forEach(p => addPerm(adminRole.id, p.name));
    }

    // ==================== PSICÓLOGO: SOLO LOS QUE YA TIENES ====================
    if (psicologoRole) {
      const psicologoPermissions = [
        'view_psychologist_dashboard',
        'view_courses',
        'view_tests',
        'view_test_results',
        'view_patient_records',
        'create_notes',
        'edit_notes',
        'view_patient_reports',
        'view_messages',
        'send_messages'
      ];

      psicologoPermissions.forEach(name => addPerm(psicologoRole.id, name));
    }

    // ==================== PACIENTE: SOLO LOS QUE YA TIENES ====================
    if (pacienteRole) {
      const pacientePermissions = [
        'view_patient_dashboard',
        'view_own_profile',
        'edit_own_profile',
        'view_own_sessions',
        'schedule_sessions',
        'view_assigned_tests',
        'take_tests',
        'view_own_test_results',
        'send_messages',
        'view_messages'
      ];

      pacientePermissions.forEach(name => addPerm(pacienteRole.id, name));
    }

    if (rolePermissions.length > 0) {
      await queryInterface.bulkInsert('role_has_permissions', rolePermissions);
    }
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('role_has_permissions', null, {});
  }
};
