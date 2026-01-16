'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('azure_profiles', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },

      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: {
            tableName: 'Users',
            schema: 'dbo'
          },
          key: 'Id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      },

      azureId: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },

      azureTimeZone: {
        type: Sequelize.STRING,
        allowNull: true
      },

      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },

      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('azure_profiles');
  }
};
