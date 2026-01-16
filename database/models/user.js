export default (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      Id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      RoleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      FirstName: DataTypes.STRING,
      MiddleName: DataTypes.STRING,
      LastName1: DataTypes.STRING,
      LastName2: DataTypes.STRING,

      Username: DataTypes.STRING,

      Email: DataTypes.STRING,

      PasswordHash: DataTypes.BLOB,

      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },

      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },

      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'Users',
      timestamps: false,
    }
  );

  User.associate = function (models) {
    User.belongsTo(models.Role, {
      foreignKey: 'RoleId',
      as: 'role',
    });

  };

  return User;
};
