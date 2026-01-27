'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await queryInterface.createTable('ForumPosts', {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },

        title: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },

        content: {
          type: Sequelize.TEXT,
          allowNull: false,
        },

        userId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'user_id',
          references: {
            model: 'Users',
            key: 'Id', 
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },

        specialtyId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'specialty_id',
          references: {
            model: 'Specialties',
            key: 'id', 
          },
          onUpdate: 'CASCADE',
          onDelete: 'NO ACTION',
        },

        postType: {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'consulta',
          field: 'post_type',
        },

        status: {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'published',
        },

        isUrgent: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_urgent',
          comment: 'Marcado por admin como urgente',
        },

        markedUrgentBy: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'marked_urgent_by',
          references: {
            model: 'Users',
            key: 'Id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },

        markedUrgentAt: {
          type: Sequelize.DATE,
          allowNull: true,
          field: 'marked_urgent_at',
        },

        patientAge: {
          type: Sequelize.INTEGER,
          allowNull: true,
          field: 'patient_age',
        },

        patientGender: {
          type: Sequelize.STRING(20),
          allowNull: true,
          field: 'patient_gender',
        },

        viewsCount: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: 'views_count',
        },

        responsesCount: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: 'responses_count',
        },

        bookmarksCount: {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: 'bookmarks_count',
        },

        tags: {
          type: Sequelize.TEXT,
          allowNull: true,
          defaultValue: '[]',
        },

        metadata: {
          type: Sequelize.TEXT,
          allowNull: true,
        },

        publishedAt: {
          type: Sequelize.DATE,
          allowNull: true,
          field: 'published_at',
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

      await queryInterface.addIndex('ForumPosts', ['user_id'], { name: 'IX_ForumPosts_user_id' });
      await queryInterface.addIndex('ForumPosts', ['specialty_id'], { name: 'IX_ForumPosts_specialty_id' });
      await queryInterface.addIndex('ForumPosts', ['is_urgent'], { name: 'IX_ForumPosts_is_urgent' });
      await queryInterface.addIndex('ForumPosts', ['status'], { name: 'IX_ForumPosts_status' });
      await queryInterface.addIndex('ForumPosts', ['created_at'], { name: 'IX_ForumPosts_created_at' });
      await queryInterface.addIndex('ForumPosts', ['deleted_at'], { name: 'IX_ForumPosts_deleted_at' });
    } catch (err) {
      console.error('\n=== MIGRATION FAILED (REAL ERROR) ===');
      console.error('message:', err?.message);
      console.error('sql:', err?.sql);
      console.error('parent.message:', err?.parent?.message);
      console.error('original.message:', err?.original?.message);
      throw err;
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ForumPosts');
  },
};
