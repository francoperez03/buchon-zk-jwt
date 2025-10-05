# PRP: API Backend Completa para Buchon

**Fecha de Creación:** 2025-10-05  
**Autor:** Sistema PRP  
**Status:** In Progress - Fase 1  
**Confianza de Implementación:** 9/10

## 1. Overview

### Descripción del Feature
Implementar la API backend completa de Buchon usando Node + Express con arquitectura de ports & adapters (Hexagonal Architecture). La API manejará enrollment de usuarios, creación de denuncias anónimas con Semaphore, y gestión de casos por reviewers/admins.

### Objetivos
- [ ] Estructura de carpetas con arquitectura hexagonal (ports & adapters)
- [ ] Capa de interfaces (ports) para repositorios y providers
- [ ] Servicios de negocio con lógica desacoplada
- [ ] Infraestructura con MongoDB e IPFS
- [ ] Integración completa con Semaphore (verificación de pruebas)
- [ ] Endpoints REST para todos los flujos
- [ ] Tests e2e para validar integración completa
- [ ] Inyección de dependencias en app.ts

### Contexto Arquitectónico
**Referencia:** `research/buchon_mvp.md`, `PROJECT_OVERVIEW.md`

Este backend es el corazón del sistema Buchon. Debe:
- Verificar pruebas ZK sin conocer identidades
- Gestionar grupos Semaphore (Workers, Reviewers, Admins)
- Almacenar datos de forma segura (MongoDB)
- Manejar payloads cifrados (IPFS)
- Prevenir doble-signaling con nullifiers
- Exponer API REST para frontend

## 2. Investigación y Referencias

### Investigación Consolidada
**Archivo Principal:** `research/buchon_mvp.md`

### Research Files Relevantes
- `research/libraries/semaphore/conceptos-fundamentales.md` - Teoría Semaphore
- `research/libraries/semaphore/aplicacion-buchon.md` - Integración backend
- `research/patterns/error-handling.md` - Manejo de errores
- `PROJECT_OVERVIEW.md` - Stack y arquitectura

### Arquitectura de Referencia
Basado en `research/buchon_mvp.md`:

```
backend/
├── src/
│   ├── app.ts                    # Entry point + DI setup
│   ├── server.ts                 # HTTP server
│   ├── config/                   # Configuración
│   │   ├── index.ts
│   │   └── env.ts
│   ├── interfaces/               # PORTS (contratos)
│   │   ├── repositories/
│   │   │   ├── IUserRepository.ts
│   │   │   ├── IMembershipRepository.ts
│   │   │   ├── IGroupRepository.ts
│   │   │   ├── ICaseRepository.ts
│   │   │   └── INullifierRepository.ts
│   │   └── providers/
│   │       ├── IStorageProvider.ts
│   │       └── ISemaphoreProvider.ts
│   ├── services/                 # Lógica de negocio
│   │   ├── UserService.ts
│   │   ├── ReportService.ts
│   │   ├── GroupService.ts
│   │   └── ProofService.ts
│   ├── infrastructure/           # ADAPTERS (implementaciones)
│   │   ├── repositories/
│   │   │   ├── MongoUserRepository.ts
│   │   │   ├── MongoMembershipRepository.ts
│   │   │   ├── MongoGroupRepository.ts
│   │   │   ├── MongoCaseRepository.ts
│   │   │   └── MongoNullifierRepository.ts
│   │   ├── providers/
│   │   │   ├── IPFSStorageProvider.ts
│   │   │   └── SemaphoreProvider.ts
│   │   └── database/
│   │       ├── mongodb.ts
│   │       └── models/
│   │           ├── User.ts
│   │           ├── Membership.ts
│   │           ├── GroupState.ts
│   │           ├── Case.ts
│   │           └── Nullifier.ts
│   ├── api/                      # HTTP Layer
│   │   ├── routes/
│   │   │   ├── index.ts
│   │   │   ├── enroll.routes.ts
│   │   │   ├── report.routes.ts
│   │   │   ├── admin.routes.ts
│   │   │   └── group.routes.ts
│   │   ├── controllers/
│   │   │   ├── EnrollController.ts
│   │   │   ├── ReportController.ts
│   │   │   ├── AdminController.ts
│   │   │   └── GroupController.ts
│   │   └── middlewares/
│   │       ├── errorHandler.ts
│   │       ├── validateProof.ts
│   │       └── validateRequest.ts
│   ├── types/                    # TypeScript types
│   │   ├── models.ts
│   │   ├── dtos.ts
│   │   └── api.ts
│   └── utils/
│       ├── logger.ts
│       └── errors.ts
├── tests/
│   ├── e2e/
│   │   ├── enrollment.test.ts
│   │   ├── report.test.ts
│   │   └── admin.test.ts
│   ├── unit/
│   │   ├── services/
│   │   └── repositories/
│   └── helpers/
│       └── testUtils.ts
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

### Documentación Externa
- [Express.js Docs](https://expressjs.com/)
- [MongoDB Node Driver](https://mongodb.github.io/node-mongodb-native/)
- [Semaphore Proof Verification](https://docs.semaphore.pse.dev/)
- [IPFS HTTP Client](https://github.com/ipfs/js-ipfs/tree/master/packages/ipfs-http-client)
- [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)

### Gotchas y Consideraciones
- [ ] Semaphore proofs requieren depth del Merkle tree para verificar
- [ ] BigInt no se serializa directamente a JSON (convertir a string)
- [ ] Nullifiers deben ser únicos por scope (índice en MongoDB)
- [ ] Merkle roots cambian cada vez que se agrega un miembro
- [ ] IPFS puede ser lento - considerar timeout apropiado

## 3. Diseño Técnico

### Stack Técnico

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "@semaphore-protocol/group": "^4.0.3",
    "@semaphore-protocol/proof": "^4.0.3",
    "ipfs-http-client": "^60.0.0",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "winston": "^3.11.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^20.10.0",
    "typescript": "^5.3.2",
    "tsx": "^4.7.0",
    "vitest": "^1.0.4",
    "supertest": "^6.3.3"
  }
}
```

### Flujo de Datos (Arquitectura Hexagonal)

```
[HTTP Request]
      ↓
[Controller] ← usa → [DTO/Validation]
      ↓
[Service] ← depende de → [IRepository (interface)]
      ↓                         ↓
[Service] ← depende de → [IProvider (interface)]
      ↓                         ↓
[Service retorna resultado]
      ↓
[Controller] → [HTTP Response]

Implementaciones concretas:
[MongoRepository implements IRepository]
[IPFSProvider implements IStorageProvider]
```

**Beneficios:**
- Services no conocen MongoDB o IPFS (solo interfaces)
- Fácil de testear (mock interfaces)
- Fácil cambiar implementaciones (ej: MongoDB → PostgreSQL)

### TypeScript Types

```typescript
// types/models.ts

export interface UserShell {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

export interface Membership {
  id: string;
  userId: string;
  commitment: string;  // Identity commitment
  role: 'Worker' | 'Reviewer' | 'Admin';
  status: 'PENDING' | 'APPROVED';
  addedAt: Date;
}

export interface GroupState {
  id: string;
  role: string;  // 'Workers', 'Reviewers', 'Admins'
  merkleRoot: string;
  depth: number;
  updatedAt: Date;
}

export interface Case {
  id: string;
  cid: string;  // IPFS CID
  state: 'NEW' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
  assignedTo?: string;
  notes?: string;
}

export interface Nullifier {
  id: string;
  hash: string;
  scope: string;
  usedAt: Date;
}

// types/dtos.ts

export interface EnrollRequestDto {
  identityCommitment: string;
}

export interface ApproveUserDto {
  userId: string;
  role: 'Worker' | 'Reviewer' | 'Admin';
}

export interface SubmitReportDto {
  proof: unknown;
  merkleRoot: string;
  nullifierHash: string;
  externalNullifier: string;
  signal: string;
  payloadCID: string;
}

export interface ListReportsDto {
  proof: unknown;
  merkleRoot: string;
  role: 'Reviewer' | 'Admin';
}
```

## 4. Plan de Implementación

### FASE 1: Setup y Estructura Base (EMPEZAR AQUÍ)
**Objetivo:** Proyecto funcionando con endpoints básicos y arquitectura definida

**Tiempo estimado:** 2-3 horas

#### 1.1 Inicializar Proyecto
- [ ] Crear carpeta `backend/`
- [ ] Inicializar npm: `npm init -y`
- [ ] Instalar dependencias base
- [ ] Configurar TypeScript (`tsconfig.json`)
- [ ] Configurar scripts en `package.json`
- [ ] Crear `.env.example`

#### 1.2 Crear Estructura de Carpetas
- [ ] Crear todas las carpetas según arquitectura definida
- [ ] Crear archivos `index.ts` vacíos en cada carpeta

#### 1.3 Configuración Base
- [ ] `src/config/env.ts` - Cargar variables de entorno
- [ ] `src/config/index.ts` - Exportar configuración
- [ ] `src/utils/logger.ts` - Winston logger setup
- [ ] `src/utils/errors.ts` - Clases de error custom

#### 1.4 Servidor HTTP Básico
- [ ] `src/server.ts` - Crear servidor Express básico
- [ ] `src/app.ts` - Entry point
- [ ] Middleware básico (cors, helmet, json parser)
- [ ] Health check endpoint: `GET /health`

#### 1.5 Endpoint de Prueba (sin DB)
- [ ] `GET /api/status` - Retornar status del servidor
- [ ] `POST /api/echo` - Echo endpoint para probar request/response

#### 1.6 Test E2E Básico
- [ ] Configurar Vitest
- [ ] `tests/e2e/basic.test.ts` - Test health check y status
- [ ] Verificar que servidor arranca y responde

**Validation Gates Fase 1:**
```bash
# Type checking
npx tsc --noEmit

# Linting (si configurado)
npm run lint

# Tests
npm run test

# Dev server
npm run dev
# Verificar: http://localhost:3000/health responde
```

---

### FASE 2: Capa de Interfaces (Ports)
**Objetivo:** Definir todos los contratos sin implementación

**Tiempo estimado:** 1-2 horas

#### 2.1 Interfaces de Repositorios
- [ ] `IUserRepository.ts` - CRUD users
- [ ] `IMembershipRepository.ts` - CRUD memberships
- [ ] `IGroupRepository.ts` - CRUD group states
- [ ] `ICaseRepository.ts` - CRUD cases
- [ ] `INullifierRepository.ts` - CRUD nullifiers

#### 2.2 Interfaces de Providers
- [ ] `IStorageProvider.ts` - upload/download (IPFS)
- [ ] `ISemaphoreProvider.ts` - verify proof, get root, add member

#### 2.3 Repositorios In-Memory (para testing)
- [ ] `InMemoryUserRepository.ts`
- [ ] `InMemoryMembershipRepository.ts`
- [ ] `InMemoryGroupRepository.ts`
- [ ] `InMemoryCaseRepository.ts`
- [ ] `InMemoryNullifierRepository.ts`

**Validation Gates Fase 2:**
```bash
npx tsc --noEmit
npm run test
```

---

### FASE 3: Servicios de Negocio
**Objetivo:** Lógica de negocio usando interfaces (sin implementación real)

**Tiempo estimado:** 3-4 horas

#### 3.1 UserService
- [ ] `enrollRequest(commitment)` - Guardar pending
- [ ] `approveUser(userId, role)` - Aprobar y agregar a grupo
- [ ] `getPendingUsers()` - Listar pending

#### 3.2 GroupService
- [ ] `getGroupRoot(role)` - Obtener root actual
- [ ] `addMemberToGroup(role, commitment)` - Agregar miembro
- [ ] `getGroupMembers(role)` - Listar commitments

#### 3.3 ReportService
- [ ] `submitReport(dto)` - Verificar proof y guardar
- [ ] `listReports(proof, role)` - Listar para reviewer/admin
- [ ] `assignCase(caseId, reviewerId)` - Asignar caso
- [ ] `closeCase(caseId, resolution, note)` - Cerrar caso

#### 3.4 ProofService
- [ ] `verifyProof(proof, root, nullifier, scope, signal, depth)` - Wrapper de Semaphore
- [ ] `checkNullifier(hash, scope)` - Verificar si ya usado

#### 3.5 Controllers
- [ ] `EnrollController` - Usa UserService
- [ ] `ReportController` - Usa ReportService
- [ ] `AdminController` - Usa UserService
- [ ] `GroupController` - Usa GroupService

#### 3.6 Routes
- [ ] `enroll.routes.ts` - POST /enroll/request
- [ ] `admin.routes.ts` - POST /admin/approve, GET /admin/pending
- [ ] `report.routes.ts` - POST /report, GET /reports
- [ ] `group.routes.ts` - GET /group/root/:role, GET /group/members/:role

#### 3.7 Tests con In-Memory
- [ ] `tests/unit/services/UserService.test.ts`
- [ ] `tests/unit/services/ReportService.test.ts`
- [ ] `tests/e2e/enrollment.test.ts` - Flujo completo con in-memory

**Validation Gates Fase 3:**
```bash
npx tsc --noEmit
npm run test
npm run dev
# Probar endpoints manualmente con Postman/curl
```

---

### FASE 4: Infraestructura (Adapters Reales)
**Objetivo:** Implementaciones concretas con MongoDB e IPFS

**Tiempo estimado:** 4-5 horas

#### 4.1 MongoDB Setup
- [ ] `infrastructure/database/mongodb.ts` - Connection
- [ ] Mongoose models para todas las entidades
- [ ] Índices necesarios (nullifier hash + scope único)

#### 4.2 Repositorios MongoDB
- [ ] `MongoUserRepository.ts` implements `IUserRepository`
- [ ] `MongoMembershipRepository.ts`
- [ ] `MongoGroupRepository.ts`
- [ ] `MongoCaseRepository.ts`
- [ ] `MongoNullifierRepository.ts`

#### 4.3 IPFS Provider
- [ ] `IPFSStorageProvider.ts` implements `IStorageProvider`
- [ ] `upload(content)` → retorna CID
- [ ] `download(cid)` → retorna content

#### 4.4 Semaphore Provider
- [ ] `SemaphoreProvider.ts` implements `ISemaphoreProvider`
- [ ] Wrapper de `@semaphore-protocol/proof` verifyProof
- [ ] Gestión de grupos (crear, agregar miembros, obtener root)

#### 4.5 Dependency Injection
- [ ] `src/app.ts` - Configurar DI container
- [ ] Inyectar implementaciones reales en controllers
- [ ] Permitir switch entre in-memory y real (env var)

#### 4.6 Tests con MongoDB
- [ ] Setup MongoDB test database
- [ ] `tests/e2e/enrollment-mongo.test.ts`
- [ ] `tests/e2e/report-mongo.test.ts`

**Validation Gates Fase 4:**
```bash
# Start MongoDB (Docker)
docker run -d -p 27017:27017 mongo

# Type check
npx tsc --noEmit

# Tests
npm run test

# Dev server con MongoDB
npm run dev
# Probar flujos completos
```

---

### FASE 5: Integración Semaphore Completa
**Objetivo:** Verificación real de pruebas ZK end-to-end

**Tiempo estimado:** 3-4 horas

#### 5.1 Endpoint Completo: Enrollment
- [ ] POST /enroll/request - Guardar commitment pending
- [ ] POST /admin/approve - Agregar a grupo Semaphore real
- [ ] GET /group/root/:role - Retornar root actualizado

#### 5.2 Endpoint Completo: Report
- [ ] POST /report - Verificar prueba ZK real
- [ ] Verificar merkle root es actual
- [ ] Verificar nullifier no usado
- [ ] Guardar caso y nullifier

#### 5.3 Endpoint Completo: List Reports
- [ ] GET /reports - Requiere proof de Reviewer/Admin
- [ ] Verificar proof antes de retornar casos

#### 5.4 Endpoints Admin
- [ ] GET /admin/pending - Listar usuarios pending
- [ ] POST /admin/approve - Aprobar usuario
- [ ] POST /admin/users/:id/role - Cambiar rol

#### 5.5 Middlewares
- [ ] `validateProof.ts` - Middleware para validar pruebas
- [ ] `errorHandler.ts` - Manejo global de errores
- [ ] `validateRequest.ts` - Validación de DTOs

#### 5.6 Test E2E Completo
- [ ] `tests/e2e/full-flow.test.ts`:
  1. Admin crea grupos iniciales
  2. Usuario solicita enroll
  3. Admin aprueba
  4. Usuario crea identidad y genera proof
  5. Usuario envía report con proof válida
  6. Backend verifica y guarda
  7. Reviewer genera proof y lista reports
  8. Reviewer asigna y cierra caso

**Validation Gates Fase 5:**
```bash
# Full test suite
npm run test

# Type checking
npx tsc --noEmit

# Build
npm run build

# Dev server
npm run dev

# E2E manual testing
# Usar scripts de test o Postman collection
```

---

### FASE 6: Optimizaciones y Producción
**Objetivo:** API lista para deploy

**Tiempo estimado:** 2-3 horas

#### 6.1 Performance
- [ ] Índices MongoDB optimizados
- [ ] Cache de group roots (Redis o in-memory)
- [ ] Rate limiting por IP

#### 6.2 Security
- [ ] Helmet configurado apropiadamente
- [ ] CORS configurado para dominio específico
- [ ] Input sanitization
- [ ] Rate limiting agresivo en endpoints sensibles

#### 6.3 Logging y Monitoring
- [ ] Winston logging estructurado
- [ ] Request logging middleware
- [ ] Error logging con contexto

#### 6.4 Documentación
- [ ] README.md con setup instructions
- [ ] API documentation (Swagger/OpenAPI opcional)
- [ ] Environment variables documented

#### 6.5 Docker
- [ ] Dockerfile
- [ ] docker-compose.yml (API + MongoDB + IPFS)

**Validation Gates Fase 6:**
```bash
# Build production
npm run build
node dist/server.js

# Docker
docker-compose up
# Verificar que todo funciona
```

## 5. Validation Gates

### Pre-Implementation
```bash
# Verificar estructura de proyecto está clara
cat research/buchon_mvp.md
cat research/libraries/semaphore/aplicacion-buchon.md
```

### Durante Implementation (por fase)
```bash
# Type checking continuo
npx tsc --noEmit --watch

# Tests en watch mode
npm run test:watch

# Dev server
npm run dev
```

### Post-Implementation
```bash
# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Full test suite
npm run test

# E2E tests
npm run test:e2e

# Build
npm run build

# Start production
NODE_ENV=production node dist/server.js
```

### Criterios de Éxito
- [ ] Todos los validation gates pasan
- [ ] No hay errores de TypeScript
- [ ] Coverage de tests > 80%
- [ ] Test E2E completo pasa (enrollment → report → review)
- [ ] API responde correctamente a todos los endpoints
- [ ] Verificación de pruebas ZK funciona
- [ ] Nullifiers previenen doble-signaling
- [ ] MongoDB persiste correctamente
- [ ] IPFS almacena y recupera payloads

## 6. Consideraciones Especiales

### Semaphore Integration
- Depth del Merkle tree debe ser consistente (20 por defecto)
- BigInt debe convertirse a string para JSON
- Grupos deben recrearse desde miembros almacenados
- Roots deben publicarse después de cada cambio de membresía

### MongoDB
- Índice único en `nullifiers.hash + nullifiers.scope`
- Índice en `memberships.role + memberships.status`
- Índice en `cases.state`

### IPFS
- Timeout apropiado (30s)
- Retry logic para uploads fallidos
- Validar CID format

### Security
- NUNCA retornar stack traces al cliente
- NUNCA logear pruebas completas (pueden ser grandes)
- SIEMPRE validar inputs antes de procesar
- Rate limiting en todos los endpoints

## 7. Dependencias

### Nuevas Dependencias
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "@semaphore-protocol/group": "^4.0.3",
    "@semaphore-protocol/proof": "^4.0.3",
    "ipfs-http-client": "^60.0.0",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "winston": "^3.11.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.0",
    "typescript": "^5.3.2",
    "tsx": "^4.7.0",
    "vitest": "^1.0.4",
    "supertest": "^6.3.3",
    "@types/supertest": "^6.0.2"
  }
}
```

### Infraestructura Externa
- MongoDB (local o MongoDB Atlas)
- IPFS node (local o Infura/Pinata)

## 8. Rollback Plan

En caso de problemas:
```bash
# Revertir a fase anterior
git checkout <commit-fase-anterior>

# O revertir archivos específicos
git checkout HEAD -- src/

# Usar implementaciones in-memory si infra falla
export USE_IN_MEMORY=true
npm run dev
```

## 9. Documentación

### Crear
- [ ] `backend/README.md` - Setup y arquitectura
- [ ] `backend/API.md` - Documentación de endpoints
- [ ] `backend/.env.example` - Variables de entorno
- [ ] Comentarios JSDoc en interfaces públicas

### Actualizar
- [ ] `PROJECT_OVERVIEW.md` - Agregar info de backend
- [ ] `research/architecture/current-state.md` - Documentar arquitectura implementada

## 10. Notas Adicionales

### Arquitectura Hexagonal (Ports & Adapters)
Este patrón nos da:
- **Testabilidad**: Services se testean con mocks
- **Flexibilidad**: Cambiar de MongoDB a PostgreSQL solo requiere nuevo adapter
- **Claridad**: Lógica de negocio separada de detalles técnicos

### Order de Implementación
1. Interfaces primero (contracts)
2. In-memory implementations (para testing rápido)
3. Services usando interfaces
4. Implementaciones reales (MongoDB, IPFS)
5. DI container que conecta todo

### Testing Strategy
- **Unit tests**: Services con mocks
- **Integration tests**: Repositories con MongoDB de test
- **E2E tests**: Flujo completo con servidor real

---

## Meta

### Fase Actual
**FASE 1: Setup y Estructura Base** ← EMPEZAR AQUÍ

### Próximos Pasos Inmediatos
1. Crear carpeta `backend/`
2. Inicializar npm y TypeScript
3. Crear estructura de carpetas completa
4. Implementar servidor básico con health check
5. Test E2E básico

### Historial de Cambios
- 2025-10-05: Creación inicial del PRP

### Referencias Rápidas
- Arquitectura completa: `research/buchon_mvp.md`
- Semaphore backend: `research/libraries/semaphore/aplicacion-buchon.md`
- Conceptos Semaphore: `research/libraries/semaphore/conceptos-fundamentales.md`
- Error handling: `research/patterns/error-handling.md`
