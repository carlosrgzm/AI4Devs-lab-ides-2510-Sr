import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import candidatesRoutes from './routes/candidates';
import authRoutes from './routes/auth';
import { authenticate } from './middleware/auth';

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default prisma;

const port = 3010;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'ATS API Documentation',
}));

// Routes
app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

// Auth routes (no authentication required)
app.use('/api/auth', authRoutes);

// API routes with authentication
app.use('/api/candidates', authenticate, candidatesRoutes);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  
  // Handle multer errors
  if (err instanceof Error && err.message.includes('multer')) {
    if (err.message.includes('File too large')) {
      return res.status(400).json({
        error: 'File Too Large',
        message: 'El archivo excede el tamaño máximo permitido (5 MB)'
      });
    }
    return res.status(400).json({
      error: 'Upload Error',
      message: err.message || 'Error al subir el archivo'
    });
  }
  
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Ha ocurrido un error en el servidor'
  });
});

// Only start server if not in test environment
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
