import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader, JWTPayload } from '../utils/jwt';

// Extend Express Request to include user info
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * JWT Authentication middleware
 * Verifies JWT token and attaches user info to request
 * 
 * TEMPORARY: Also accepts 'dummy-token' for backward compatibility during migration
 * TODO: Remove dummy-token support once frontend is migrated to JWT
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Se requiere autenticación para acceder a este recurso. Token no proporcionado.'
      });
    }

    // TEMPORARY: Support for dummy-token during migration
    if (token === 'dummy-token') {
      // Create a mock user payload for backward compatibility
      req.user = {
        userId: 1,
        email: 'dummy@example.com',
        role: 'reclutador'
      };
      return next();
    }

    // Verify JWT token
    const payload = verifyToken(token);
    
    // Attach user info to request
    req.user = payload;
    
    next();
  } catch (error: any) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: error.message || 'Token inválido o expirado.'
    });
  }
};

/**
 * Authorization middleware - Check if user has required role
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Usuario no autenticado.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No tienes permisos para acceder a este recurso.'
      });
    }

    next();
  };
};

