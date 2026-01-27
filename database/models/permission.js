export default (sequelize, DataTypes) => {
  const Permission = sequelize.define(
    'Permission',
    {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(125),
        allowNull: false,
      },
      guard_name: {
        type: DataTypes.STRING(125),
        allowNull: false,
        defaultValue: 'api',
      },
      description: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      created_at: { type: DataTypes.DATE },
      updated_at: { type: DataTypes.DATE },
    },
    {
      tableName: 'permissions',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  Permission.associate = function (models) {
    Permission.belongsToMany(models.Role, {
      through: models.RoleHasPermission,
      foreignKey: 'permission_id',
      otherKey: 'role_id',
      as: 'roles',
      timestamps: false,
    });
  };

  return Permission;
};
