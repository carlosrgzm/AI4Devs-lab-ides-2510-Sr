# Project Brief: ATS (Applicant Tracking System)

## Project Overview

**Project Name**: LTI - Talent Tracking System (ATS)  
**Type**: Full-stack web application  
**Purpose**: Applicant Tracking System for managing recruitment candidates

## Core Requirements

### Original Tickets (All Completed ✅)

1. **Ticket 1: UI - Add Candidate Form**
   - Button and form to add new candidates
   - Form fields: personal data, education, work experience, CV upload
   - Client-side validation
   - Responsive design

2. **Ticket 2: Backend - Candidate Creation & Validation**
   - POST `/api/candidates` endpoint
   - Server-side validation (required fields, email format, duplicates)
   - Error handling with structured responses
   - Authentication required

3. **Ticket 3: Backend + Infrastructure - CV Upload & Security**
   - CV file upload (PDF/DOCX, max 5MB)
   - Secure file storage
   - Protected CV download endpoint
   - File validation and error handling

## Project Goals

- Enable recruiters to manage candidate information efficiently
- Provide secure CV storage and retrieval
- Support full CRUD operations on candidates
- Implement robust validation and error handling
- Ensure security through authentication and authorization

## Success Criteria

- ✅ All three original tickets completed
- ✅ Full CRUD operations working
- ✅ Authentication and authorization implemented
- ✅ Comprehensive test coverage (25+ tests)
- ✅ API documentation with Swagger
- ✅ Production-ready code quality

## Scope

### In Scope
- Candidate management (create, read, update, delete)
- CV file management (upload, download)
- Search and filtering
- Pagination
- Authentication with JWT
- Role-based authorization
- API documentation

### Out of Scope (Future)
- Real autocomplete for education/experience
- Advanced reporting
- Email notifications
- Multi-tenant support
- Advanced analytics

## Key Constraints

- Must use existing tech stack (React, Express, Prisma, PostgreSQL)
- Must maintain backward compatibility during migration
- Must follow security best practices
- Must be production-ready


