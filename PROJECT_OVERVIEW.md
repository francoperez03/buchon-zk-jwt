# Buchon - Project Overview

## Descripción del Proyecto

**Buchon** es una plataforma de whistleblowing (denuncias anónimas) que permite a empleados de una organización reportar hechos de corrupción o irregularidades de forma completamente anónima, utilizando pruebas zero-knowledge (Semaphore).

### Características Clave
- **Anonimato garantizado**: Pruebas criptográficas que no revelan identidad
- **Pertenencia verificable**: Solo miembros aprobados pueden crear denuncias
- **Anti-spam**: Sistema de nullifiers previene abuso (ej: 1 denuncia/día)
- **Gestión de casos**: Reviewers y Admins pueden gestionar denuncias sin conocer identidad
- **Contenido cifrado**: Payloads encriptados almacenados en IPFS/storage

### Documentación Relacionada
- **MVP Spec**: `research/buchon_mvp.md`
- **Semaphore**: `research/libraries/semaphore/`

## Stack Tecnológico

### Frontend
- Framework: **Vite + React** (o Next.js)
- Estado: **React Context** + hooks
- Estilos: **Tailwind CSS**
- ZK: **@semaphore-protocol/*** (identity, group, proof)
- Animaciones: **Framer Motion** (opcional)

### Backend
- Runtime: **Node.js**
- Framework: **Express**
- Base de datos: **MongoDB**
- Storage: **IPFS** para payloads cifrados
- Arquitectura: **DI por interfaces** (ports & adapters)

### Criptografía
- **Semaphore Protocol v4**: Zero-knowledge proofs
- **AES-GCM**: Cifrado de contenido (cliente)
- **Merkle Trees**: Gestión de grupos

### Infraestructura
- Deployment: TBD
- CI/CD: TBD

## Arquitectura

### Flujo de Datos Principal

```
[Usuario] → [Crear Identity] → [Solicitar Enroll] → [Admin Aprueba]
                                                          ↓
                                                   [Agrega a Grupo]
                                                          ↓
                                                  [Publica Root]
                                                          
[Worker] → [Cifrar contenido] → [Generar Proof ZK] → [Enviar Denuncia]
                                                          ↓
                                                  [Backend Verifica]
                                                          ↓
                                                  [Guarda + Nullifier]
                                                          
[Reviewer] → [Generar Proof] → [Listar Denuncias] → [Gestionar Casos]
```

### Roles y Grupos Semaphore

| Rol | Grupo Semaphore | Permisos |
|-----|----------------|----------|
| Worker | `Workers` | Crear denuncias |
| Reviewer | `Reviewers` | Ver y gestionar denuncias |
| Admin | `Admins` | Todo + aprobar usuarios + gestionar roles |

### Patrones de Estado
- **Context Provider**: Gestión de identidades y grupos (similar a ZKWT)
- **localStorage**: Persistencia de seeds (cifrados) y estado local
- **MongoDB**: Persistencia server-side de grupos, casos, nullifiers

### Integración de APIs
- **REST API**: Express endpoints para enroll, reports, admin
- **Semaphore Verification**: Backend verifica pruebas ZK
- **IPFS**: Almacenamiento descentralizado de payloads cifrados
- **Nullifier Anti-Replay**: Base de datos de nullifiers usados

## Convenciones de Código

### Estructura de Carpetas
```
buchon/
├── packages/           # Monorepo packages
├── docs/              # Documentación del proyecto
├── PRPs/              # Project Repository Patterns
├── research/          # Investigación y findings
└── PROJECT_OVERVIEW.md
```

### TypeScript
- Usar tipos explícitos
- Evitar `any`
- Exportar interfaces y tipos

### Componentes
- Nomenclatura: PascalCase
- Archivos: kebab-case o PascalCase
- Props: interfaces exportadas

### Testing
- Framework: [Jest / Vitest / etc.]
- Cobertura mínima: [X%]

## Autenticación
[Describir estrategia de autenticación]

## Theming
[Describir sistema de temas si aplica]

## Deployment
[Describir proceso de deployment]

## Comandos Importantes
```bash
# Desarrollo
npm run dev

# Build
npm run build

# Tests
npm run test

# Linting
npm run lint

# Type checking
npx tsc --noEmit
```

## Contexto Adicional
[Agregar cualquier información relevante para la IA]

---
**Última actualización:** $(date +%Y-%m-%d)
