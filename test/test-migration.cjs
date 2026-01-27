'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Debug: Ver qué roles existen
    const [roles] = await queryInterface.sequelize.query(
      `SELECT Id as id, Name as name FROM Roles WHERE Name IN ('ADMIN', 'PSICOLOGOS', 'PACIENTE')`
    );
    
    console.log('🔍 Roles encontrados:', roles);

    const adminRole = roles.find(r => r.name === 'ADMIN');
    const psicologoRole = roles.find(r => r.name === 'PSICOLOGOS');
    const pacienteRole = roles.find(r => r.name === 'PACIENTE');

    console.log('👤 Admin Role:', adminRole);
    console.log('👤 Psicologo Role:', psicologoRole);
    console.log('👤 Paciente Role:', pacienteRole);

    // Debug: Ver qué permisos existen
    const [permissions] = await queryInterface.sequelize.query(
      `SELECT id, name FROM permissions`
    );

    console.log('📋 Total de permisos encontrados:', permissions.length);

    const now = new Date();
    const rolePermissions = [];

    const getPermId = (name) => permissions.find(p => p.name === name)?.id;

    // ==================== ADMIN: TODOS LOS PERMISOS ====================
    if (adminRole) {
      console.log('✅ Asignando permisos a ADMIN...');
      permissions.forEach(permission => {
        rolePermissions.push({
          role_id: adminRole.id,
          permission_id: permission.id,
          created_at: now
        });
      });
    } else {
      console.log('❌ No se encontró el rol ADMIN');
    }

    // ==================== PSICÓLOGO ====================
    if (psicologoRole) {
      console.log('✅ Asignando permisos a PSICOLOGOS...');
      const psicologoPermissions = [
        'view_psychologist_dashboard',
        'view_own_patients',
        'edit_own_patients',
        'view_sessions',
        'create_sessions',
        'edit_sessions',
        'delete_sessions',
        'view_courses',
        'assign_courses',
        'view_tests',
        'assign_tests',
        'view_test_results',
        'view_patient_records',
        'create_notes',
        'edit_notes',
        'view_patient_reports',
        'generate_reports',
        'view_messages',
        'send_messages'
      ];

      psicologoPermissions.forEach(permName => {
        const permId = getPermId(permName);
        if (permId) {
          rolePermissions.push({
            role_id: psicologoRole.id,
            permission_id: permId,
            created_at: now
          });
        } else {
          console.log(`⚠️ Permiso no encontrado: ${permName}`);
        }
      });
    } else {
      console.log('❌ No se encontró el rol PSICOLOGOS');
    }

    // ==================== PACIENTE ====================
    if (pacienteRole) {
      console.log('✅ Asignando permisos a PACIENTE...');
      const pacientePermissions = [
        'view_patient_dashboard',
        'view_own_profile',
        'edit_own_profile',
        'view_own_sessions',
        'schedule_sessions',
        'view_assigned_courses',
        'complete_courses',
        'view_assigned_tests',
        'take_tests',
        'view_own_test_results',
        'view_own_progress',
        'send_messages',
        'view_messages'
      ];

      pacientePermissions.forEach(permName => {
        const permId = getPermId(permName);
        if (permId) {
          rolePermissions.push({
            role_id: pacienteRole.id,
            permission_id: permId,
            created_at: now
          });
        } else {
          console.log(`⚠️ Permiso no encontrado: ${permName}`);
        }
      });
    } else {
      console.log('❌ No se encontró el rol PACIENTE');
    }

    console.log('📊 Total de relaciones a insertar:', rolePermissions.length);

    if (rolePermissions.length > 0) {
      await queryInterface.bulkInsert('role_has_permissions', rolePermissions);
      console.log('✅ Permisos asignados exitosamente');
    } else {
      console.log('⚠️ No hay permisos para asignar');
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('role_has_permissions', null, {});
  }
};