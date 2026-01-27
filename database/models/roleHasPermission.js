export default (sequelize, DataTypes) => {
  const RoleHasPermission = sequelize.define(
    'RoleHasPermission',
    {
      role_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
      },
      permission_id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'role_has_permissions',
      timestamps: false,
    }
  );

  return RoleHasPermission;
};
