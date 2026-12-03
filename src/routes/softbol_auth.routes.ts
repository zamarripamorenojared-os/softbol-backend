import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { SoftbolAuthController } from '../components/softbol/softbol_auth.controller';
import { authenticateJWT } from '../middlewares/softbol_rbac.middleware';

const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 5, // Máximo 5 intentos por minuto
  standardHeaders: true,
  legacyHeaders: true,
  handler: (req: Request, res: Response) => {
    res.setHeader('Retry-After', '60');
    res.status(429).json({
      type: 'https://tools.ietf.org/html/rfc7807',
      title: 'Too Many Requests',
      status: 429,
      detail: 'Demasiados intentos fallidos consecutivos. Intente de nuevo más tarde.'
    });
  }
});

export class SoftbolAuthRoutes {
  constructor(router: Router) {
    router.post('/auth/register', SoftbolAuthController.register);
    router.post('/auth/login', authLimiter, SoftbolAuthController.login);
    router.get('/auth/me', authenticateJWT, SoftbolAuthController.me);
    router.post('/auth/refresh-token', SoftbolAuthController.refreshToken);
    router.post('/auth/logout', authenticateJWT, SoftbolAuthController.logout);
  }
}

