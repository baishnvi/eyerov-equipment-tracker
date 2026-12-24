import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getMe, login, register } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { allowOnlyFields, validate } from '../middleware/validate.js';
import { loginValidators, registerValidators } from '../validators/auth.validators.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in a few minutes.',
  },
});

router.post(
  '/register',
  authLimiter,
  allowOnlyFields(['name', 'email', 'password']),
  registerValidators,
  validate,
  register,
);
router.post(
  '/login',
  authLimiter,
  allowOnlyFields(['email', 'password']),
  loginValidators,
  validate,
  login,
);
router.get('/me', requireAuth, getMe);

export default router;
