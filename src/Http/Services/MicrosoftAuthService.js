import { ConfidentialClientApplication } from '@azure/msal-node';

export default class MicrosoftAuthService {
    constructor({ User, AzureProfile }) {
        this.User = User;
        this.AzureProfile = AzureProfile;

        this.msalConfig = {
            auth: {
                clientId: process.env.MICROSOFT_CLIENT_ID,
                authority: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID}`,
                clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
            },
        };

        this.msalClient = new ConfidentialClientApplication(this.msalConfig);
        this.redirectUri = process.env.MICROSOFT_REDIRECT_URI;
    }

    getAuthUrl() {
        const authCodeUrlParameters = {
            scopes: ['user.read', 'openid', 'profile', 'email'],
            redirectUri: this.redirectUri,
        };

        return this.msalClient.getAuthCodeUrl(authCodeUrlParameters);
    }

    async handleCallback(code) {
        try {
            const tokenRequest = {
                code,
                scopes: ['user.read', 'openid', 'profile', 'email'],
                redirectUri: this.redirectUri,
            };

            const response = await this.msalClient.acquireTokenByCode(tokenRequest);

            const userInfo = await this.getMicrosoftUserInfo(response.accessToken);

            let azureProfile = await this.AzureProfile.findOne({
                where: { azureId: userInfo.id },
                include: [{
                    model: this.User,
                    as: 'user'
                }]
            });

            let user;

            if (azureProfile) {
                user = azureProfile.user;
            } else {
                user = await this.User.findOne({
                    where: { Email: userInfo.email }
                });

                if (user) {
                    azureProfile = await this.AzureProfile.create({
                        userId: user.Id,
                        azureId: userInfo.id,
                        azureTimeZone: userInfo.timeZone || null,
                    });
                } else {
                    user = await this.User.create({
                        Email: userInfo.email,
                        Username: userInfo.displayName || userInfo.email.split('@')[0],
                        FirstName: userInfo.givenName || '',
                        MiddleName: '',
                        LastName1: userInfo.surname || '',
                        LastName2: '',
                        RoleId: 3, 
                        PasswordHash: null, 
                        IsActive: true,
                    });

                    azureProfile = await this.AzureProfile.create({
                        userId: user.Id,
                        azureId: userInfo.id,
                        azureTimeZone: userInfo.timeZone || null,
                    });
                }
            }

            return { user, profile: azureProfile };
        } catch (error) {
            console.error('Error en callback de Microsoft:', error);
            throw error;
        }
    }

    async getMicrosoftUserInfo(accessToken) {
        const response = await fetch('https://graph.microsoft.com/v1.0/me', {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.ok) {
            throw new Error('Error al obtener información del usuario de Microsoft');
        }

        return response.json();
    }
}