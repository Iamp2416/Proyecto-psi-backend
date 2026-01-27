'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   const now = new Date();
    
    const permissions = [
      // ==================== PERMISOS ADMIN ====================
      // Dashboard
      { name: 'view_admin_dashboard', guard_name: 'api', description: 'Ver dashboard de administrador', created_at: now, updated_at: now },
      
      // Roles
      { name: 'assign_permissions', guard_name: 'api', description: 'Asignar permisos a usuarios', created_at: now, updated_at: now },
      
      // Psicólogos
      { name: 'view_psychologists', guard_name: 'api', description: 'Ver lista de psicólogos', created_at: now, updated_at: now },
      { name: 'delete_psychologists', guard_name: 'api', description: 'Eliminar psicólogos', created_at: now, updated_at: now },
      
      // Pacientes
      { name: 'view_patients', guard_name: 'api', description: 'Ver lista de pacientes', created_at: now, updated_at: now },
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
         
      // Sesiones
      
      // Cursos
      { name: 'view_courses', guard_name: 'api', description: 'Ver cursos disponibles', created_at: now, updated_at: now },
      
      // Tests
      { name: 'view_tests', guard_name: 'api', description: 'Ver tests disponibles', created_at: now, updated_at: now },
      { name: 'view_test_results', guard_name: 'api', description: 'Ver resultados de tests', created_at: now, updated_at: now },
      
      // Notas
      { name: 'view_patient_records', guard_name: 'api', description: 'Ver foro de psicólogos', created_at: now, updated_at: now },
      { name: 'create_notes', guard_name: 'api', description: 'Crear notas del foro', created_at: now, updated_at: now },
      { name: 'edit_notes', guard_name: 'api', description: 'Editar notas', created_at: now, updated_at: now },
      
      // Reportes
      { name: 'view_patient_reports', guard_name: 'api', description: 'Ver mis progresos', created_at: now, updated_at: now },
      
      // ==================== PERMISOS PACIENTES ====================
      // Dashboard
      { name: 'view_patient_dashboard', guard_name: 'api', description: 'Ver dashboard de paciente', created_at: now, updated_at: now },
      
      // Perfil
      { name: 'view_own_profile', guard_name: 'api', description: 'Ver mi perfil', created_at: now, updated_at: now },
      { name: 'edit_own_profile', guard_name: 'api', description: 'Editar mi perfil', created_at: now, updated_at: now },
      
      // Sesiones
      { name: 'view_own_sessions', guard_name: 'api', description: 'Ver mis sesiones', created_at: now, updated_at: now },
      { name: 'schedule_sessions', guard_name: 'api', description: 'Agendar sesiones', created_at: now, updated_at: now },
      
      // Tests
      { name: 'view_assigned_tests', guard_name: 'api', description: 'Ver tests asignados', created_at: now, updated_at: now },
      { name: 'take_tests', guard_name: 'api', description: 'Realizar tests', created_at: now, updated_at: now },
      { name: 'view_own_test_results', guard_name: 'api', description: 'Ver mis resultados de tests', created_at: now, updated_at: now },
      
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
