import crypto from 'crypto';

import { formatDateForSQL } from '../../Helpers/date.helper.js';

export class RefreshTokenService {
  constructor({ RefreshToken }) {
    this.RefreshToken = RefreshToken;
  }

  hash(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async create({ userId, token, expiresAt }) {
    return this.RefreshToken.create({
      user_id: userId,
      token_hash: this.hash(token),
      expires_at: formatDateForSQL(expiresAt),
      revoked: false,
      created_at: formatDateForSQL(new Date()),
    });
  }

  async findValid(token) {
    const row = await this.RefreshToken.findOne({
      where: { token_hash: this.hash(token), revoked: false },
    });

    if (!row) return null;
    if (new Date(row.expires_at).getTime() <= Date.now()) return null;

    return row;
  }

  async revoke(token) {
    return this.RefreshToken.update(
      { revoked: true },
      { where: { token_hash: this.hash(token) } }
    );
  }
}
