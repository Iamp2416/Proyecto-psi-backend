export default (sequelize, DataTypes) => {
    const AzureProfile = sequelize.define(
        'AzureProfile',
        {
            id: {
                type: DataTypes.BIGINT,
                primaryKey: true,
                autoIncrement: true,
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                field: 'userId',
            },
            azureId: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
                field: 'azureId',
            },
            azureTimeZone: {
                type: DataTypes.STRING,
                allowNull: true,
                field: 'azureTimeZone',
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                field: 'createdAt',
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                field: 'updatedAt',
            },
        },
        {
            tableName: 'azure_profile',
            timestamps: true,
        }
    );

    AzureProfile.associate = function (models) {
        AzureProfile.belongsTo(models.User, {
            foreignKey: 'userId',
            as: 'user',
        });
    };

    return AzureProfile;
};