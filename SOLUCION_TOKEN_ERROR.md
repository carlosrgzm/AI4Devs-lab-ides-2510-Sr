# Solución: Error "Invalid or expired token"

## Problema

Estás recibiendo el error "Invalid or expired token" porque el sistema ahora usa JWT real en lugar del token dummy.

## Solución Rápida (Temporal)

He añadido soporte temporal para el token `dummy-token` para mantener compatibilidad. El sistema ahora acepta:
- ✅ Tokens JWT válidos
- ✅ Token `dummy-token` (temporal, para desarrollo)

## Solución Permanente: Usar JWT

### Opción 1: Crear Usuario y Obtener Token

1. **Crear usuario de prueba** (si no existe):
```bash
cd backend
npx ts-node scripts/create-test-user.ts
```

2. **Hacer login y obtener token**:
```bash
curl -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

3. **Copiar el token** de la respuesta y usarlo:
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl http://localhost:3010/api/candidates \
  -H "Authorization: Bearer $TOKEN"
```

### Opción 2: Registrar Nuevo Usuario

```bash
curl -X POST http://localhost:3010/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "tu-email@example.com",
    "password": "tu-password",
    "name": "Tu Nombre",
    "role": "reclutador"
  }'
```

Luego hacer login con ese usuario.

## Para el Frontend

### Actualizar para usar JWT

1. **Crear un servicio de autenticación**:

```typescript
// frontend/src/services/auth.ts
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

export const login = async (email: string, password: string) => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  if (!response.ok) {
    throw new Error('Login failed');
  }
  
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data;
};

export const getToken = () => {
  return localStorage.getItem('token');
};

export const logout = () => {
  localStorage.removeItem('token');
};
```

2. **Actualizar componentes para usar el token**:

```typescript
// En lugar de:
headers: { 'Authorization': 'Bearer dummy-token' }

// Usar:
import { getToken } from './services/auth';
const token = getToken();
headers: { 'Authorization': `Bearer ${token}` }
```

3. **Manejar errores de token expirado**:

```typescript
if (response.status === 401) {
  // Token expirado o inválido
  localStorage.removeItem('token');
  // Redirigir a login
  navigate('/login');
}
```

## Verificar que Funciona

### Test rápido con curl:

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:3010/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}' \
  | python3 -c "import sys, json; print(json.load(sys.stdin)['token'])")

# 2. Usar token
curl http://localhost:3010/api/candidates \
  -H "Authorization: Bearer $TOKEN"
```

## Estado Actual

- ✅ El sistema acepta tokens JWT válidos
- ✅ El sistema acepta `dummy-token` temporalmente (para desarrollo)
- ⚠️ Se recomienda migrar a JWT real lo antes posible

## Variables de Entorno

Asegúrate de tener en `backend/.env`:

```env
JWT_SECRET=tu-secret-key-super-seguro
JWT_EXPIRES_IN=24h
```

Si no está configurado, el sistema usa valores por defecto (no recomendado para producción).

## Troubleshooting

### Error: "Token inválido o expirado"
- Verifica que el token esté correctamente formateado: `Bearer <token>`
- Verifica que el token no haya expirado (default: 24h)
- Verifica que `JWT_SECRET` sea el mismo en todos los servicios

### Error: "Credenciales inválidas"
- Verifica que el email y password sean correctos
- Verifica que el usuario exista en la base de datos

### El token dummy no funciona
- Asegúrate de que el código esté actualizado (con el soporte temporal)
- Reinicia el servidor backend

---

**Última actualización**: 15 de Noviembre de 2025



