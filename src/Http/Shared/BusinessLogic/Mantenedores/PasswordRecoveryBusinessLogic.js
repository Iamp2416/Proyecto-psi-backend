import crypto from 'node:crypto';
import bcrypt from 'bcrypt';

export class PasswordRecoveryBusinessLogic {
   constructor({ PasswordRecoveryService, mailService }) {
    this.passwordRecoveryService = PasswordRecoveryService;
    this.mailService = mailService;

    this.TTL_MIN = 10;
    this.MAX_SEND = 3;
    this.MAX_VERIFY = 5;
  }

  normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  isValidEmail(email) {
    return /^\S+@\S+\.\S+$/.test(email);
  }

  generateCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  hashCode(code) {
    const secret = process.env.APP_SECRET || 'mindcare_secret';
    return crypto.createHash('sha256').update(`${code}:${secret}`).digest('hex');
  }

  async requestCode(emailRaw) {
    const email = this.normalizeEmail(emailRaw);

    if (!this.isValidEmail(email)) {
      return { ok: false, status: 400, code: 'INVALID_EMAIL', message: 'Correo inválido' };
    }

    const user = await this.passwordRecoveryService.findUserByEmail(email);
    if (!user) {
      return { ok: false, status: 404, code: 'EMAIL_NOT_FOUND', message: 'No existe una cuenta con ese correo' };
    }

    const active = await this.passwordRecoveryService.getLatestActiveReset(user.id);

    if (active && (active.send_attempts ?? 0) >= this.MAX_SEND) {
      return {
        ok: false,
        status: 429,
        code: 'TOO_MANY_SENDS',
        message: 'Demasiados intentos. ¿Olvidaste tu correo?',
        showForgotEmail: true,
      };
    }

    const code = this.generateCode();
    const codeHash = this.hashCode(code);
    const expiresAt = new Date(Date.now() + this.TTL_MIN * 60 * 1000);

    if (active && new Date(active.expires_at).getTime() > Date.now()) {
      await this.passwordRecoveryService.updateReset(active.id, {
        code_hash: codeHash,
        expires_at: expiresAt,
        send_attempts: (active.send_attempts ?? 0) + 1,
        last_sent_at: new Date(),
      });
    } else {
      await this.passwordRecoveryService.createReset({
        userId: user.id,
        codeHash,
        expiresAt,
      });
    }

    await this.passwordRecoveryService.setResetPasswordFlag(user.id, true);

    await this.mailService.sendPasswordRecoveryCode(email, code, this.TTL_MIN);

    return { ok: true, status: 200, message: 'Código enviado', ttlMinutes: this.TTL_MIN };
  }

  async resetPassword({ email: emailRaw, code: codeRaw, password }) {
    const email = this.normalizeEmail(emailRaw);
    const code = String(codeRaw || '').trim();

    if (!this.isValidEmail(email)) {
      return { ok: false, status: 400, code: 'INVALID_EMAIL', message: 'Correo inválido' };
    }
    if (!/^\d{6}$/.test(code)) {
      return { ok: false, status: 400, code: 'INVALID_CODE', message: 'Código inválido' };
    }
    if (String(password || '').length < 8) {
      return { ok: false, status: 400, code: 'WEAK_PASSWORD', message: 'Mínimo 8 caracteres' };
    }

    const user = await this.passwordRecoveryService.findUserByEmail(email);
    if (!user) {
      return { ok: false, status: 404, code: 'EMAIL_NOT_FOUND', message: 'No existe una cuenta con ese correo' };
    }

    const reset = await this.passwordRecoveryService.getLatestActiveReset(user.id);
    if (!reset) {
      await this.passwordRecoveryService.setResetPasswordFlag(user.id, false);
      return { ok: false, status: 400, code: 'NO_REQUEST', message: 'Solicita un código primero' };
    }

    if (new Date(reset.expires_at).getTime() < Date.now()) {
      await this.passwordRecoveryService.setResetPasswordFlag(user.id, false);
      return { ok: false, status: 400, code: 'CODE_EXPIRED', message: 'El código expiró. Solicita uno nuevo.' };
    }

    if ((reset.attempts ?? 0) >= this.MAX_VERIFY) {
      return { ok: false, status: 429, code: 'TOO_MANY_TRIES', message: 'Demasiados intentos. Solicita un nuevo código.' };
    }

    const incomingHash = this.hashCode(code);
    if (incomingHash !== reset.code_hash) {
      await this.passwordRecoveryService.updateReset(reset.id, {
        attempts: (reset.attempts ?? 0) + 1,
      });
      return { ok: false, status: 400, code: 'CODE_INVALID', message: 'Código incorrecto' };
    }

    const newHash = await bcrypt.hash(password, 10);
    await this.passwordRecoveryService.updateUserPassword(user.id, newHash);
    await this.passwordRecoveryService.markResetUsed(reset.id);

    await this.passwordRecoveryService.setResetPasswordFlag(user.id, false);

    return { ok: true, status: 200, message: 'Contraseña actualizada' };
  }
}
