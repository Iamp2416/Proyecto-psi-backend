import MicrosoftAuthBusinessLogic from '../../BusinessLogic/Auth/MicrosoftAuthBusinessLogic.js';

import MicrosoftAuthService from '../../../Services/MicrosoftAuthService.js';
import { TokenService } from '../../../Services/TokenService.js';
import { JwtService } from '../../../Services/JwtService.js';
import { RefreshTokenService } from '../../../Services/RefreshTokenService.js';

export class MicrosoftAuthController {
    constructor({ db }) {
        const jwtService = new JwtService({
            secret: process.env.JWT_SECRET,
            expiresIn: process.env.JWT_EXPIRES_IN,
        });

        const refreshTokenService = new RefreshTokenService({ 
            RefreshToken: db.RefreshToken 
        });

        const tokenService = new TokenService({
            jwtService,
            refreshTokenService
        });

        const microsoftAuthService = new MicrosoftAuthService({
            User: db.User,
            AzureProfile: db.AzureProfile
        });

        this.microsoftAuthBusinessLogic = new MicrosoftAuthBusinessLogic({
            microsoftAuthService,
            tokenService
        });
    }

    async redirectToMicrosoft(req, res) {
        try {
            const authUrl = await this.microsoftAuthBusinessLogic.getAuthorizationUrl();
            res.redirect(authUrl);
        } catch (error) {
            console.error('Error al redirigir a Microsoft:', error);
            res.status(500).json({ message: 'Error al iniciar sesión con Microsoft' });
        }
    }

    async handleCallback(req, res) {
        try {
            const { code } = req.query;

            if (!code) {
                return res.redirect(`${process.env.FRONTEND_URL}/login?error=no_code`);
            }

            const result = await this.microsoftAuthBusinessLogic.handleCallback(code);

            const params = new URLSearchParams({
                accessToken: result.tokens.accessToken,
                refreshToken: result.tokens.refreshToken,
                tokenType: result.tokens.tokenType,
                expiresIn: result.tokens.expiresIn,
            });

            res.redirect(`${process.env.FRONTEND_URL}/auth/callback?${params.toString()}`);
        } catch (error) {
            console.error('Error en callback de Microsoft:', error);
            res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
        }
    }
}