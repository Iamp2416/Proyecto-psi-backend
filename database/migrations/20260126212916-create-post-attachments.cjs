'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await queryInterface.createTable('PostAttachments', {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },

        postId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'post_id',
          references: { model: 'ForumPosts', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION', // ✅ MSSQL: evita multiple cascade paths
        },

        responseId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'response_id',
          references: { model: 'ForumResponses', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION', // ✅ MSSQL: evita multiple cascade paths
        },

        uploadedBy: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'uploaded_by',
          references: {
            model: 'Users',
            key: 'Id', // <-- cambia a 'id' si tu PK es minúscula
          },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION',
        },

        fileName: {
          type: Sequelize.STRING(255),
          allowNull: false,
          field: 'file_name',
        },

        filePath: {
          type: Sequelize.STRING(500),
          allowNull: false,
          field: 'file_path',
        },

        fileType: {
          type: Sequelize.STRING(100),
          allowNull: true,
          field: 'file_type',
          comment: 'MIME type: image/jpeg, application/pdf, etc.',
        },

        attachmentType: {
          type: Sequelize.STRING(20),
          allowNull: false,
          field: 'attachment_type',
        },

        fileSize: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'file_size',
          comment: 'Tamaño en bytes',
        },

        imageWidth: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'image_width',
        },

        imageHeight: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'image_height',
        },

        thumbnailPath: {
          type: Sequelize.STRING(500),
          allowNull: true,
          field: 'thumbnail_path',
        },

        displayOrder: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: 'display_order',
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

      // CHECK: debe pertenecer a post o response (al menos uno no null)
      await queryInterface.sequelize.query(`
        ALTER TABLE [PostAttachments] ADD CONSTRAINT [CK_PostAttachments_PostOrResponse]
        CHECK (
          [post_id] IS NOT NULL OR [response_id] IS NOT NULL
        );
      `);

      await queryInterface.addIndex('PostAttachments', ['post_id'], { name: 'IX_PostAttachments_post_id' });
      await queryInterface.addIndex('PostAttachments', ['response_id'], { name: 'IX_PostAttachments_response_id' });
      await queryInterface.addIndex('PostAttachments', ['uploaded_by'], { name: 'IX_PostAttachments_uploaded_by' });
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
      await queryInterface.sequelize.query(`
        IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_PostAttachments_PostOrResponse')
        ALTER TABLE [PostAttachments] DROP CONSTRAINT [CK_PostAttachments_PostOrResponse];
      `);

      await queryInterface.dropTable('PostAttachments');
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
