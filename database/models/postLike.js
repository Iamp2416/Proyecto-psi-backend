'use strict';

export default (sequelize, DataTypes) => {
  
  const PostLike = sequelize.define(
    'PostLike',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      
      post_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      response_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      reaction_type: {
        type: DataTypes.ENUM('like', 'helpful', 'insightful'),
        defaultValue: 'like',
        allowNull: false
      },
      
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    },
    {
      tableName: 'PostLikes',
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: false,
      validate: {
        eitherPostOrResponse() {
          if ((this.post_id && this.response_id) || (!this.post_id && !this.response_id)) {
            throw new Error('Debe tener post_id O response_id, no ambos ni ninguno');
          }
        }
      },
      hooks: {
        afterCreate: async (like) => {
          if (like.response_id) {
            const response = await sequelize.models.ForumResponse.findByPk(like.response_id);
            if (response) {
              response.likes_count += 1;
              await response.save({ fields: ['likes_count'] });
            }
          }
        },
        afterDestroy: async (like) => {
          if (like.response_id) {
            const response = await sequelize.models.ForumResponse.findByPk(like.response_id);
            if (response) {
              response.likes_count -= 1;
              await response.save({ fields: ['likes_count'] });
            }
          }
        }
      }
    }
  );

  // Asociaciones
  PostLike.associate = (models) => {
    PostLike.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });

    PostLike.belongsTo(models.ForumPost, {
      foreignKey: 'post_id',
      as: 'post'
    });

    PostLike.belongsTo(models.ForumResponse, {
      foreignKey: 'response_id',
      as: 'response'
    });
  };

  return PostLike;
};