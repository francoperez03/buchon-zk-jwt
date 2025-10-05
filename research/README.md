# Research - Investigación del Proyecto

Esta carpeta contiene toda la investigación y findings relacionados con el proyecto Buchon.

## Propósito

El objetivo de esta carpeta es:
1. **Evitar investigación duplicada** - Revisar aquí primero antes de investigar externamente
2. **Centralizar conocimiento** - Todo el conocimiento del proyecto en un solo lugar
3. **Facilitar contexto a IA** - Proporcionar contexto estructurado para implementaciones
4. **Documentar decisiones** - Mantener historial de por qué se tomaron decisiones

## Estructura

```
research/
├── architecture/           # Decisiones y patrones arquitectónicos
│   └── current-state.md   # Estado actual de la arquitectura
├── libraries/             # Documentación y patrones de librerías
│   ├── [library-name]/
│   │   ├── setup.md
│   │   ├── patterns.md
│   │   └── gotchas.md
├── patterns/              # Patrones de implementación comunes
│   ├── data-fetching.md
│   ├── state-management.md
│   ├── error-handling.md
│   └── component-patterns.md
├── features/              # Investigación específica de features
│   └── [feature-name].md
├── authentication/        # Patrones de autenticación
│   └── auth-flow.md
└── ui-components/         # Patrones de componentes UI
    ├── theming.md
    └── component-library.md
```

## Workflow

### 1. Antes de Investigar
- **SIEMPRE** buscar aquí primero
- Revisar carpeta `features/` para features similares
- Revisar `patterns/` para patrones aplicables
- Revisar `libraries/` para docs de librerías

### 2. Durante Investigación
- Guardar findings inmediatamente
- Usar el template de research file (ver abajo)
- Incluir URLs específicas y ejemplos de código
- Documentar gotchas y lecciones aprendidas

### 3. Después de Investigar
- Consolidar findings en `features/[feature-name].md`
- Actualizar archivos existentes si es relevante
- Referenciar en el PRP correspondiente

## Template de Research File

```markdown
# [Nombre del Topic]

**Última Actualización:** YYYY-MM-DD  
**Autor:** [Tu nombre]

## Resumen
Breve overview de los findings (2-3 líneas)

## Puntos Clave
- Finding importante 1
- Finding importante 2
- Finding importante 3

## Documentación Links
- [Nombre del recurso](URL) - Descripción de qué es útil
- [Otro recurso](URL) - Por qué es relevante

## Ejemplos de Código
```{language}
// Código relevante con comentarios explicativos
```

## Patrones Identificados

### Patrón 1: [Nombre]
Descripción del patrón y cuándo usarlo

### Patrón 2: [Nombre]
Descripción del patrón y cuándo usarlo

## Gotchas y Pitfalls
- Problema común 1 y cómo evitarlo
- Problema común 2 y cómo evitarlo

## Mejores Prácticas
- Práctica 1
- Práctica 2

## Aplicación a Buchon
Cómo estos findings aplican específicamente a nuestro proyecto

## Referencias Cruzadas
- Ver también: `research/[otra-carpeta]/[otro-archivo].md`
- Relacionado con: `research/[carpeta]/[archivo].md`

## Notas Adicionales
Cualquier información extra relevante

---
## Historial de Cambios
- YYYY-MM-DD: Creación inicial
- YYYY-MM-DD: Agregado [cambio]
```

## Mejores Prácticas

### Do's ✓
- ✓ Revisar research existente ANTES de investigar externamente
- ✓ Actualizar archivos existentes con nueva información
- ✓ Incluir URLs específicas (no solo dominios)
- ✓ Documentar versiones de librerías
- ✓ Incluir ejemplos de código comentados
- ✓ Agregar referencias cruzadas a otros research files
- ✓ Mantener archivos organizados por tema

### Don'ts ✗
- ✗ No duplicar investigación existente
- ✗ No guardar findings sin estructura
- ✗ No omitir URLs de documentación
- ✗ No dejar findings sin consolidar
- ✗ No ignorar versiones de librerías
- ✗ No crear archivos sin seguir estructura

## Mantenimiento

### Revisar Regularmente
- Actualizar cuando cambian versiones de librerías
- Archivar findings obsoletos (mover a `research/archive/`)
- Consolidar findings similares
- Actualizar referencias cruzadas

### Cuando Archivar
Mover a `research/archive/` cuando:
- La librería/herramienta ya no se usa
- El patrón fue reemplazado por uno mejor
- La información está desactualizada y no se puede actualizar

## Contribuir

Cualquiera en el equipo puede:
1. Agregar nuevos research files
2. Actualizar existentes
3. Sugerir mejor organización
4. Documentar nuevos findings

**Recuerda:** Esta carpeta es un recurso vivo. Manténla actualizada.
