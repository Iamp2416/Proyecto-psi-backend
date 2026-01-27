'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Specialties', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      slug: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },
      icon: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: 'Nombre del ícono para la UI'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
      },
      displayOrder: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        field: 'display_order'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        field: 'created_at'
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        field: 'updated_at'
      }
    });

    // Índices
    await queryInterface.addIndex('Specialties', ['slug']);
    await queryInterface.addIndex('Specialties', ['is_active']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Specialties');
  }
};