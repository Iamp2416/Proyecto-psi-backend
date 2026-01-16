const { DataTypes, Model } = require("sequelize");
const sequelize = require("../../../database/db");
const User = require("./UserModel");

class Role extends Model {}

Role.init(
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    Name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    }
  },
  {
    sequelize,
    modelName: "Role",
    tableName: "Roles",
    timestamps: false
  }
);

Role.hasMany(User, {
  foreignKey: "RoleId",
  as: "users"
});

module.exports = Role;
