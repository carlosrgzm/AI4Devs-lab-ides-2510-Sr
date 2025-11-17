# Documentación de la API - Swagger/OpenAPI

La API del sistema ATS está completamente documentada usando Swagger/OpenAPI 3.0.

## Acceso a la Documentación

Una vez que el servidor backend esté corriendo, puedes acceder a la documentación interactiva de Swagger en:

**URL**: `http://localhost:3010/api-docs`

## Características

### Documentación Completa
- ✅ Todos los endpoints documentados
- ✅ Esquemas de datos definidos
- ✅ Ejemplos de requests y responses
- ✅ Códigos de estado HTTP documentados
- ✅ Parámetros y validaciones explicados

### Interfaz Interactiva
- Prueba los endpoints directamente desde el navegador
- Autenticación integrada (usa `Bearer dummy-token` por ahora)
- Ejemplos de requests pre-configurados
- Visualización de responses en tiempo real

## Endpoints Documentados

### Candidates API

#### GET /api/candidates
- **Descripción**: Obtener todos los candidatos
- **Autenticación**: Requerida (Bearer token)
- **Response**: Lista de candidatos con total

#### GET /api/candidates/:id
- **Descripción**: Obtener un candidato por ID
- **Autenticación**: Requerida
- **Parámetros**: `id` (integer) - ID del candidato
- **Response**: Objeto candidato completo

#### POST /api/candidates
- **Descripción**: Crear un nuevo candidato
- **Autenticación**: Requerida
- **Content-Type**: `multipart/form-data`
- **Campos requeridos**: nombre, apellidos, email, telefono
- **Campos opcionales**: direccion, educacion, experiencia_laboral, cv
- **Response**: Candidato creado con ID

#### PUT /api/candidates/:id
- **Descripción**: Actualizar un candidato existente
- **Autenticación**: Requerida
- **Parámetros**: `id` (integer) - ID del candidato
- **Content-Type**: `multipart/form-data`
- **Response**: Candidato actualizado

#### GET /api/candidates/:id/cv
- **Descripción**: Descargar CV de un candidato
- **Autenticación**: Requerida
- **Parámetros**: `id` (integer) - ID del candidato
- **Response**: Archivo PDF/DOCX

## Esquemas de Datos

### Candidate
Modelo completo de candidato con todos los campos:
- `id` (integer): ID único
- `nombre` (string, requerido): Nombre del candidato
- `apellidos` (string, requerido): Apellidos
- `email` (string, requerido, único): Correo electrónico
- `telefono` (string, requerido, único): Teléfono
- `direccion` (string, opcional): Dirección
- `educacion` (string, opcional): Formación académica
- `experienciaLaboral` (string, opcional): Experiencia laboral
- `cvPath` (string, opcional): Ruta del CV
- `createdAt` (datetime): Fecha de creación
- `updatedAt` (datetime): Fecha de actualización

### CandidateInput
Esquema para crear/actualizar candidatos (mismo que Candidate pero con `experiencia_laboral` en lugar de `experienciaLaboral`)

### Error
Esquema de respuesta de error:
- `error` (string): Tipo de error
- `message` (string): Mensaje descriptivo
- `errors` (array): Array de errores por campo (opcional)

### SuccessResponse
Esquema de respuesta exitosa:
- `message` (string): Mensaje de éxito
- `candidate` (object): Datos del candidato creado/actualizado

## Autenticación

Actualmente la API usa un sistema de autenticación placeholder. Para usar la documentación de Swagger:

1. Haz clic en el botón **"Authorize"** (🔒) en la parte superior
2. Ingresa el token: `dummy-token`
3. Haz clic en **"Authorize"**
4. Ahora puedes probar todos los endpoints

**Nota**: En producción, esto será reemplazado por autenticación JWT real.

## Cómo Usar Swagger UI

### 1. Ver Documentación
- Abre `http://localhost:3010/api-docs` en tu navegador
- Explora los endpoints disponibles
- Lee las descripciones y esquemas

### 2. Probar Endpoints
1. Selecciona un endpoint (ej: POST /api/candidates)
2. Haz clic en **"Try it out"**
3. Completa los parámetros requeridos
4. Haz clic en **"Execute"**
5. Ve la respuesta en tiempo real

### 3. Autenticación
- Haz clic en el botón **"Authorize"** (🔒)
- Ingresa: `Bearer dummy-token` o solo `dummy-token`
- Todos los requests incluirán automáticamente el header de autenticación

## Ejemplos de Uso

### Crear un Candidato
1. Ve a `POST /api/candidates`
2. Haz clic en "Try it out"
3. Completa el formulario:
   - nombre: "Juan"
   - apellidos: "Pérez"
   - email: "juan@example.com"
   - telefono: "612345678"
   - (opcional) direccion: "Calle Test 123"
   - (opcional) educacion: "Ingeniería"
4. Haz clic en "Execute"
5. Verás la respuesta con el candidato creado

### Listar Candidatos
1. Ve a `GET /api/candidates`
2. Haz clic en "Try it out"
3. Haz clic en "Execute"
4. Verás la lista completa de candidatos

## Especificación OpenAPI

La especificación completa está disponible en formato JSON/YAML:
- JSON: `http://localhost:3010/api-docs/swagger.json`
- Puedes importar esta especificación en herramientas como Postman, Insomnia, etc.

## Notas Técnicas

- La documentación se genera automáticamente desde los comentarios JSDoc en el código
- Los esquemas están definidos en `backend/src/config/swagger.ts`
- Los comentarios `@swagger` en las rutas documentan cada endpoint
- La interfaz usa Swagger UI con personalización (sin topbar)

## Actualización de la Documentación

La documentación se actualiza automáticamente cuando:
- Se añaden nuevos endpoints
- Se modifican los esquemas
- Se actualizan los comentarios `@swagger`

Solo necesitas reiniciar el servidor para ver los cambios.

---

**Última actualización**: 15 de Noviembre de 2025



