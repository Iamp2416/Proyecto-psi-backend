'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await queryInterface.createTable('UserBookmarks', {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },

        userId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'user_id',
          references: {
            model: 'Users',
            key: 'Id', // <-- cambia a 'id' si tu PK realmente es 'id'
          },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION', // ✅ recomendado en MSSQL
        },

        postId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'post_id',
          references: {
            model: 'ForumPosts',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE', // ✅ si borras post, borras bookmarks
        },

        notes: {
          type: Sequelize.TEXT,
          allowNull: true,
          comment: 'Notas personales del usuario sobre por qué guardó esto',
        },

        // MSSQL no soporta ARRAY -> guardar como JSON string
        customTags: {
          type: Sequelize.TEXT,
          allowNull: true,
          defaultValue: '[]',
          field: 'custom_tags',
        },

        createdAt: {
          allowNull: false,
          type: Sequelize.DATE,
          field: 'created_at',
          defaultValue: Sequelize.literal('GETDATE()'),
        },

        updatedAt: {
          allowNull: false,
          type: Sequelize.DATE,
          field: 'updated_at',
          defaultValue: Sequelize.literal('GETDATE()'),
        },
      });

      // Índices (pon nombres cortos para MSSQL)
      await queryInterface.addIndex('UserBookmarks', ['user_id'], { name: 'IX_UserBookmarks_user_id' });
      await queryInterface.addIndex('UserBookmarks', ['post_id'], { name: 'IX_UserBookmarks_post_id' });
      await queryInterface.addIndex('UserBookmarks', ['created_at'], { name: 'IX_UserBookmarks_created_at' });

      // Unique: un usuario no guarda el mismo post dos veces
      await queryInterface.addConstraint('UserBookmarks', {
        fields: ['user_id', 'post_id'],
        type: 'unique',
        name: 'UQ_UserBookmarks_user_post',
      });
    } catch (err) {
      console.error('\n=== MIGRATION FAILED (REAL ERROR) ===');
      console.error('message:', err?.message);
      console.error('sql:', err?.sql);
      console.error('parent.message:', err?.parent?.message);
      console.error('original.message:', err?.original?.message);
      console.error('parent:', err?.parent);
      throw err;
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('UserBookmarks');
  },
};
