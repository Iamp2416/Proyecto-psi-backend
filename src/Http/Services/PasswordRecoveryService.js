import db from '../../database/models/index.js';
const { users, password_resets } = db;

export class PasswordRecoveryService {
  async findUserByEmail(Email) {
    return users.findOne({ where: { Email } });
  }

  async getLatestActiveReset(userId) {
    return password_resets.findOne({
      where: { user_id: userId, used_at: null },
      order: [['created_at', 'DESC']],
    });
  }

  async createReset({ userId, codeHash, expiresAt }) {
    return password_resets.create({
      user_id: userId,
      code_hash: codeHash,
      expires_at: expiresAt,
      used_at: null,
      attempts: 0,
      send_attempts: 1,
      last_sent_at: new Date(),
      created_at: new Date(),
    });
  }

  async updateReset(id, patch) {
    return password_resets.update(patch, { where: { id } });
  }

  async updateUserPassword(userId, passwordHash) {
    return users.update({ password: passwordHash }, { where: { id: userId } });
  }

  async markResetUsed(id) {
    return password_resets.update({ used_at: new Date() }, { where: { id } });
  }

   async setResetPasswordFlag(userId, value) {
     return users.update({ resetPassword: value }, { where: { id: userId } });
   }
 
}
