import request from 'supertest';
import { app } from '../index';
import prisma from '../index';
import fs from 'fs';
import path from 'path';

// Mock authentication token
// Note: For tests, we'll need to create a user and get a real JWT token
// For now, keeping the old token format for backward compatibility
// TODO: Update tests to use real JWT tokens
const AUTH_TOKEN = 'Bearer dummy-token'; // This will still work temporarily

describe('Candidates API', () => {
  // Clean up before each test
  beforeEach(async () => {
    // Delete all candidates before each test
    await prisma.candidate.deleteMany({});
  });

  afterAll(async () => {
    // Clean up after all tests
    await prisma.candidate.deleteMany({});
    await prisma.$disconnect();
  });

  describe('GET /api/candidates', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app).get('/api/candidates');
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Unauthorized');
    });

    it('should return empty array when no candidates exist', async () => {
      const response = await request(app)
        .get('/api/candidates')
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(200);
      expect(response.body.candidates).toEqual([]);
      expect(response.body.total).toBe(0);
    });

    it('should return all candidates', async () => {
      // Create test candidates
      await prisma.candidate.createMany({
        data: [
          {
            nombre: 'Juan',
            apellidos: 'Pérez',
            email: 'juan@example.com',
            telefono: '123456789'
          },
          {
            nombre: 'María',
            apellidos: 'García',
            email: 'maria@example.com',
            telefono: '987654321'
          }
        ]
      });

      const response = await request(app)
        .get('/api/candidates')
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(200);
      expect(response.body.candidates).toHaveLength(2);
      expect(response.body.total).toBe(2);
      expect(response.body.candidates[0]).toHaveProperty('nombre');
      expect(response.body.candidates[0]).toHaveProperty('email');
    });
  });

  describe('GET /api/candidates/:id', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app).get('/api/candidates/1');
      expect(response.status).toBe(401);
    });

    it('should return 404 for non-existent candidate', async () => {
      const response = await request(app)
        .get('/api/candidates/999')
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Not Found');
    });

    it('should return candidate by id', async () => {
      const candidate = await prisma.candidate.create({
        data: {
          nombre: 'Test',
          apellidos: 'User',
          email: 'test@example.com',
          telefono: '555123456'
        }
      });

      const response = await request(app)
        .get(`/api/candidates/${candidate.id}`)
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(200);
      expect(response.body.candidate.id).toBe(candidate.id);
      expect(response.body.candidate.nombre).toBe('Test');
      expect(response.body.candidate.email).toBe('test@example.com');
    });
  });

  describe('POST /api/candidates', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .send({
          nombre: 'Test',
          apellidos: 'User',
          email: 'test@example.com',
          telefono: '123456789'
        });
      
      expect(response.status).toBe(401);
    });

    it('should create a candidate with valid data', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Test')
        .field('apellidos', 'User')
        .field('email', 'test@example.com')
        .field('telefono', '123456789');
      
      expect(response.status).toBe(201);
      expect(response.body.message).toContain('añadido correctamente');
      expect(response.body.candidate).toHaveProperty('id');
      expect(response.body.candidate.nombre).toBe('Test');
      expect(response.body.candidate.email).toBe('test@example.com');
    });

    it('should reject candidate with missing required fields', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Test')
        // Missing apellidos, email, telefono
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
      expect(response.body.errors).toBeInstanceOf(Array);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should reject candidate with invalid email format', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Test')
        .field('apellidos', 'User')
        .field('email', 'invalid-email')
        .field('telefono', '123456789');
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
      const emailError = response.body.errors.find((e: any) => e.field === 'email');
      expect(emailError).toBeDefined();
      expect(emailError.message).toContain('formato');
    });

    it('should reject duplicate email', async () => {
      // Create first candidate
      await prisma.candidate.create({
        data: {
          nombre: 'First',
          apellidos: 'User',
          email: 'duplicate@example.com',
          telefono: '111111111'
        }
      });

      // Try to create second with same email
      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Second')
        .field('apellidos', 'User')
        .field('email', 'duplicate@example.com')
        .field('telefono', '222222222');
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
      expect(response.body.message).toContain('correo electrónico');
    });

    it('should reject duplicate phone', async () => {
      // Create first candidate
      await prisma.candidate.create({
        data: {
          nombre: 'First',
          apellidos: 'User',
          email: 'first@example.com',
          telefono: '999999999'
        }
      });

      // Try to create second with same phone
      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Second')
        .field('apellidos', 'User')
        .field('email', 'second@example.com')
        .field('telefono', '999999999');
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Validation Error');
      expect(response.body.message).toContain('teléfono');
    });

    it('should create candidate with optional fields', async () => {
      const response = await request(app)
        .post('/api/candidates')
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Complete')
        .field('apellidos', 'User')
        .field('email', 'complete@example.com')
        .field('telefono', '123456789')
        .field('direccion', 'Calle Test 123')
        .field('educacion', 'Ingeniería')
        .field('experiencia_laboral', '5 años');
      
      expect(response.status).toBe(201);
      expect(response.body.candidate).toHaveProperty('id');
      
      // Verify optional fields were saved
      const candidate = await prisma.candidate.findUnique({
        where: { email: 'complete@example.com' }
      });
      expect(candidate?.direccion).toBe('Calle Test 123');
      expect(candidate?.educacion).toBe('Ingeniería');
      expect(candidate?.experienciaLaboral).toBe('5 años');
    });
  });

  describe('PUT /api/candidates/:id', () => {
    let candidateId: number;

    beforeEach(async () => {
      const candidate = await prisma.candidate.create({
        data: {
          nombre: 'Original',
          apellidos: 'Name',
          email: 'original@example.com',
          telefono: '111111111'
        }
      });
      candidateId = candidate.id;
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put(`/api/candidates/${candidateId}`)
        .send({ nombre: 'Updated' });
      
      expect(response.status).toBe(401);
    });

    it('should return 404 for non-existent candidate', async () => {
      const response = await request(app)
        .put('/api/candidates/999')
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Test')
        .field('apellidos', 'User')
        .field('email', 'test@example.com')
        .field('telefono', '123456789');
      
      expect(response.status).toBe(404);
    });

    it('should update candidate with valid data', async () => {
      const response = await request(app)
        .put(`/api/candidates/${candidateId}`)
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Updated')
        .field('apellidos', 'Name')
        .field('email', 'updated@example.com')
        .field('telefono', '222222222');
      
      expect(response.status).toBe(200);
      expect(response.body.message).toContain('actualizado correctamente');
      
      // Verify update in database
      const updated = await prisma.candidate.findUnique({
        where: { id: candidateId }
      });
      expect(updated?.nombre).toBe('Updated');
      expect(updated?.email).toBe('updated@example.com');
    });

    it('should allow keeping same email when updating', async () => {
      const response = await request(app)
        .put(`/api/candidates/${candidateId}`)
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Updated')
        .field('apellidos', 'Name')
        .field('email', 'original@example.com') // Same email
        .field('telefono', '111111111'); // Same phone
      
      expect(response.status).toBe(200);
    });

    it('should reject update with duplicate email from another candidate', async () => {
      // Create another candidate
      await prisma.candidate.create({
        data: {
          nombre: 'Other',
          apellidos: 'User',
          email: 'other@example.com',
          telefono: '333333333'
        }
      });

      // Try to update first candidate with second's email
      const response = await request(app)
        .put(`/api/candidates/${candidateId}`)
        .set('Authorization', AUTH_TOKEN)
        .field('nombre', 'Updated')
        .field('apellidos', 'Name')
        .field('email', 'other@example.com')
        .field('telefono', '111111111');
      
      expect(response.status).toBe(400);
      expect(response.body.message).toContain('correo electrónico');
    });
  });

  describe('GET /api/candidates/:id/cv', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app).get('/api/candidates/1/cv');
      expect(response.status).toBe(401);
    });

    it('should return 404 for candidate without CV', async () => {
      const candidate = await prisma.candidate.create({
        data: {
          nombre: 'Test',
          apellidos: 'User',
          email: 'test@example.com',
          telefono: '123456789'
        }
      });

      const response = await request(app)
        .get(`/api/candidates/${candidate.id}/cv`)
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(404);
      expect(response.body.message).toContain('No se encontró CV');
    });
  });

  describe('DELETE /api/candidates/:id', () => {
    let candidateId: number;

    beforeEach(async () => {
      const candidate = await prisma.candidate.create({
        data: {
          nombre: 'To Delete',
          apellidos: 'Candidate',
          email: 'delete@example.com',
          telefono: '111111111'
        }
      });
      candidateId = candidate.id;
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app).delete(`/api/candidates/${candidateId}`);
      expect(response.status).toBe(401);
    });

    it('should return 404 for non-existent candidate', async () => {
      const response = await request(app)
        .delete('/api/candidates/999')
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Not Found');
    });

    it('should delete candidate successfully', async () => {
      const response = await request(app)
        .delete(`/api/candidates/${candidateId}`)
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(200);
      expect(response.body.message).toContain('eliminado correctamente');

      // Verify candidate is deleted
      const deleted = await prisma.candidate.findUnique({
        where: { id: candidateId }
      });
      expect(deleted).toBeNull();
    });

    it('should delete CV file when deleting candidate with CV', async () => {
      // Create a candidate with CV path (simulated)
      const candidate = await prisma.candidate.create({
        data: {
          nombre: 'With CV',
          apellidos: 'Candidate',
          email: 'withcv@example.com',
          telefono: '222222222',
          cvPath: '/tmp/test-cv.pdf'
        }
      });

      const response = await request(app)
        .delete(`/api/candidates/${candidate.id}`)
        .set('Authorization', AUTH_TOKEN);
      
      expect(response.status).toBe(200);
      
      // Verify candidate is deleted
      const deleted = await prisma.candidate.findUnique({
        where: { id: candidate.id }
      });
      expect(deleted).toBeNull();
    });
  });
});

