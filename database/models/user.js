export default (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      Id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      RoleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      FirstName: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },

      MiddleName: {
        type: DataTypes.STRING(80),
        allowNull: true,
      },

      LastName1: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },

      LastName2: {
        type: DataTypes.STRING(80),
        allowNull: true,
      },

      Username: {
        type: DataTypes.STRING(80),
        allowNull: true,
      },

      Email: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
      },

      PasswordHash: {
        type: DataTypes.BLOB,
        allowNull: false,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      resetPassword: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      
    },
    {
      tableName: 'Users',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  // ==================== ASOCIACIONES ====================
  User.associate = function (models) {
    User.belongsTo(models.Role, {
      foreignKey: 'RoleId',
      as: 'role',
    });
  };

  // ==================== MÉTODOS DE INSTANCIA ====================
  User.prototype.nombreCompleto = function () {
    return [
      this.FirstName,
      this.MiddleName,
      this.LastName1,
      this.LastName2,
    ].filter(Boolean).join(' ');
  };

  return User;
};
