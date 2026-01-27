'use strict';

export default (sequelize, DataTypes) => {
  
  const ForumResponse = sequelize.define(
    'ForumResponse',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      
      post_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      
      parent_response_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      content: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      
      status: {
        type: DataTypes.ENUM('published', 'hidden', 'deleted'),
        defaultValue: 'published',
        allowNull: false
      },
      
      likes_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      
      is_accepted_answer: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      
      is_highlighted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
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
      tableName: 'ForumResponses',
      timestamps: true,
      underscored: true,
      paranoid: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      hooks: {
        afterCreate: async (response) => {
          const post = await sequelize.models.ForumPost.findByPk(response.post_id);
          if (post) {
            post.responses_count += 1;
            await post.save({ fields: ['responses_count'] });
          }
        },
        afterDestroy: async (response) => {
          const post = await sequelize.models.ForumPost.findByPk(response.post_id);
          if (post) {
            post.responses_count -= 1;
            await post.save({ fields: ['responses_count'] });
          }
        }
      }
    }
  );

  ForumResponse.associate = (models) => {
    ForumResponse.belongsTo(models.ForumPost, {
      foreignKey: 'post_id',
      as: 'post'
    });

    ForumResponse.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'author'
    });

    ForumResponse.belongsTo(models.ForumResponse, {
      foreignKey: 'parent_response_id',
      as: 'parentResponse'
    });

    ForumResponse.hasMany(models.ForumResponse, {
      foreignKey: 'parent_response_id',
      as: 'replies'
    });

    ForumResponse.hasMany(models.PostLike, {
      foreignKey: 'response_id',
      as: 'likes'
    });

    ForumResponse.hasMany(models.PostAttachment, {
      foreignKey: 'response_id',
      as: 'attachments'
    });
  };

  ForumResponse.prototype.markAsAccepted = async function() {
    await ForumResponse.update(
      { is_accepted_answer: false },
      { where: { post_id: this.post_id } }
    );

    this.is_accepted_answer = true;
    await this.save();
  };

  return ForumResponse;
};