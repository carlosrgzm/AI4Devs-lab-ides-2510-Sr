# Guía de Autorización y Autenticación

## ✅ Implementación Completada: JWT con Roles

Se ha implementado un sistema completo de autenticación JWT con soporte para roles.

## Componentes Implementados

### 1. Modelo de Usuario (Prisma)
- `email`: Email único del usuario
- `password`: Contraseña hasheada con bcrypt
- `name`: Nombre del usuario (opcional)
- `role`: Rol del usuario (`reclutador` o `admin`)
- `createdAt` / `updatedAt`: Timestamps

### 2. Endpoints de Autenticación

#### POST `/api/auth/register`
Registra un nuevo usuario.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "password123",
  "name": "Nombre Usuario",
  "role": "reclutador" // opcional, default: "reclutador"
}
```

**Response (201):**
```json
{
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "name": "Nombre Usuario",
    "role": "reclutador"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST `/api/auth/login`
Inicia sesión y obtiene un token JWT.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login exitoso",
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "name": "Nombre Usuario",
    "role": "reclutador"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### GET `/api/auth/me`
Obtiene información del usuario autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "name": "Nombre Usuario",
    "role": "reclutador",
    "createdAt": "2025-11-15T13:40:18.000Z"
  }
}
```

### 3. Middleware de Autenticación

#### `authenticate`
Verifica el token JWT y adjunta información del usuario a `req.user`.

**Uso:**
```typescript
import { authenticate } from './middleware/auth';

router.get('/protected', authenticate, (req, res) => {
  // req.user contiene { userId, email, role }
  res.json({ user: req.user });
});
```

### 4. Middleware de Autorización

#### `authorize(...roles)`
Verifica que el usuario tenga uno de los roles permitidos.

**Uso:**
```typescript
import { authenticate, authorize } from './middleware/auth';

// Solo admins pueden acceder
router.delete('/admin-only', authenticate, authorize('admin'), (req, res) => {
  res.json({ message: 'Solo admins' });
});

// Reclutadores o admins pueden acceder
router.get('/shared', authenticate, authorize('reclutador', 'admin'), (req, res) => {
  res.json({ message: 'Reclutadores y admins' });
});
```

## Configuración

### Variables de Entorno

Añade a `backend/.env`:

```env
JWT_SECRET=tu-secret-key-super-seguro-cambiar-en-produccion
JWT_EXPIRES_IN=24h
```

**⚠️ IMPORTANTE**: Cambia `JWT_SECRET` en producción por una clave segura y aleatoria.

### Migración de Base de Datos

La migración ya se ha ejecutado. Si necesitas ejecutarla de nuevo:

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

## Uso en el Frontend

### 1. Login
```typescript
const response = await fetch('http://localhost:3010/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'usuario@example.com',
    password: 'password123'
  })
});

const { token, user } = await response.json();

// Guardar token en localStorage o estado
localStorage.setItem('token', token);
```

### 2. Usar Token en Requests
```typescript
const token = localStorage.getItem('token');

const response = await fetch('http://localhost:3010/api/candidates', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### 3. Manejar Errores de Autenticación
```typescript
if (response.status === 401) {
  // Token expirado o inválido
  localStorage.removeItem('token');
  // Redirigir a login
  window.location.href = '/login';
}
```

## Roles y Permisos

### Roles Disponibles
- **`reclutador`**: Rol por defecto, puede gestionar candidatos
- **`admin`**: Acceso completo, puede hacer operaciones administrativas

### Ejemplo de Uso con Roles

```typescript
// Ruta solo para admins
router.delete('/api/candidates/:id', 
  authenticate, 
  authorize('admin'), 
  async (req, res) => {
    // Solo admins pueden eliminar
  }
);

// Ruta para reclutadores y admins
router.get('/api/candidates', 
  authenticate, 
  authorize('reclutador', 'admin'), 
  async (req, res) => {
    // Ambos roles pueden listar
  }
);
```

## Seguridad

### ✅ Implementado
- Passwords hasheados con bcrypt (10 salt rounds)
- Tokens JWT firmados
- Validación de tokens en cada request
- Roles y permisos
- Headers de seguridad

### ⚠️ Recomendaciones para Producción
1. **JWT_SECRET**: Usa una clave fuerte y aleatoria (mínimo 32 caracteres)
2. **HTTPS**: Siempre usa HTTPS en producción
3. **Refresh Tokens**: Considera implementar refresh tokens para mayor seguridad
4. **Rate Limiting**: Añade rate limiting a endpoints de login/registro
5. **Token Expiration**: Considera tokens más cortos (15 min) con refresh tokens
6. **CORS**: Configura CORS apropiadamente para tu dominio
7. **Password Policy**: Implementa políticas de contraseña más estrictas

## Migración desde el Sistema Anterior

### Para Desarrollo
El sistema anterior (token dummy) sigue funcionando temporalmente, pero se recomienda migrar a JWT.

### Pasos de Migración
1. Crear usuarios con `/api/auth/register`
2. Obtener tokens con `/api/auth/login`
3. Actualizar frontend para usar tokens JWT
4. Remover el sistema de token dummy

## Testing

### Crear Usuario de Prueba
```bash
curl -X POST http://localhost:3010/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "name": "Usuario Test",
    "role": "reclutador"
  }'
```

### Login
```bash
curl -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'
```

### Usar Token
```bash
TOKEN="tu-token-aqui"

curl http://localhost:3010/api/candidates \
  -H "Authorization: Bearer $TOKEN"
```

## Troubleshooting

### Error: "Token inválido o expirado"
- Verifica que el token esté correctamente formateado: `Bearer <token>`
- Verifica que el token no haya expirado
- Verifica que `JWT_SECRET` sea el mismo en todos los servicios

### Error: "Usuario no encontrado"
- Verifica que el usuario exista en la base de datos
- Verifica que el email esté en minúsculas (se normaliza automáticamente)

### Error: "Credenciales inválidas"
- Verifica que el email y password sean correctos
- Verifica que el usuario exista en la base de datos

---

**Última actualización**: 15 de Noviembre de 2025
