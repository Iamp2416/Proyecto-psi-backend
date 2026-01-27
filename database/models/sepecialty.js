'use strict';

export default (sequelize, DataTypes) => {
  
  const Specialty = sequelize.define(
    'Specialty',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      
      name: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      
      slug: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },
      
      icon: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        allowNull: false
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
      tableName: 'Specialties',
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  );

  // Asociaciones
  Specialty.associate = (models) => {
    Specialty.hasMany(models.ForumPost, {
      foreignKey: 'specialty_id',
      as: 'posts'
    });
  };

  return Specialty;
};