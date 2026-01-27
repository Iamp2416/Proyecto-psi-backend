'use strict';

export default (sequelize, DataTypes) => {
  
  const PostAttachment = sequelize.define(
    'PostAttachment',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      
      post_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      response_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      uploaded_by: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      
      file_name: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      
      file_path: {
        type: DataTypes.STRING(500),
        allowNull: false
      },
      
      file_type: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      
      attachment_type: {
        type: DataTypes.ENUM('image', 'document', 'video', 'other'),
        allowNull: false
      },
      
      file_size: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      image_width: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      image_height: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      thumbnail_path: {
        type: DataTypes.STRING(500),
        allowNull: true
      },
      
      display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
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
      tableName: 'PostAttachments',
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      validate: {
        eitherPostOrResponse() {
          if ((this.post_id && this.response_id) || (!this.post_id && !this.response_id)) {
            throw new Error('Debe tener post_id O response_id, no ambos ni ninguno');
          }
        }
      }
    }
  );

  // Asociaciones
  PostAttachment.associate = (models) => {
    // Relación con Post
    PostAttachment.belongsTo(models.ForumPost, {
      foreignKey: 'post_id',
      as: 'post'
    });

    // Relación con Response
    PostAttachment.belongsTo(models.ForumResponse, {
      foreignKey: 'response_id',
      as: 'response'
    });

    // Usuario que subió el archivo
    PostAttachment.belongsTo(models.User, {
      foreignKey: 'uploaded_by',
      as: 'uploader'
    });
  };

  return PostAttachment;
};