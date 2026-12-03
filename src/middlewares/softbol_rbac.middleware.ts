import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { SoftbolRole, UserPayload } from '../domain/roles';
import { CacheUtil } from '../utils/cache_util';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_softbol_jwt_token_key_2026_uas';
const revokedTokens = new Set<string>();

export const revokeToken = async (token: string): Promise<void> => {
  revokedTokens.add(token);
  await CacheUtil.set('jwt_blacklist', token, { revokedAt: new Date().toISOString() });
};

export interface AuthenticatedSoftbolRequest extends Request {
  user?: UserPayload;
}

export const authenticateJWT = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      type: 'https://tools.ietf.org/html/rfc7807',
      title: 'Unauthorized',
      status: 401,
      detail: 'Cabecera Authorization ausente o formato Bearer inválido'
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  if (!token || revokedTokens.has(token)) {
    res.status(401).json({
      type: 'https://tools.ietf.org/html/rfc7807',
      title: 'Unauthorized',
      status: 401,
      detail: 'Token JWT inválido o revocado'
    });
    return;
  }

  const cachedRevoked = await CacheUtil.get('jwt_blacklist', token);
  if (cachedRevoked) {
    revokedTokens.add(token);
    res.status(401).json({
      type: 'https://tools.ietf.org/html/rfc7807',
      title: 'Unauthorized',
      status: 401,
      detail: 'Token JWT revocado en lista negra'
    });
    return;
  }

  try {
    // Hardening JWT: restringir explícitamente algoritmo HS256 (bloquea alg="none" y downgrade)
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as UserPayload;
    (req as any).user = decoded;
    next();
  } catch (err) {
    res.status(401).json({
      type: 'https://tools.ietf.org/html/rfc7807',
      title: 'Unauthorized',
      status: 401,
      detail: 'Token JWT expirado, algoritmo no permitido o firma inválida'
    });
  }
};

export const requireRoles = (allowedRoles: SoftbolRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user as UserPayload | undefined;
    if (!user) {
      res.status(401).json({
        type: 'https://tools.ietf.org/html/rfc7807',
        title: 'Unauthorized',
        status: 401,
        detail: 'Usuario no autenticado'
      });
      return;
    }

    if (!allowedRoles.includes(user.rol)) {
      res.status(403).json({
        type: 'https://tools.ietf.org/html/rfc7807',
        title: 'Forbidden',
        status: 403,
        detail: `Acceso denegado: Se requiere uno de los siguientes roles [${allowedRoles.join(', ')}]`
      });
      return;
    }

    next();
  };
};

