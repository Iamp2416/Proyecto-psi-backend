'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await queryInterface.createTable('ForumResponses', {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },

        postId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'post_id',
          references: { model: 'ForumPosts', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE', // ✅ aquí sí
        },

        userId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'user_id',
          references: { model: 'Users', key: 'Id' }, // usa 'Id' si tu PK es Id
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION', // ✅ evita rutas múltiples
        },

        parentResponseId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'parent_response_id',
          references: { model: 'ForumResponses', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION', // ✅ clave: evita doble cascada
        },

        content: {
          type: Sequelize.TEXT,
          allowNull: false,
        },

        // MSSQL: mejor STRING (en vez de ENUM)
        status: {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'published',
        },

        likesCount: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: 'likes_count',
        },

        isAcceptedAnswer: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_accepted_answer',
          comment: 'Respuesta aceptada por el autor del post',
        },

        isHighlighted: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_highlighted',
          comment: 'Destacada por moderador',
        },

        deletedAt: {
          type: Sequelize.DATE,
          allowNull: true,
          field: 'deleted_at',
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

      await queryInterface.addIndex('ForumResponses', ['post_id'], { name: 'IX_ForumResponses_post_id' });
      await queryInterface.addIndex('ForumResponses', ['user_id'], { name: 'IX_ForumResponses_user_id' });
      await queryInterface.addIndex('ForumResponses', ['parent_response_id'], { name: 'IX_ForumResponses_parent_response_id' });
      await queryInterface.addIndex('ForumResponses', ['created_at'], { name: 'IX_ForumResponses_created_at' });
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
    await queryInterface.dropTable('ForumResponses');
  },
};
