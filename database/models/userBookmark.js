'use strict';

export default (sequelize, DataTypes) => {
  
  const UserBookmark = sequelize.define(
    'UserBookmark',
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
        allowNull: false
      },
      
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    },
    
    {
      tableName: 'UserBookmarks',
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      hooks: {
        afterCreate: async (bookmark) => {
          const post = await sequelize.models.ForumPost.findByPk(bookmark.post_id);
          if (post) {
            post.bookmarks_count += 1;
            await post.save({ fields: ['bookmarks_count'] });
          }
        },
        afterDestroy: async (bookmark) => {
          const post = await sequelize.models.ForumPost.findByPk(bookmark.post_id);
          if (post) {
            post.bookmarks_count -= 1;
            await post.save({ fields: ['bookmarks_count'] });
          }
        }
      }
    }
  );

  UserBookmark.associate = (models) => {
    UserBookmark.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });

    UserBookmark.belongsTo(models.ForumPost, {
      foreignKey: 'post_id',
      as: 'post'
    });
  };

  return UserBookmark;
};