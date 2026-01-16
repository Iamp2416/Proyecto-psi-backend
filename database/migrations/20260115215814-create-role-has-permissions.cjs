'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('role_has_permissions', {
      role_id: {
        type: Sequelize.INTEGER,  // ⚠️ Cambiado de BIGINT a INTEGER
        allowNull: false,
        references: {
          model: {
            tableName: 'Roles',
            schema: 'dbo'
          },
          key: 'Id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      },
      permission_id: {
        type: Sequelize.BIGINT,  // ✅ Este sigue siendo BIGINT
        allowNull: false,
        references: {
          model: {
            tableName: 'permissions',
            schema: 'dbo'
          },
          key: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('GETDATE()')
      }
    });

    // Crear clave primaria compuesta
    await queryInterface.addConstraint('role_has_permissions', {
      fields: ['role_id', 'permission_id'],
      type: 'primary key',
      name: 'role_has_permissions_pkey'
    });

    // Índices para mejorar rendimiento
    await queryInterface.addIndex('role_has_permissions', ['role_id'], {
      name: 'idx_role_has_permissions_role_id'
    });
    
    await queryInterface.addIndex('role_has_permissions', ['permission_id'], {
      name: 'idx_role_has_permissions_permission_id'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('role_has_permissions');
  }
};