'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await queryInterface.createTable('PostLikes', {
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
            key: 'Id', // <-- cambia a 'id' si tu PK es minúscula
          },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION', // ✅ evita multiple cascade paths
        },

        postId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'post_id',
          references: { model: 'ForumPosts', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE', // ✅ dejamos CASCADE aquí
        },

        responseId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'response_id',
          references: { model: 'ForumResponses', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION', // ✅ clave: NO ACTION para evitar rutas múltiples
        },

        reactionType: {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'like',
          field: 'reaction_type',
        },

        createdAt: {
          allowNull: false,
          type: Sequelize.DATE,
          field: 'created_at',
          defaultValue: Sequelize.literal('GETDATE()'),
        },
      });

      // Índices normales
      await queryInterface.addIndex('PostLikes', ['user_id'], { name: 'IX_PostLikes_user_id' });
      await queryInterface.addIndex('PostLikes', ['post_id'], { name: 'IX_PostLikes_post_id' });
      await queryInterface.addIndex('PostLikes', ['response_id'], { name: 'IX_PostLikes_response_id' });

      // CHECK: exactamente uno (post o response)
      await queryInterface.sequelize.query(`
        ALTER TABLE [PostLikes] ADD CONSTRAINT [CK_PostLikes_PostOrResponse]
        CHECK (
          ([post_id] IS NOT NULL AND [response_id] IS NULL)
          OR
          ([post_id] IS NULL AND [response_id] IS NOT NULL)
        );
      `);

      // Únicos filtrados (SQL Server) para evitar duplicados por usuario
      await queryInterface.sequelize.query(`
        CREATE UNIQUE INDEX [UX_PostLikes_user_post]
        ON [PostLikes]([user_id], [post_id])
        WHERE [post_id] IS NOT NULL;
      `);

      await queryInterface.sequelize.query(`
        CREATE UNIQUE INDEX [UX_PostLikes_user_response]
        ON [PostLikes]([user_id], [response_id])
        WHERE [response_id] IS NOT NULL;
      `);
    } catch (err) {
      console.error('\n=== MIGRATION FAILED (REAL ERROR) ===');
      console.error('name:', err?.name);
      console.error('message:', err?.message);
      console.error('sql:', err?.sql);
      console.error('parent.message:', err?.parent?.message);
      console.error('original.message:', err?.original?.message);

      if (err?.parent?.errors?.length) {
        console.error(
          'parent.errors:',
          err.parent.errors.map(e => ({
            number: e.number,
            message: e.message,
            code: e.code,
            lineNumber: e.lineNumber,
          }))
        );
      }
      throw err;
    }
  },

  async down(queryInterface) {
    try {
      await queryInterface.sequelize.query(`DROP INDEX IF EXISTS [UX_PostLikes_user_post] ON [PostLikes];`);
      await queryInterface.sequelize.query(`DROP INDEX IF EXISTS [UX_PostLikes_user_response] ON [PostLikes];`);

      await queryInterface.sequelize.query(`
        IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_PostLikes_PostOrResponse')
        ALTER TABLE [PostLikes] DROP CONSTRAINT [CK_PostLikes_PostOrResponse];
      `);

      await queryInterface.dropTable('PostLikes');
    } catch (err) {
      console.error('\n=== MIGRATION DOWN FAILED (REAL ERROR) ===');
      console.error('name:', err?.name);
      console.error('message:', err?.message);
      console.error('sql:', err?.sql);
      console.error('parent.message:', err?.parent?.message);
      console.error('original.message:', err?.original?.message);
      throw err;
    }
  },
};
