import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';

export interface AuthUser {
  id: string;
  role: 'USER' | 'ADMIN';
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

/** Requires a valid "Authorization: Bearer <token>" header. */
export function authenticate(jwtSecret: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return next(new UnauthorizedError('Authentication required'));
    }
    try {
      const payload = jwt.verify(header.slice(7), jwtSecret) as { sub: string; role: 'USER' | 'ADMIN' };
      req.user = { id: payload.sub, role: payload.role };
      next();
    } catch {
      next(new UnauthorizedError('Invalid or expired token'));
    }
  };
}

/** Use after authenticate(). Blocks non-admin users. */
export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'ADMIN') {
    return next(new ForbiddenError('Admin access required'));
  }
  next();
}