# Resumen: Sistema de Autorización Implementado

## ✅ Completado

Se ha implementado un sistema completo de **autenticación JWT con roles** que reemplaza el sistema placeholder anterior.

## 🎯 Características Implementadas

### 1. Autenticación JWT
- ✅ Generación de tokens JWT
- ✅ Verificación de tokens
- ✅ Tokens con expiración configurable (default: 24h)
- ✅ Payload incluye: userId, email, role

### 2. Gestión de Usuarios
- ✅ Registro de usuarios (`POST /api/auth/register`)
- ✅ Login de usuarios (`POST /api/auth/login`)
- ✅ Obtener usuario actual (`GET /api/auth/me`)
- ✅ Passwords hasheados con bcrypt (10 salt rounds)

### 3. Sistema de Roles
- ✅ Roles: `reclutador` (default) y `admin`
- ✅ Middleware de autorización por roles
- ✅ Verificación de permisos en endpoints

### 4. Middleware
- ✅ `authenticate`: Verifica JWT y adjunta user a request
- ✅ `authorize(...roles)`: Verifica que el usuario tenga el rol requerido

## 📁 Archivos Creados/Modificados

### Nuevos Archivos
- `backend/src/utils/jwt.ts` - Utilidades JWT
- `backend/src/utils/password.ts` - Utilidades de password (bcrypt)
- `backend/src/routes/auth.ts` - Rutas de autenticación
- `AUTORIZACION_GUIA.md` - Guía completa de uso

### Archivos Modificados
- `backend/src/middleware/auth.ts` - Actualizado para JWT
- `backend/src/index.ts` - Añadidas rutas de auth
- `backend/prisma/schema.prisma` - Modelo User actualizado

## 🔧 Configuración Necesaria

### Variables de Entorno
Añade a `backend/.env`:
```env
JWT_SECRET=tu-secret-key-super-seguro-cambiar-en-produccion
JWT_EXPIRES_IN=24h
```

### Migración de Base de Datos
Ya ejecutada. Si necesitas ejecutarla de nuevo:
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

## 🚀 Cómo Usar

### 1. Registrar un Usuario
```bash
curl -X POST http://localhost:3010/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "reclutador@example.com",
    "password": "password123",
    "name": "Reclutador Test",
    "role": "reclutador"
  }'
```

### 2. Hacer Login
```bash
curl -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "reclutador@example.com",
    "password": "password123"
  }'
```

### 3. Usar el Token
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl http://localhost:3010/api/candidates \
  -H "Authorization: Bearer $TOKEN"
```

## 🔄 Migración desde Token Dummy

### Estado Actual
- El sistema anterior (token dummy) **aún funciona temporalmente** para compatibilidad
- Se recomienda migrar a JWT lo antes posible

### Pasos para Migrar
1. Crear usuarios con `/api/auth/register`
2. Actualizar frontend para usar tokens JWT de `/api/auth/login`
3. Remover soporte para token dummy (opcional)

## 📝 Ejemplo de Uso en Código

### Backend - Proteger Ruta
```typescript
import { authenticate, authorize } from './middleware/auth';

// Solo autenticados
router.get('/candidates', authenticate, getCandidates);

// Solo admins
router.delete('/candidates/:id', authenticate, authorize('admin'), deleteCandidate);

// Reclutadores o admins
router.get('/reports', authenticate, authorize('reclutador', 'admin'), getReports);
```

### Frontend - Usar Token
```typescript
// Login
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const { token } = await response.json();
localStorage.setItem('token', token);

// Usar token
const token = localStorage.getItem('token');
const response = await fetch('/api/candidates', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## ⚠️ Importante para Producción

1. **JWT_SECRET**: Cambia por una clave fuerte y aleatoria (mínimo 32 caracteres)
2. **HTTPS**: Siempre usa HTTPS en producción
3. **Token Expiration**: Considera tokens más cortos (15 min) con refresh tokens
4. **Rate Limiting**: Añade rate limiting a endpoints de auth
5. **Password Policy**: Implementa políticas de contraseña más estrictas

## 📚 Documentación Completa

Ver `AUTORIZACION_GUIA.md` para documentación detallada.

---

**Implementado**: 15 de Noviembre de 2025



