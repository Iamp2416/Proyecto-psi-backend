export class AuthBusinessLogic {
  constructor({ tokenService }) {
    if (!tokenService) throw new Error('AuthBusinessLogic: tokenService requerido');
    this.tokenService = tokenService;
  }

  issueAccessToken(user) {
    return this.tokenService.issueAccessToken(user);
  }

  async issueTokens(user) {
    return this.tokenService.issueTokens(user);
  }

  async refresh(refreshToken, user) {
    return this.tokenService.refreshAccessToken(refreshToken, user);
  }

  async logout(refreshToken) {
    return this.tokenService.revokeToken(refreshToken);
  }

  verifyToken(token) {
    return this.tokenService.verifyToken(token);
  }
}