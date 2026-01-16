const { DataTypes, Model } = require("sequelize");
const sequelize = require("../../../database/db");
const Role = require("./RoleModel");

class User extends Model {
  get nombre() {
    return `${this.FirstName ?? ""} ${this.LastName1 ?? ""}`.trim();
  }

  get nombreCompleto() {
    return [
      this.FirstName,
      this.MiddleName,
      this.LastName1,
      this.LastName2
    ].filter(Boolean).join(" ");
  }

  get apellidosCompleto() {
    return [this.LastName1, this.LastName2].filter(Boolean).join(" ");
  }
}

User.init(
  {

    RoleId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    FirstName: {
      type: DataTypes.STRING(80),
      allowNull: false
    },

    MiddleName: {
      type: DataTypes.STRING(80),
      allowNull: true
    },

    LastName1: {
      type: DataTypes.STRING(80),
      allowNull: false
    },

    LastName2: {
      type: DataTypes.STRING(80),
      allowNull: true
    },

    Username: {
      type: DataTypes.STRING(80),
      allowNull: true
    },

    Email: {
      type: DataTypes.STRING(120),
      allowNull: false,
      unique: true
    },

    PasswordHash: {
      type: DataTypes.BLOB,
      allowNull: false
    },

    resetPassword: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },

    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
  },
  {
    sequelize,
    modelName: "User",
    tableName: "Users",
    timestamps: false,
    defaultScope: {
      attributes: { exclude: ["PasswordHash"] }
    }
  }
);

User.belongsTo(Role, {
  foreignKey: "RoleId",
  as: "role"
});

module.exports = User;
