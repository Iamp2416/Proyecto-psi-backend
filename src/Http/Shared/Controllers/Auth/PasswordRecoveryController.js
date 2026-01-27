import { PasswordRecoveryBusinessLogic } from '../../BusinessLogic/Mantenedores/PasswordRecoveryBusinessLogic.js';

export class PasswordRecoveryController {
  constructor({ db, mailService }) {
     this.passwordRecoveryBL = new PasswordRecoveryBusinessLogic({ db, mailService });
  }

  request = async (req, res) => {
    const r = await this.passwordRecoveryBL.requestCode(req.body?.email);
    return res.status(r.status).json(r);
  };

  reset = async (req, res) => {
    const r = await this.passwordRecoveryBL.resetPassword({
      email: req.body?.email,
      code: req.body?.code,
      password: req.body?.password,
    });
    return res.status(r.status).json(r);
  };
}
