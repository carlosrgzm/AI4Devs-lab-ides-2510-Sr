# System Patterns & Architecture

## Architecture Overview

**Pattern**: RESTful API with React SPA  
**Backend**: Express.js with TypeScript  
**Frontend**: React with TypeScript  
**Database**: PostgreSQL via Prisma ORM  
**Authentication**: JWT with role-based authorization

## Key Technical Decisions

### Backend Architecture

1. **Layered Architecture**
   - Routes → Middleware → Controllers → Database
   - Separation of concerns
   - Reusable middleware

2. **Middleware Pattern**
   - `authenticate`: JWT verification (required for all API routes)
   - `authorize`: Role-based access control
   - Error handling middleware (centralized)

3. **Validation Strategy**
   - Client-side: Real-time feedback
   - Server-side: Comprehensive validation before DB operations
   - Duplicate checks: Email and phone uniqueness

4. **File Upload Pattern**
   - Multer for file handling
   - Disk storage in `backend/uploads/`
   - Unique filenames: `cv-{timestamp}-{random}-{originalname}`
   - Cleanup on errors

### Frontend Architecture

1. **Component Structure**
   - Functional components with hooks
   - Container/Presentational pattern
   - Shared state via React Context (if needed)

2. **Routing**
   - React Router for navigation
   - Protected routes (future enhancement)

3. **State Management**
   - Local state with useState
   - useEffect for side effects
   - Fetch API for HTTP requests

## Design Patterns in Use

### Backend

- **Repository Pattern**: Prisma as data access layer
- **Middleware Pattern**: Authentication, authorization, error handling
- **Factory Pattern**: JWT token generation
- **Strategy Pattern**: Different validation rules per field

### Frontend

- **Container/Presentational**: Dashboard, Forms
- **Controlled Components**: All form inputs
- **Custom Hooks**: Potential for auth hooks (future)

## Component Relationships

```
Frontend:
  App
    ├── Dashboard (list, search, filter, pagination)
    ├── AddCandidateForm (create)
    └── EditCandidateForm (update)

Backend:
  index.ts
    ├── /api/auth (public routes)
    │   ├── POST /register
    │   ├── POST /login
    │   └── GET /me (authenticated)
    └── /api/candidates (authenticated routes)
        ├── GET / (list with search/filter/pagination)
        ├── GET /:id (get one)
        ├── POST / (create)
        ├── PUT /:id (update)
        ├── DELETE /:id (delete)
        └── GET /:id/cv (download CV)
```

## Data Flow

1. **Create Candidate**:
   Frontend Form → POST /api/candidates → Validation → Database → Response

2. **List Candidates**:
   Frontend Dashboard → GET /api/candidates?search=&page= → Database → Response

3. **Download CV**:
   Frontend Button → GET /api/candidates/:id/cv → File System → Stream Response

## Security Patterns

- **JWT Authentication**: Stateless token-based auth
- **Role-Based Authorization**: `authorize('admin')` or `authorize('reclutador', 'admin')`
- **Password Hashing**: bcrypt with 10 salt rounds
- **File Security**: CVs stored outside public directory, accessed via authenticated endpoint
- **Input Validation**: Both client and server-side

## Error Handling Pattern

- **Structured Errors**: `{ error: string, message: string, errors?: array }`
- **HTTP Status Codes**: 400 (validation), 401 (auth), 403 (forbidden), 404 (not found), 500 (server)
- **Logging**: Console errors with stack traces (server-side)
- **User-Friendly Messages**: Clear error messages for users

## Testing Patterns

- **Backend**: Jest + Supertest for integration tests
- **Frontend**: Jest + React Testing Library for component tests
- **Test Structure**: Describe blocks for endpoints, it blocks for scenarios
- **Test Data**: Cleanup before/after tests


