# PRP: [Nombre del Feature]

**Fecha de Creación:** [YYYY-MM-DD]  
**Autor:** [Nombre]  
**Status:** [Draft / In Progress / Completed]  
**Confianza de Implementación:** [1-10]/10

## 1. Overview

### Descripción del Feature
[Descripción breve y clara del feature a implementar]

### Objetivos
- [ ] Objetivo 1
- [ ] Objetivo 2
- [ ] Objetivo 3

### Contexto Arquitectónico
**Referencia:** `PROJECT_OVERVIEW.md` - [Sección relevante]

[Cómo este feature encaja en la arquitectura existente]

## 2. Investigación y Referencias

### Investigación Consolidada
**Archivo Principal:** `research/features/[feature-name].md`

### Research Files Relevantes
- `research/architecture/[archivo].md` - [Descripción]
- `research/patterns/[archivo].md` - [Descripción]
- `research/libraries/[lib]/[archivo].md` - [Descripción]

### Patrones del Codebase a Seguir
1. **[Patrón 1]**: `path/to/file.ts` (líneas X-Y)
   - Descripción de qué seguir de este patrón
   
2. **[Patrón 2]**: `path/to/file.ts` (líneas X-Y)
   - Descripción de qué seguir de este patrón

### Documentación Externa
- [Librería/Herramienta 1](url) - Sección específica
- [Librería/Herramienta 2](url) - Sección específica

### Gotchas y Consideraciones
- [ ] Gotcha 1 documentado en `research/...`
- [ ] Gotcha 2 documentado en `research/...`

## 3. Diseño Técnico

### Flujo de Datos
```
[Request] → [API Route] → [Backend Service] 
         ↓
[Data Fetching Layer] → [State Management] → [UI Components]
```

### Componentes Principales

#### 3.1 API Routes
**Archivo:** `path/to/api/route.ts`
```typescript
// Definir endpoints necesarios
```

**Patrón a Seguir:** `[archivo-ejemplo]` en `PROJECT_OVERVIEW.md`

#### 3.2 Data Fetching
**Archivo:** `path/to/hooks/useFeature.ts`
```typescript
// Definir custom hooks
```

**Patrón a Seguir:** `research/patterns/data-fetching.md`

#### 3.3 State Management
**Archivo:** `path/to/stores/featureStore.ts`
```typescript
// Definir store
```

**Patrón a Seguir:** Stores existentes en `PROJECT_OVERVIEW.md`

#### 3.4 UI Components
**Archivo:** `path/to/components/Feature.tsx`
```typescript
// Definir componentes
```

**Patrón a Seguir:** `research/ui-components/patterns.md`

### TypeScript Types
**Archivo:** `path/to/types/feature.ts`
```typescript
// Exportar todas las interfaces y tipos necesarios

export interface FeatureData {
  // ...
}

export type FeatureStatus = 'pending' | 'active' | 'completed';

// etc.
```

### Manejo de Errores
**Estrategia:** [Según `PROJECT_OVERVIEW.md`]

```typescript
// Ejemplo de manejo de errores
```

### Loading States
```typescript
// Ejemplo de estados de loading
```

## 4. Plan de Implementación

### Fase 1: Setup y Tipos
- [ ] Crear archivo de tipos TypeScript `types/feature.ts`
- [ ] Definir interfaces para datos del feature
- [ ] Exportar todos los tipos necesarios

### Fase 2: Backend/API
- [ ] Crear API route en `path/to/api/`
- [ ] Implementar validación de requests
- [ ] Implementar manejo de errores
- [ ] Conectar con backend service

### Fase 3: Data Layer
- [ ] Crear custom hook para data fetching
- [ ] Implementar cache strategy
- [ ] Manejar estados de loading y error

### Fase 4: State Management
- [ ] Crear/extender store
- [ ] Definir actions y selectors
- [ ] Integrar con data fetching layer

### Fase 5: UI Components
- [ ] Crear componentes base
- [ ] Implementar theming
- [ ] Añadir loading states
- [ ] Añadir error handling UI

### Fase 6: Testing
- [ ] Tests unitarios para lógica
- [ ] Tests de integración
- [ ] Validación end-to-end

## 5. Validation Gates

### Pre-Implementation
```bash
# Verificar que estructura existe
ls -la [paths-relevantes]
```

### Durante Implementation
```bash
# Type checking continuo
npx tsc --noEmit --watch
```

### Post-Implementation
```bash
# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Tests
npm run test

# Build
npm run build

# Dev server (verificación manual)
npm run dev
```

### Criterios de Éxito
- [ ] Todos los validation gates pasan
- [ ] No hay errores de TypeScript
- [ ] No hay warnings de linter
- [ ] Tests pasan
- [ ] Build exitoso
- [ ] Feature funciona en dev

## 6. Consideraciones Especiales

### Autenticación
[Si aplica: describir cómo se maneja la autenticación según `PROJECT_OVERVIEW.md`]

### Theming
[Si aplica: describir consideraciones de theming]

### Performance
[Consideraciones de performance]

### Accesibilidad
[Consideraciones de a11y]

## 7. Dependencias

### Nuevas Dependencias (si hay)
```json
{
  "dependencies": {
    "package-name": "version"
  }
}
```

### Dependencias Internas
- Depende de: [otros features/módulos]
- Requerido por: [otros features/módulos]

## 8. Rollback Plan

En caso de problemas:
```bash
# Pasos para revertir cambios
git revert [commit-hash]
```

## 9. Documentación

### Actualizar
- [ ] `PROJECT_OVERVIEW.md` - [sección a actualizar]
- [ ] `research/features/[feature-name].md` - [marcar como implementado]
- [ ] README del package correspondiente

### Crear
- [ ] Comentarios en código
- [ ] JSDoc para funciones públicas
- [ ] README del feature si es complejo

## 10. Notas Adicionales

[Cualquier información adicional relevante]

---

## Meta

### Historial de Cambios
- [YYYY-MM-DD] - Creación inicial
- [YYYY-MM-DD] - [Cambio realizado]

### Referencias Rápidas
- Investigación: `research/features/[feature-name].md`
- Arquitectura: `PROJECT_OVERVIEW.md`
- Patrones: `research/patterns/`
