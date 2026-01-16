export default (sequelize, DataTypes) => {
    const RefreshToken = sequelize.define(
        'RefreshToken',
        {
            Id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },

            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },

            token_hash: {
                type: DataTypes.STRING(64),
                allowNull: false,
            },

            expires_at: {
                type: DataTypes.DATE,
                allowNull: false,
            },

            revoked: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },

            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },

        {
            tableName: 'refresh_tokens',
            timestamps: false,
        }
    );
    
    RefreshToken.associate = function (models) {
        RefreshToken.belongsTo(models.User, {
            foreignKey: 'user_id',
            as: 'user',
        });
    };

    return RefreshToken;
};