import { Router, Request, Response } from 'express';
import prisma from '../index';
import { upload } from '../middleware/upload';
import path from 'path';
import fs from 'fs';

const router = Router();

interface CandidateRequestBody {
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  direccion?: string;
  educacion?: string;
  experiencia_laboral?: string;
}

interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validate email format
 */
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate candidate data
 */
const validateCandidateData = (data: Partial<CandidateRequestBody>): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!data.nombre || (typeof data.nombre === 'string' && data.nombre.trim() === '')) {
    errors.push({ field: 'nombre', message: 'El nombre es obligatorio' });
  }

  if (!data.apellidos || (typeof data.apellidos === 'string' && data.apellidos.trim() === '')) {
    errors.push({ field: 'apellidos', message: 'Los apellidos son obligatorios' });
  }

  if (!data.email || (typeof data.email === 'string' && data.email.trim() === '')) {
    errors.push({ field: 'email', message: 'El correo electrónico es obligatorio' });
  } else if (typeof data.email === 'string' && !isValidEmail(data.email)) {
    errors.push({ field: 'email', message: 'El formato del correo electrónico no es válido' });
  }

  if (!data.telefono || (typeof data.telefono === 'string' && data.telefono.trim() === '')) {
    errors.push({ field: 'telefono', message: 'El teléfono es obligatorio' });
  }

  return errors;
};

/**
 * @swagger
 * /api/candidates:
 *   get:
 *     summary: Obtener todos los candidatos
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por nombre, apellidos o email
 *       - in: query
 *         name: educacion
 *         schema:
 *           type: string
 *         description: Filtrar por educación
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Número de página (empezando en 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 100
 *         description: Número de resultados por página (máximo 100)
 *     responses:
 *       200:
 *         description: Lista de candidatos obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CandidatesListResponse'
 *       401:
 *         description: No autorizado - Token de autenticación requerido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { search, educacion, page, limit } = req.query;
    
    // Build where clause for filtering
    const where: any = {};
    
    if (search && typeof search === 'string') {
      const searchTerm = search.trim();
      if (searchTerm) {
        where.OR = [
          { nombre: { contains: searchTerm, mode: 'insensitive' } },
          { apellidos: { contains: searchTerm, mode: 'insensitive' } },
          { email: { contains: searchTerm, mode: 'insensitive' } }
        ];
      }
    }
    
    if (educacion && typeof educacion === 'string') {
      const educacionTerm = educacion.trim();
      if (educacionTerm) {
        where.educacion = { contains: educacionTerm, mode: 'insensitive' };
      }
    }

    // Pagination
    const pageNum = page ? Math.max(1, parseInt(page as string)) : 1;
    const limitNum = limit ? Math.min(100, Math.max(1, parseInt(limit as string))) : 10;
    const skip = (pageNum - 1) * limitNum;

    // Get total count for pagination info
    const total = await prisma.candidate.count({ where });

    // Get paginated candidates
    const candidates = await prisma.candidate.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        nombre: true,
        apellidos: true,
        email: true,
        telefono: true,
        direccion: true,
        educacion: true,
        experienciaLaboral: true,
        cvPath: true,
        createdAt: true,
        updatedAt: true
      },
      skip,
      take: limitNum
    });

    const totalPages = Math.ceil(total / limitNum);

    return res.status(200).json({
      candidates,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPreviousPage: pageNum > 1
    });
  } catch (error: any) {
    console.error('Error fetching candidates:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un problema al obtener los candidatos. Inténtalo de nuevo más tarde.'
    });
  }
});

/**
 * @swagger
 * /api/candidates:
 *   post:
 *     summary: Crear un nuevo candidato
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/CandidateInput'
 *     responses:
 *       201:
 *         description: Candidato creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado - Token de autenticación requerido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', upload.single('cv'), async (req: Request, res: Response) => {
  try {
    // Log incoming request for debugging
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    
    const body: CandidateRequestBody = req.body;
    const file = req.file;

    // Validate required fields
    const validationErrors = validateCandidateData(body);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Hay errores en los datos proporcionados',
        errors: validationErrors
      });
    }

    // Check for duplicate email
    const existingEmail = await prisma.candidate.findUnique({
      where: { email: body.email }
    });
    if (existingEmail) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Ya existe un candidato con este correo electrónico',
        errors: [{ field: 'email', message: 'Este correo electrónico ya está registrado' }]
      });
    }

    // Check for duplicate phone
    const existingPhone = await prisma.candidate.findUnique({
      where: { telefono: body.telefono }
    });
    if (existingPhone) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Ya existe un candidato con este teléfono',
        errors: [{ field: 'telefono', message: 'Este teléfono ya está registrado' }]
      });
    }

    // Create candidate
    const candidate = await prisma.candidate.create({
      data: {
        nombre: typeof body.nombre === 'string' ? body.nombre.trim() : body.nombre || '',
        apellidos: typeof body.apellidos === 'string' ? body.apellidos.trim() : body.apellidos || '',
        email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : body.email || '',
        telefono: typeof body.telefono === 'string' ? body.telefono.trim() : body.telefono || '',
        direccion: (typeof body.direccion === 'string' && body.direccion.trim()) || null,
        educacion: (typeof body.educacion === 'string' && body.educacion.trim()) || null,
        experienciaLaboral: (typeof body.experiencia_laboral === 'string' && body.experiencia_laboral.trim()) || null,
        cvPath: file ? file.path : null
      }
    });

    // Log successful creation (without sensitive data)
    console.log(`Candidate created: ID=${candidate.id}, Email=${candidate.email}, CV=${file ? 'Yes' : 'No'}`);

    return res.status(201).json({
      message: 'El candidato ha sido añadido correctamente.',
      candidate: {
        id: candidate.id,
        nombre: candidate.nombre,
        apellidos: candidate.apellidos,
        email: candidate.email
      }
    });
  } catch (error: any) {
    // Log error with stack trace for internal diagnosis
    console.error('Error creating candidate:', error);
    console.error('Error message:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Request body received:', req.body);

    // If file was uploaded but candidate creation failed, clean up the file
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting uploaded file:', unlinkError);
      }
    }

    // Return user-friendly error message
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un problema al guardar el candidato. Inténtalo de nuevo más tarde.'
    });
  }
});

/**
 * @swagger
 * /api/candidates/{id}/cv:
 *   get:
 *     summary: Descargar CV de un candidato
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del candidato
 *     responses:
 *       200:
 *         description: Archivo CV descargado exitosamente
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Candidato no encontrado o sin CV
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id/cv', async (req: Request, res: Response) => {
  try {
    const candidateId = parseInt(req.params.id);
    
    if (isNaN(candidateId)) {
      return res.status(400).json({
        error: 'Invalid ID',
        message: 'ID de candidato inválido'
      });
    }

    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId }
    });

    if (!candidate) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Candidato no encontrado'
      });
    }

    if (!candidate.cvPath) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'No se encontró CV para este candidato'
      });
    }

    // Check if file exists
    if (!fs.existsSync(candidate.cvPath)) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'El archivo CV no está disponible'
      });
    }

    // Set appropriate headers for secure download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="CV-${candidate.nombre}-${candidate.apellidos}.pdf"`);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    // Send file
    res.sendFile(path.resolve(candidate.cvPath));
  } catch (error: any) {
    console.error('Error downloading CV:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un problema al descargar el CV. Inténtalo de nuevo más tarde.'
    });
  }
});

/**
 * @swagger
 * /api/candidates/{id}:
 *   get:
 *     summary: Obtener un candidato por ID
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del candidato
 *     responses:
 *       200:
 *         description: Candidato obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 candidate:
 *                   $ref: '#/components/schemas/Candidate'
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Candidato no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const candidateId = parseInt(req.params.id);
    
    if (isNaN(candidateId)) {
      return res.status(400).json({
        error: 'Invalid ID',
        message: 'ID de candidato inválido'
      });
    }

    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
      select: {
        id: true,
        nombre: true,
        apellidos: true,
        email: true,
        telefono: true,
        direccion: true,
        educacion: true,
        experienciaLaboral: true,
        cvPath: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!candidate) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Candidato no encontrado'
      });
    }

    return res.status(200).json({ candidate });
  } catch (error: any) {
    console.error('Error fetching candidate:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un problema al obtener el candidato. Inténtalo de nuevo más tarde.'
    });
  }
});

/**
 * @swagger
 * /api/candidates/{id}:
 *   put:
 *     summary: Actualizar un candidato existente
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del candidato a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/CandidateInput'
 *     responses:
 *       200:
 *         description: Candidato actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Candidato no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', upload.single('cv'), async (req: Request, res: Response) => {
  try {
    const candidateId = parseInt(req.params.id);
    
    if (isNaN(candidateId)) {
      return res.status(400).json({
        error: 'Invalid ID',
        message: 'ID de candidato inválido'
      });
    }

    // Check if candidate exists
    const existingCandidate = await prisma.candidate.findUnique({
      where: { id: candidateId }
    });

    if (!existingCandidate) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Candidato no encontrado'
      });
    }

    const body: CandidateRequestBody = req.body;
    const file = req.file;

    // Validate required fields
    const validationErrors = validateCandidateData(body);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Hay errores en los datos proporcionados',
        errors: validationErrors
      });
    }

    // Check for duplicate email (excluding current candidate)
    if (body.email && body.email.trim().toLowerCase() !== existingCandidate.email.toLowerCase()) {
      const existingEmail = await prisma.candidate.findUnique({
        where: { email: body.email.trim().toLowerCase() }
      });
      if (existingEmail) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Ya existe un candidato con este correo electrónico',
          errors: [{ field: 'email', message: 'Este correo electrónico ya está registrado' }]
        });
      }
    }

    // Check for duplicate phone (excluding current candidate)
    if (body.telefono && body.telefono.trim() !== existingCandidate.telefono) {
      const existingPhone = await prisma.candidate.findUnique({
        where: { telefono: body.telefono.trim() }
      });
      if (existingPhone) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Ya existe un candidato con este teléfono',
          errors: [{ field: 'telefono', message: 'Este teléfono ya está registrado' }]
        });
      }
    }

    // If new CV is uploaded, delete old one
    let cvPath = existingCandidate.cvPath;
    if (file) {
      // Delete old CV if it exists
      if (existingCandidate.cvPath && fs.existsSync(existingCandidate.cvPath)) {
        try {
          fs.unlinkSync(existingCandidate.cvPath);
        } catch (unlinkError) {
          console.error('Error deleting old CV:', unlinkError);
        }
      }
      cvPath = file.path;
    }

    // Update candidate
    const candidate = await prisma.candidate.update({
      where: { id: candidateId },
      data: {
        nombre: typeof body.nombre === 'string' ? body.nombre.trim() : body.nombre || '',
        apellidos: typeof body.apellidos === 'string' ? body.apellidos.trim() : body.apellidos || '',
        email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : body.email || '',
        telefono: typeof body.telefono === 'string' ? body.telefono.trim() : body.telefono || '',
        direccion: (typeof body.direccion === 'string' && body.direccion.trim()) || null,
        educacion: (typeof body.educacion === 'string' && body.educacion.trim()) || null,
        experienciaLaboral: (typeof body.experiencia_laboral === 'string' && body.experiencia_laboral.trim()) || null,
        cvPath: cvPath
      }
    });

    console.log(`Candidate updated: ID=${candidate.id}, Email=${candidate.email}, CV=${cvPath ? 'Yes' : 'No'}`);

    return res.status(200).json({
      message: 'El candidato ha sido actualizado correctamente.',
      candidate: {
        id: candidate.id,
        nombre: candidate.nombre,
        apellidos: candidate.apellidos,
        email: candidate.email
      }
    });
  } catch (error: any) {
    console.error('Error updating candidate:', error);
    console.error('Error message:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Request body received:', req.body);

    // If file was uploaded but update failed, clean up the file
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting uploaded file:', unlinkError);
      }
    }

    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un problema al actualizar el candidato. Inténtalo de nuevo más tarde.'
    });
  }
});

/**
 * @swagger
 * /api/candidates/{id}:
 *   delete:
 *     summary: Eliminar un candidato
 *     tags: [Candidates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del candidato a eliminar
 *     responses:
 *       200:
 *         description: Candidato eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: El candidato ha sido eliminado correctamente.
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Candidato no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const candidateId = parseInt(req.params.id);
    
    if (isNaN(candidateId)) {
      return res.status(400).json({
        error: 'Invalid ID',
        message: 'ID de candidato inválido'
      });
    }

    // Check if candidate exists
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId }
    });

    if (!candidate) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Candidato no encontrado'
      });
    }

    // Delete CV file if it exists
    if (candidate.cvPath && fs.existsSync(candidate.cvPath)) {
      try {
        fs.unlinkSync(candidate.cvPath);
        console.log(`CV file deleted: ${candidate.cvPath}`);
      } catch (unlinkError) {
        console.error('Error deleting CV file:', unlinkError);
        // Continue with candidate deletion even if file deletion fails
      }
    }

    // Delete candidate from database
    await prisma.candidate.delete({
      where: { id: candidateId }
    });

    console.log(`Candidate deleted: ID=${candidateId}, Email=${candidate.email}`);

    return res.status(200).json({
      message: 'El candidato ha sido eliminado correctamente.'
    });
  } catch (error: any) {
    console.error('Error deleting candidate:', error);
    console.error('Error message:', error.message);
    console.error('Stack trace:', error.stack);

    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Ha ocurrido un problema al eliminar el candidato. Inténtalo de nuevo más tarde.'
    });
  }
});

export default router;

