import crypto from 'crypto';

export class TokenService {
  constructor({ jwtService, refreshTokenService }) {
    if (!jwtService) throw new Error('TokenService: jwtService requerido');
    if (!refreshTokenService) throw new Error('TokenService: refreshTokenService requerido');

    this.jwtService = jwtService;
    this.refreshTokenService = refreshTokenService;
  }

  issueAccessToken(user) {
    return this.jwtService.sign({
      sub: String(user.Id),
      roleId: user.RoleId,
      username: user.Username,
      email: user.Email,
    });
  }

  async issueTokens(user) {
    const accessToken = this.issueAccessToken(user);
    const refreshToken = crypto.randomUUID();

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await this.refreshTokenService.create({
      userId: user.Id,
      token: refreshToken,
      expiresAt,
    });

    return {
      tokenType: 'Bearer',
      accessToken,
      refreshToken,
      expiresIn: this.jwtService.expiresIn,
    };
  }

  async refreshAccessToken(refreshToken, user) {
    const valid = await this.refreshTokenService.findValid(refreshToken);
    if (!valid) {
      return { ok: false, status: 401, message: 'Refresh token inválido o expirado.' };
    }

    const accessToken = this.issueAccessToken(user);

    return {
      ok: true,
      status: 200,
      data: {
        tokenType: 'Bearer',
        accessToken,
        expiresIn: this.jwtService.expiresIn,
      },
    };
  }

  async revokeToken(refreshToken) {
    await this.refreshTokenService.revoke(refreshToken);
    return { ok: true, status: 200 };
  }

  verifyToken(token) {
    return this.jwtService.verify(token);
  }
}