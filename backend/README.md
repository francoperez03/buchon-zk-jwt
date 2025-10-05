# Buchon Backend API

Backend API para Buchon - Plataforma de Whistleblowing Anónimo con Semaphore

**📖 Ver [API.md](./API.md) para documentación completa de endpoints**

## 🏗️ Arquitectura

Este proyecto usa **Arquitectura Hexagonal (Ports & Adapters)** con **todo in-memory** para desarrollo rápido.

```
src/
├── config/           # Configuración y variables de entorno
├── interfaces/       # PORTS (contratos/interfaces)
│   ├── repositories/ # IUserRepository, IGroupRepository, etc.
│   └── providers/    # IStorageProvider, ISemaphoreProvider
├── services/         # Lógica de negocio (UserService, ProofService, etc.)
├── infrastructure/   # ADAPTERS (implementaciones in-memory)
│   ├── repositories/ # InMemoryUserRepository, etc.
│   └── providers/    # InMemoryStorageProvider, InMemorySemaphoreProvider
├── api/              # HTTP Layer
│   ├── controllers/  # EnrollController, AdminController, etc.
│   ├── routes/       # Express routes
│   └── middlewares/  # errorHandler
├── types/            # TypeScript types (models, DTOs)
└── utils/            # Utilidades (logger, errors)
```

**✨ Características:**
- ✅ 100% In-Memory (sin DB, sin IPFS)
- ✅ Semaphore Protocol REAL (pruebas ZK reales)
- ✅ Dependency Injection explícita
- ✅ 31 tests pasando (100%)
- ✅ TypeScript estricto

## 🚀 Quick Start

### Requisitos
- Node.js >= 18
- **¡Nada más!** (todo funciona in-memory)

### Instalación

```bash
# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env

# Desarrollo (con hot reload)
npm run dev

# Build
npm run build

# Producción
npm start
```

### Scripts Disponibles

```bash
npm run dev          # Desarrollo con hot reload
npm run build        # Compilar TypeScript
npm start            # Ejecutar en producción
npm test             # Ejecutar tests
npm run test:watch   # Tests en watch mode
npm run test:e2e     # Solo tests e2e
npm run type-check   # Verificar tipos TypeScript
```

## 🧪 Testing

```bash
# Todos los tests
npm test

# Tests en watch mode
npm run test:watch

# Solo e2e
npm run test:e2e

# Con coverage
npm test -- --coverage
```

## 📡 Endpoints (Fase 1)

### Health Check
```http
GET /health
```

Respuesta:
```json
{
  "status": "ok",
  "timestamp": "2025-10-05T12:00:00.000Z"
}
```

### Status
```http
GET /api/status
```

Respuesta:
```json
{
  "success": true,
  "data": {
    "status": "running",
    "environment": "development",
    "timestamp": "2025-10-05T12:00:00.000Z",
    "uptime": 123.456
  }
}
```

### Echo (Testing)
```http
POST /api/echo
Content-Type: application/json

{
  "message": "Hello World"
}
```

Respuesta:
```json
{
  "success": true,
  "data": {
    "received": {
      "message": "Hello World"
    },
    "timestamp": "2025-10-05T12:00:00.000Z"
  }
}
```

## 🔧 Configuración

Ver `.env.example` para todas las variables disponibles.

Variables críticas:
- `PORT`: Puerto del servidor (default: 3000)
- `NODE_ENV`: Entorno (development/production)
- `MONGODB_URI`: URI de MongoDB
- `LOG_LEVEL`: Nivel de logging (debug/info/warn/error)

## 📋 Fases de Implementación

- [x] **Fase 1**: Setup y estructura base (COMPLETADA)
  - Estructura de carpetas
  - Configuración base
  - Servidor HTTP básico
  - Endpoints de prueba
  - Tests e2e básicos

- [x] **Fase 2**: Capa de interfaces (Ports) (COMPLETADA)
  - Interfaces para repositorios (User, Membership, Group, Case, Nullifier)
  - Interfaces para providers (Storage, Semaphore)
  - DTOs y modelos de datos

- [x] **Fase 3**: Servicios de negocio (COMPLETADA)
  - UserService (enrollment, aprobación, gestión de roles)
  - GroupService (gestión de grupos Semaphore)
  - ProofService (verificación de pruebas ZK)
  - ReportService (denuncias y casos)
  - Providers in-memory (Storage y Semaphore)

- [x] **Fase 5**: Controllers y Endpoints Completos (COMPLETADA)
  - EnrollController, AdminController, GroupController, ReportController
  - Routes completas con DI
  - Tests E2E del flujo completo (31 tests pasando)
  - Documentación completa de API

- [x] **MVP FUNCIONAL**: TODO IN-MEMORY ✅
  - Sin MongoDB, sin IPFS (todo en memoria)
  - Semaphore Protocol REAL (verificación criptográfica real)
  - Anti-replay con nullifiers
  - Listo para demos y desarrollo frontend

Ver `PRPs/api-backend-buchon.md` para plan completo.

## 🏛️ Principios de Arquitectura

### Dependency Injection
Los servicios dependen de interfaces, no de implementaciones concretas.

### Separation of Concerns
- **API Layer**: HTTP, validación, serialización
- **Service Layer**: Lógica de negocio
- **Infrastructure Layer**: Detalles técnicos (DB, IPFS, etc.)

### Testing Strategy
- **Unit Tests**: Servicios con mocks
- **Integration Tests**: Repositories con DB de test
- **E2E Tests**: Flujo completo con servidor real

## 📚 Documentación Relacionada

- **PRP Completo**: `../PRPs/api-backend-buchon.md`
- **MVP Spec**: `../research/buchon_mvp.md`
- **Semaphore Integration**: `../research/libraries/semaphore/aplicacion-buchon.md`

## 🐛 Debugging

Los logs se guardan en:
- `logs/error.log` - Solo errores
- `logs/combined.log` - Todos los logs

En desarrollo, los logs también se muestran en consola con formato legible.

## 📝 Licencia

ISC
