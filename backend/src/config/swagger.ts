import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ATS API - Sistema de Gestión de Candidatos',
      version: '1.0.0',
      description: 'API REST para el sistema ATS (Applicant Tracking System) que permite gestionar candidatos, incluyendo creación, edición, listado y gestión de CVs.',
      contact: {
        name: 'LTI - Talent Tracking System',
      },
    },
    servers: [
      {
        url: 'http://localhost:3010',
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token de autenticación JWT. Actualmente se usa un token placeholder.',
        },
      },
      schemas: {
        Candidate: {
          type: 'object',
          required: ['nombre', 'apellidos', 'email', 'telefono'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del candidato',
              example: 1,
            },
            nombre: {
              type: 'string',
              description: 'Nombre del candidato',
              example: 'Juan',
            },
            apellidos: {
              type: 'string',
              description: 'Apellidos del candidato',
              example: 'Pérez García',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico del candidato (único)',
              example: 'juan.perez@example.com',
            },
            telefono: {
              type: 'string',
              description: 'Teléfono del candidato (único)',
              example: '612345678',
            },
            direccion: {
              type: 'string',
              nullable: true,
              description: 'Dirección del candidato',
              example: 'Calle Principal 123',
            },
            educacion: {
              type: 'string',
              nullable: true,
              description: 'Formación académica del candidato',
              example: 'Ingeniería Informática',
            },
            experienciaLaboral: {
              type: 'string',
              nullable: true,
              description: 'Experiencia laboral del candidato',
              example: '5 años como desarrollador full-stack',
            },
            cvPath: {
              type: 'string',
              nullable: true,
              description: 'Ruta del archivo CV en el servidor',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación del registro',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización',
            },
          },
        },
        CandidateInput: {
          type: 'object',
          required: ['nombre', 'apellidos', 'email', 'telefono'],
          properties: {
            nombre: {
              type: 'string',
              description: 'Nombre del candidato',
              example: 'Juan',
            },
            apellidos: {
              type: 'string',
              description: 'Apellidos del candidato',
              example: 'Pérez García',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico del candidato (único)',
              example: 'juan.perez@example.com',
            },
            telefono: {
              type: 'string',
              description: 'Teléfono del candidato (único)',
              example: '612345678',
            },
            direccion: {
              type: 'string',
              description: 'Dirección del candidato (opcional)',
              example: 'Calle Principal 123',
            },
            educacion: {
              type: 'string',
              description: 'Formación académica del candidato (opcional)',
              example: 'Ingeniería Informática',
            },
            experiencia_laboral: {
              type: 'string',
              description: 'Experiencia laboral del candidato (opcional)',
              example: '5 años como desarrollador full-stack',
            },
            cv: {
              type: 'string',
              format: 'binary',
              description: 'Archivo CV en formato PDF o DOCX (máximo 5 MB)',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Tipo de error',
              example: 'Validation Error',
            },
            message: {
              type: 'string',
              description: 'Mensaje de error descriptivo',
              example: 'Hay errores en los datos proporcionados',
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    example: 'email',
                  },
                  message: {
                    type: 'string',
                    example: 'El formato del correo electrónico no es válido',
                  },
                },
              },
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Mensaje de éxito',
              example: 'El candidato ha sido añadido correctamente.',
            },
            candidate: {
              type: 'object',
              properties: {
                id: {
                  type: 'integer',
                  example: 1,
                },
                nombre: {
                  type: 'string',
                  example: 'Juan',
                },
                apellidos: {
                  type: 'string',
                  example: 'Pérez García',
                },
                email: {
                  type: 'string',
                  example: 'juan.perez@example.com',
                },
              },
            },
          },
        },
        CandidatesListResponse: {
          type: 'object',
          properties: {
            candidates: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Candidate',
              },
            },
            total: {
              type: 'integer',
              description: 'Número total de candidatos',
              example: 10,
            },
            page: {
              type: 'integer',
              description: 'Página actual',
              example: 1,
            },
            limit: {
              type: 'integer',
              description: 'Resultados por página',
              example: 10,
            },
            totalPages: {
              type: 'integer',
              description: 'Total de páginas',
              example: 1,
            },
            hasNextPage: {
              type: 'boolean',
              description: 'Indica si hay página siguiente',
              example: false,
            },
            hasPreviousPage: {
              type: 'boolean',
              description: 'Indica si hay página anterior',
              example: false,
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/index.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);

