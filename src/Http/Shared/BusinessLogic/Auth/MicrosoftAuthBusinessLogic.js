export default class MicrosoftAuthBusinessLogic {
    constructor({ microsoftAuthService, authBusinessLogic }) {
        this.microsoftAuthService = microsoftAuthService;
        this.authBusinessLogic = authBusinessLogic;
    }

    getAuthorizationUrl() {
        return this.microsoftAuthService.getAuthUrl();
    }

    async handleCallback(code) {
        try {
            const { user } = await this.microsoftAuthService.handleCallback(code);

            const tokens = await this.authBusinessLogic.issueTokens(user);

            return {
                user: {
                    Id: user.Id,
                    Username: user.Username,
                    Email: user.Email,
                },
                tokens,
            };
        } catch (error) {
            console.error('Error en login de Microsoft:', error);
            throw error;
        }
    }
}