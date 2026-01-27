export default (sequelize, DataTypes) => {
  const Role = sequelize.define(
    'Role',
    {
      Id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      Name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      guard_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      description: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
      },
      updated_at: {
        type: DataTypes.DATE,
      },
    },
    {
      tableName: 'Roles',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  Role.associate = function (models) {
    Role.hasMany(models.User, {
      foreignKey: 'RoleId',
      as: 'users',
    });

    Role.belongsToMany(models.Permission, {
      through: models.RoleHasPermission,
      foreignKey: 'role_id',
      otherKey: 'permission_id',
      as: 'permissions',
      timestamps: false,
    });
  };

  return Role;
};
