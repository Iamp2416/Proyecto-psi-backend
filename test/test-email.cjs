import MailService from './src/Services/mailService.js';

const mail = new MailService();
mail.sendMail({
  to: 'TU_CORREO@dominio.com',
  subject: 'Test MindCare',
  html: '<b>Si llegó, todo bien</b>',
}).then(console.log).catch(console.error);
