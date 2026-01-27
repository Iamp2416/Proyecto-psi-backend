'use strict';

export default (sequelize, DataTypes) => {
  
  const ForumPost = sequelize.define(
    'ForumPost',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      
      title: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      
      content: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      
      specialty_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      
      status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true, // 1 = activo, 0 = desactivado
        allowNull: false
      },
      
      is_urgent: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      
      marked_urgent_by: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      marked_urgent_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      
      views_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      
      responses_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      
      bookmarks_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      
      tags: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
          const rawValue = this.getDataValue('tags');
          if (!rawValue) return [];
          try {
            return JSON.parse(rawValue);
          } catch {
            return [];
          }
        },
        set(value) {
          if (!value || (Array.isArray(value) && value.length === 0)) {
            this.setDataValue('tags', null);
          } else {
            this.setDataValue('tags', JSON.stringify(value));
          }
        }
      },
      
      metadata: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
          const rawValue = this.getDataValue('metadata');
          if (!rawValue) return null;
          try {
            return JSON.parse(rawValue);
          } catch {
            return null;
          }
        },
        set(value) {
          this.setDataValue('metadata', value ? JSON.stringify(value) : null);
        }
      },
      
      published_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      
      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    },
    {
      tableName: 'ForumPosts',
      timestamps: true,
      underscored: true,
      paranoid: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      hooks: {
        beforeCreate: (post) => {
          if (post.status && !post.published_at) {
            post.published_at = new Date();
          }
        },
        beforeUpdate: (post) => {
          if (post.changed('status') && post.status && !post.published_at) {
            post.published_at = new Date();
          }
        }
      }
    }
  );

  // Asociaciones
  ForumPost.associate = (models) => {
    ForumPost.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'author'
    });

    ForumPost.belongsTo(models.Specialty, {
      foreignKey: 'specialty_id',
      as: 'specialty'
    });

    ForumPost.belongsTo(models.User, {
      foreignKey: 'marked_urgent_by',
      as: 'urgentMarker'
    });

    ForumPost.hasMany(models.ForumResponse, {
      foreignKey: 'post_id',
      as: 'responses'
    });

    ForumPost.hasMany(models.UserBookmark, {
      foreignKey: 'post_id',
      as: 'bookmarks'
    });

    ForumPost.hasMany(models.PostLike, {
      foreignKey: 'post_id',
      as: 'likes'
    });

    ForumPost.hasMany(models.PostAttachment, {
      foreignKey: 'post_id',
      as: 'attachments'
    });
  };

  ForumPost.prototype.incrementViews = async function() {
    this.views_count += 1;
    await this.save({ fields: ['views_count'] });
  };

  ForumPost.prototype.markAsUrgent = async function(adminId) {
    this.is_urgent = true;
    this.marked_urgent_by = adminId;
    this.marked_urgent_at = new Date();
    await this.save();
  };

  ForumPost.prototype.unmarkAsUrgent = async function() {
    this.is_urgent = false;
    this.marked_urgent_by = null;
    this.marked_urgent_at = null;
    await this.save();
  };

  return ForumPost;
};