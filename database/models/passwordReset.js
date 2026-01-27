export default (sequelize, DataTypes) => {

  const PasswordReset = sequelize.define(
  'password_resets',
  {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },

    user_id: { type: DataTypes.BIGINT, allowNull: false },

    code_hash: { type: DataTypes.STRING(255), allowNull: false },

    expires_at: { type: DataTypes.DATE, allowNull: false },

    used_at: { type: DataTypes.DATE, allowNull: true },

    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },

    send_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },

    last_sent_at: { type: DataTypes.DATE, allowNull: true },

    created_at: { type: DataTypes.DATE, allowNull: false },
  }, {
    tableName: 'password_resets',
    timestamps: false,
    underscored: true,
  });

  PasswordReset.associate = (models) => {
    PasswordReset.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return PasswordReset;
};