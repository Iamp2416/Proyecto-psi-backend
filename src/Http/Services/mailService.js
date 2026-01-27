import nodemailer from 'nodemailer';

export default class MailService {
  constructor() {
    this.transporter = this.#createTransporter();
  }

  #createTransporter() {
    const provider = (process.env.MAIL_PROVIDER).toLowerCase();

    const host = process.env.MAIL_HOST;
    const port = Number(process.env.MAIL_PORT);
    const secure = String(process.env.MAIL_SECURE) === 'true';

    const user = process.env.MAIL_USER;
    const pass = process.env.MAIL_PASS;

    if (!user || !pass) {
      throw new Error('MAIL_USER y MAIL_PASS son requeridos en el .env');
    }

    if (provider === 'gmail') {
      return nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
    }

    // Para otros proveedores (Outlook, etc.) puedes usar host/port igual.
    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
  }

  async sendMail({ to, subject, html }) {
    const from = process.env.MAIL_FROM || process.env.MAIL_USER;

    if (!to) throw new Error('Parametro "to" es requerido');
    if (!subject) throw new Error('Parametro "subject" es requerido');

    const info = await this.transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    return { ok: true, messageId: info.messageId };
  }

  async sendPasswordRecoveryCode(to, code, ttlMinutes) {
    return this.sendMail({
      to,
      subject: 'Recuperación de contraseña - MindCare',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px">
          <h2>Recuperación de contraseña</h2>
          <p>Tu código es:</p>
          <div style="font-size:28px;font-weight:800;letter-spacing:4px">${code}</div>
          <p style="color:#64748b">Expira en ${ttlMinutes} minutos.</p>
          <hr />
          <p style="font-size:12px;color:#94a3b8">
            Si no solicitaste este código, ignora este correo.
          </p>
        </div>
      `,
    });
  }
}
