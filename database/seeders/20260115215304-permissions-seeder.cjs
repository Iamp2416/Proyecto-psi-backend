'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   const now = new Date();
    
    const permissions = [
      // ==================== PERMISOS ADMIN ====================
      // Dashboard
      { name: 'view_admin_dashboard', guard_name: 'api', description: 'Ver dashboard de administrador', created_at: now, updated_at: now },
      
      // Usuarios
      { name: 'view_users', guard_name: 'api', description: 'Ver lista de usuarios', created_at: now, updated_at: now },
      { name: 'create_users', guard_name: 'api', description: 'Crear usuarios', created_at: now, updated_at: now },
      { name: 'edit_users', guard_name: 'api', description: 'Editar usuarios', created_at: now, updated_at: now },
      { name: 'delete_users', guard_name: 'api', description: 'Eliminar usuarios', created_at: now, updated_at: now },
      
      // Roles y Permisos
      { name: 'view_roles', guard_name: 'api', description: 'Ver roles', created_at: now, updated_at: now },
      { name: 'create_roles', guard_name: 'api', description: 'Crear roles', created_at: now, updated_at: now },
      { name: 'edit_roles', guard_name: 'api', description: 'Editar roles', created_at: now, updated_at: now },
      { name: 'delete_roles', guard_name: 'api', description: 'Eliminar roles', created_at: now, updated_at: now },
      { name: 'assign_permissions', guard_name: 'api', description: 'Asignar permisos a roles', created_at: now, updated_at: now },
      
      // Psicólogos
      { name: 'view_psychologists', guard_name: 'api', description: 'Ver lista de psicólogos', created_at: now, updated_at: now },
      { name: 'create_psychologists', guard_name: 'api', description: 'Crear psicólogos', created_at: now, updated_at: now },
      { name: 'edit_psychologists', guard_name: 'api', description: 'Editar psicólogos', created_at: now, updated_at: now },
      { name: 'delete_psychologists', guard_name: 'api', description: 'Eliminar psicólogos', created_at: now, updated_at: now },
      
      // Pacientes
      { name: 'view_patients', guard_name: 'api', description: 'Ver lista de pacientes', created_at: now, updated_at: now },
      { name: 'create_patients', guard_name: 'api', description: 'Crear pacientes', created_at: now, updated_at: now },
      { name: 'edit_patients', guard_name: 'api', description: 'Editar pacientes', created_at: now, updated_at: now },
      { name: 'delete_patients', guard_name: 'api', description: 'Eliminar pacientes', created_at: now, updated_at: now },
      
      // Cursos
      { name: 'view_all_courses', guard_name: 'api', description: 'Ver todos los cursos', created_at: now, updated_at: now },
      { name: 'create_courses', guard_name: 'api', description: 'Crear cursos', created_at: now, updated_at: now },
      { name: 'edit_courses', guard_name: 'api', description: 'Editar cursos', created_at: now, updated_at: now },
      { name: 'delete_courses', guard_name: 'api', description: 'Eliminar cursos', created_at: now, updated_at: now },
      
      // Tests
      { name: 'view_all_tests', guard_name: 'api', description: 'Ver todos los tests', created_at: now, updated_at: now },
      { name: 'create_tests', guard_name: 'api', description: 'Crear tests', created_at: now, updated_at: now },
      { name: 'edit_tests', guard_name: 'api', description: 'Editar tests', created_at: now, updated_at: now },
      { name: 'delete_tests', guard_name: 'api', description: 'Eliminar tests', created_at: now, updated_at: now },
      
      // Reportes
      { name: 'view_reports', guard_name: 'api', description: 'Ver reportes generales', created_at: now, updated_at: now },
      { name: 'export_data', guard_name: 'api', description: 'Exportar datos', created_at: now, updated_at: now },
      
      // Configuración
      { name: 'manage_settings', guard_name: 'api', description: 'Gestionar configuración del sistema', created_at: now, updated_at: now },
      
      // ==================== PERMISOS PSICÓLOGOS ====================
      // Dashboard
      { name: 'view_psychologist_dashboard', guard_name: 'api', description: 'Ver dashboard de psicólogo', created_at: now, updated_at: now },
      
      // Pacientes
      { name: 'view_own_patients', guard_name: 'api', description: 'Ver mis pacientes asignados', created_at: now, updated_at: now },
      { name: 'edit_own_patients', guard_name: 'api', description: 'Editar mis pacientes', created_at: now, updated_at: now },
      
      // Sesiones
      { name: 'view_sessions', guard_name: 'api', description: 'Ver sesiones', created_at: now, updated_at: now },
      { name: 'create_sessions', guard_name: 'api', description: 'Crear sesiones', created_at: now, updated_at: now },
      { name: 'edit_sessions', guard_name: 'api', description: 'Editar sesiones', created_at: now, updated_at: now },
      { name: 'delete_sessions', guard_name: 'api', description: 'Eliminar sesiones', created_at: now, updated_at: now },
      
      // Cursos
      { name: 'view_courses', guard_name: 'api', description: 'Ver cursos disponibles', created_at: now, updated_at: now },
      { name: 'assign_courses', guard_name: 'api', description: 'Asignar cursos a pacientes', created_at: now, updated_at: now },
      
      // Tests
      { name: 'view_tests', guard_name: 'api', description: 'Ver tests disponibles', created_at: now, updated_at: now },
      { name: 'assign_tests', guard_name: 'api', description: 'Asignar tests a pacientes', created_at: now, updated_at: now },
      { name: 'view_test_results', guard_name: 'api', description: 'Ver resultados de tests', created_at: now, updated_at: now },
      
      // Notas
      { name: 'view_patient_records', guard_name: 'api', description: 'Ver expedientes de pacientes', created_at: now, updated_at: now },
      { name: 'create_notes', guard_name: 'api', description: 'Crear notas de sesión', created_at: now, updated_at: now },
      { name: 'edit_notes', guard_name: 'api', description: 'Editar notas', created_at: now, updated_at: now },
      
      // Reportes
      { name: 'view_patient_reports', guard_name: 'api', description: 'Ver reportes de pacientes', created_at: now, updated_at: now },
      { name: 'generate_reports', guard_name: 'api', description: 'Generar reportes', created_at: now, updated_at: now },
      
      // ==================== PERMISOS PACIENTES ====================
      // Dashboard
      { name: 'view_patient_dashboard', guard_name: 'api', description: 'Ver dashboard de paciente', created_at: now, updated_at: now },
      
      // Perfil
      { name: 'view_own_profile', guard_name: 'api', description: 'Ver mi perfil', created_at: now, updated_at: now },
      { name: 'edit_own_profile', guard_name: 'api', description: 'Editar mi perfil', created_at: now, updated_at: now },
      
      // Sesiones
      { name: 'view_own_sessions', guard_name: 'api', description: 'Ver mis sesiones', created_at: now, updated_at: now },
      { name: 'schedule_sessions', guard_name: 'api', description: 'Agendar sesiones', created_at: now, updated_at: now },
      
      // Cursos
      { name: 'view_assigned_courses', guard_name: 'api', description: 'Ver cursos asignados', created_at: now, updated_at: now },
      { name: 'complete_courses', guard_name: 'api', description: 'Completar cursos', created_at: now, updated_at: now },
      
      // Tests
      { name: 'view_assigned_tests', guard_name: 'api', description: 'Ver tests asignados', created_at: now, updated_at: now },
      { name: 'take_tests', guard_name: 'api', description: 'Realizar tests', created_at: now, updated_at: now },
      { name: 'view_own_test_results', guard_name: 'api', description: 'Ver mis resultados de tests', created_at: now, updated_at: now },
      
      // Progreso
      { name: 'view_own_progress', guard_name: 'api', description: 'Ver mi progreso', created_at: now, updated_at: now },
      
      // Mensajes
      { name: 'send_messages', guard_name: 'api', description: 'Enviar mensajes a psicólogo', created_at: now, updated_at: now },
      { name: 'view_messages', guard_name: 'api', description: 'Ver mensajes', created_at: now, updated_at: now },
    ];

    await queryInterface.bulkInsert('permissions', permissions);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('permissions', null, {});
  }
};
