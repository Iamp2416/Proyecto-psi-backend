import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  return res.status(200).json({ ok: true, message: 'psi_backend running' });
});

export default router;
