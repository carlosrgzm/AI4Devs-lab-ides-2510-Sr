# Guía de Testing

Este documento describe cómo ejecutar los tests del proyecto ATS.

## Tests del Backend

### Configuración

Los tests del backend utilizan:
- **Jest** como framework de testing
- **Supertest** para testing de endpoints HTTP
- **Prisma** para acceso a base de datos

### Ejecutar Tests

```bash
cd backend
npm test
```

### Ejecutar Tests con Coverage

```bash
cd backend
npm test -- --coverage
```

### Tests Disponibles

#### `app.test.ts`
- Test del endpoint raíz (`GET /`)
- Verifica que responde con "Hola LTI!"

#### `candidates.test.ts`
Tests completos de la API de candidatos:

**GET /api/candidates**
- ✅ Retorna 401 sin autenticación
- ✅ Retorna array vacío cuando no hay candidatos
- ✅ Retorna todos los candidatos

**GET /api/candidates/:id**
- ✅ Retorna 401 sin autenticación
- ✅ Retorna 404 para candidato inexistente
- ✅ Retorna candidato por ID

**POST /api/candidates**
- ✅ Retorna 401 sin autenticación
- ✅ Crea candidato con datos válidos
- ✅ Rechaza candidato con campos faltantes
- ✅ Rechaza email con formato inválido
- ✅ Rechaza email duplicado
- ✅ Rechaza teléfono duplicado
- ✅ Crea candidato con campos opcionales

**PUT /api/candidates/:id**
- ✅ Retorna 401 sin autenticación
- ✅ Retorna 404 para candidato inexistente
- ✅ Actualiza candidato con datos válidos
- ✅ Permite mantener mismo email/teléfono
- ✅ Rechaza email duplicado de otro candidato

**GET /api/candidates/:id/cv**
- ✅ Retorna 401 sin autenticación
- ✅ Retorna 404 para candidato sin CV

### Notas Importantes

- Los tests limpian la base de datos antes de cada test (`beforeEach`)
- Se utiliza un token de autenticación mock: `Bearer dummy-token`
- Los tests requieren que la base de datos esté disponible (Docker debe estar corriendo)

---

## Tests del Frontend

### Configuración

Los tests del frontend utilizan:
- **Jest** como framework de testing
- **React Testing Library** para testing de componentes
- **@testing-library/jest-dom** para matchers adicionales

### Ejecutar Tests

```bash
cd frontend
npm test
```

### Ejecutar Tests en Modo Watch

```bash
cd frontend
npm test -- --watch
```

### Tests Disponibles

#### `Dashboard.test.tsx`
Tests del componente Dashboard:
- ✅ Renderiza el header del dashboard
- ✅ Muestra botón "Añadir Candidato"
- ✅ Muestra mensaje de carga mientras obtiene datos
- ✅ Muestra estado vacío cuando no hay candidatos
- ✅ Muestra lista de candidatos
- ✅ Muestra mensaje de error en caso de fallo
- ✅ Muestra botón "Editar" para cada candidato

#### `AddCandidateForm.test.tsx`
Tests del formulario de alta:
- ✅ Renderiza el título del formulario
- ✅ Renderiza todos los campos requeridos
- ✅ Muestra errores de validación para campos vacíos
- ✅ Valida formato de email
- ✅ Envía formulario con datos válidos
- ✅ Muestra mensaje de éxito después de envío exitoso
- ✅ Muestra mensaje de error en caso de error de API
- ✅ Navega de vuelta al dashboard al cancelar

### Mocking

Los tests del frontend utilizan:
- **Mock de fetch** para simular llamadas a la API
- **Mock de useNavigate** para simular navegación

---

## Cobertura de Tests

### Backend

Para ver la cobertura de tests del backend:

```bash
cd backend
npm test -- --coverage
```

Esto generará un reporte en `backend/coverage/`.

### Frontend

Para ver la cobertura de tests del frontend:

```bash
cd frontend
npm test -- --coverage
```

---

## Ejecutar Todos los Tests

Para ejecutar todos los tests del proyecto:

```bash
# Backend
cd backend && npm test

# Frontend (en otra terminal)
cd frontend && npm test
```

---

## Troubleshooting

### Error: "address already in use :::3010"

Este error ocurre si el servidor backend ya está corriendo. Los tests están configurados para no iniciar el servidor en modo test, pero si el servidor ya está corriendo, puedes:

1. Detener el servidor manualmente
2. O ejecutar los tests en un puerto diferente

### Error: "Can't reach database server"

Asegúrate de que Docker esté corriendo y la base de datos esté disponible:

```bash
docker-compose up -d
```

### Tests del Frontend Fracasan

Asegúrate de que todas las dependencias estén instaladas:

```bash
cd frontend
npm install
```

---

## Mejoras Futuras

- [ ] Tests de integración end-to-end
- [ ] Tests de carga/performance
- [ ] Tests de seguridad
- [ ] Tests de accesibilidad
- [ ] Tests de upload de archivos CV
- [ ] Tests de descarga de CV

---

## Estructura de Archivos de Test

```
backend/
  src/
    tests/
      app.test.ts          # Tests del endpoint raíz
      candidates.test.ts   # Tests de la API de candidatos

frontend/
  src/
    tests/
      App.test.tsx              # Tests del componente App
      Dashboard.test.tsx        # Tests del Dashboard
      AddCandidateForm.test.tsx # Tests del formulario de alta
```



