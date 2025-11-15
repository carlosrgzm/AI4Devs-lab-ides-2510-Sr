import { Request, Response, NextFunction } from 'express';

/**
 * Basic authentication middleware
 * TODO: Replace with proper JWT/session-based authentication
 * For now, this is a placeholder that checks for an Authorization header
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  // In a real implementation, this would validate JWT tokens or sessions
  // For now, we'll accept requests with an Authorization header
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Se requiere autenticación para acceder a este recurso.'
    });
  }

  // Basic validation - in production, validate the token properly
  // For now, just check that the header exists
  next();
};

