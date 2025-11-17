# Technical Context

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 4.19.2
- **Language**: TypeScript 4.9.5
- **ORM**: Prisma 5.13.0
- **Database**: PostgreSQL (via Docker)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer 2.0.2
- **API Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)
- **Testing**: Jest 29.7.0, Supertest 7.0.0

### Frontend
- **Framework**: React (Create React App)
- **Language**: TypeScript
- **Routing**: React Router
- **HTTP Client**: Fetch API
- **Testing**: Jest, React Testing Library

### Infrastructure
- **Database**: PostgreSQL (Docker container)
- **Containerization**: Docker Compose
- **Version Control**: Git

## Development Setup

### Prerequisites
- Node.js (v18+)
- Docker Desktop
- npm or yarn

### Environment Variables

**Backend** (`backend/.env`):
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/LTIdb"
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="24h"
FRONTEND_URL="http://localhost:3000"
NODE_ENV="development"
```

**Frontend** (`frontend/.env`):
```env
REACT_APP_API_URL="http://localhost:3010"
```

### Development Commands

**Backend**:
```bash
cd backend
npm install
npm run build        # Compile TypeScript
npm run dev          # Start dev server (ts-node-dev)
npm test             # Run tests
npx prisma migrate dev  # Run migrations
npx prisma generate     # Generate Prisma client
```

**Frontend**:
```bash
cd frontend
npm install
npm start            # Start dev server
npm test             # Run tests
npm run build        # Production build
```

**Database**:
```bash
docker-compose up -d  # Start PostgreSQL
docker-compose down   # Stop PostgreSQL
```

## Technical Constraints

1. **Ports**:
   - Backend: 3010
   - Frontend: 3000
   - Database: 5432

2. **File Size Limits**:
   - CV uploads: 5MB maximum
   - Supported formats: PDF, DOCX, DOC

3. **Pagination**:
   - Default: 10 items per page
   - Maximum: 100 items per page

4. **Token Expiration**:
   - Default: 24 hours
   - Configurable via `JWT_EXPIRES_IN`

## Dependencies

### Backend Key Dependencies
- `express`: Web framework
- `@prisma/client`: Database client
- `jsonwebtoken`: JWT handling
- `bcryptjs`: Password hashing
- `multer`: File uploads
- `cors`: Cross-origin requests
- `dotenv`: Environment variables
- `swagger-jsdoc`, `swagger-ui-express`: API docs

### Frontend Key Dependencies
- `react`, `react-dom`: UI framework
- `react-router-dom`: Routing
- `typescript`: Type safety

## Database Schema

### User Model
```prisma
model User {
  id        Int      @id @default(autoincrement())
  email      String   @unique
  name       String?
  password   String
  role       String   @default("reclutador")
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

### Candidate Model
```prisma
model Candidate {
  id                Int      @id @default(autoincrement())
  nombre            String
  apellidos         String
  email             String   @unique
  telefono          String   @unique
  direccion         String?
  educacion         String?
  experienciaLaboral String?
  cvPath            String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

## Build & Deployment

### Backend Build
- TypeScript compilation to `dist/`
- No bundling required
- Runs with `node dist/index.js`

### Frontend Build
- Create React App build process
- Output to `build/` directory
- Static files ready for deployment

## Development Tools

- **TypeScript**: Type checking
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Jest**: Testing framework
- **Prisma Studio**: Database GUI (`npx prisma studio`)

## Known Technical Debt

1. **Token Dummy Support**: Temporary backward compatibility for `dummy-token` (should be removed)
2. **Frontend Auth**: Still uses `dummy-token` hardcoded (needs migration to JWT)
3. **Error Messages**: Some error messages could be more specific
4. **Rate Limiting**: Not implemented (should add for production)
5. **Refresh Tokens**: Not implemented (should add for better security)


