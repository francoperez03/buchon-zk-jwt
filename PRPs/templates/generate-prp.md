# Crear PRP

## Feature file: $ARGUMENTS

Generar un PRP completo para implementación de features con investigación exhaustiva. Asegurar que el contexto se pasa al agente IA para permitir auto-validación y refinamiento iterativo. Leer primero el archivo de feature para entender qué necesita crearse, cómo ayudan los ejemplos proporcionados, y otras consideraciones.

El agente IA solo obtiene el contexto que estás agregando al PRP y datos de entrenamiento. Asumir que el agente IA tiene acceso al codebase y el mismo conocimiento que tú, por lo que es importante que tus findings de investigación estén incluidos o referenciados en el PRP. El Agente tiene capacidades de Websearch, así que pasa URLs a documentación y ejemplos.

## PASO OBLIGATORIO INICIAL

**SIEMPRE** leer y referenciar `PROJECT_OVERVIEW.md` para entender:

* Arquitectura del proyecto y stack tecnológico
* Patrones de manejo de estado
* Patrones de integración de API
* Convenciones de theming y componentes
* Flujo de autenticación
* Fases de implementación existentes y patrones

## Proceso de Investigación

### Gestión de Investigación

* **SIEMPRE** revisar carpeta `research/` primero antes de hacer investigación externa
* Guardar todos los findings en archivos markdown estructurados en carpeta `research/`
* Referenciar archivos de investigación existentes cuando estén disponibles para evitar duplicación
* Actualizar archivos de investigación con nuevos findings cuando sea relevante

### Estructura de Carpeta Research

```
research/
├── architecture/           # Patrones de arquitectura del proyecto
├── libraries/             # Documentación y patrones específicos de librerías
│   ├── nextjs/
│   ├── react/
│   ├── vue/
│   └── [otras-libs]/
├── patterns/              # Patrones de implementación comunes
├── features/              # Investigación específica de features
├── authentication/        # Patrones de auth
└── ui-components/         # Patrones de componentes y theming
```

### Pasos de Investigación

1. **Revisar Investigación Existente** (PASO OBLIGATORIO INICIAL)
   * Buscar en carpeta `research/` findings relevantes existentes
   * Revisar `research/features/` para implementaciones de features similares
   * Revisar `research/patterns/` para patrones aplicables
   * Mirar en `research/libraries/` para documentación de librerías relevantes
   * Notar gaps en investigación existente para nueva investigación enfocada

2. **Revisión de Arquitectura del Proyecto** (OBLIGATORIO)
   * Leer PROJECT_OVERVIEW.md para contexto arquitectónico
   * Guardar insights arquitectónicos en `research/architecture/current-state.md`
   * Identificar cómo el feature encaja en el sistema existente
   * Respetar patrones de flujo de datos establecidos
   * Verificar requisitos de autenticación y contexto de usuario
   * Verificar requisitos de theming y customización

3. **Análisis de Codebase**
   * Buscar features/patrones similares en el codebase
   * Guardar patrones en `research/patterns/{pattern-name}.md`
   * Identificar rutas API y servicios existentes para seguir como patrones
   * Revisar stores existentes para patrones de manejo de estado
   * Revisar hooks de data fetching para patrones
   * Notar convenciones existentes (componentes, patrones TypeScript)
   * Revisar patrones de testing para approach de validación

4. **Investigación de Documentación**
   * Revisar archivos existentes en `research/libraries/` antes de búsqueda externa
   * Revisar CLAUDE.md para instrucciones específicas del proyecto
   * Buscar documentación relevante en directorio docs/ si existe
   * Actualizar `research/libraries/{library}/` con nuevos findings
   * Incluir URLs específicas a secciones de documentación

5. **Investigación Externa** (Solo después de revisar investigación existente)
   * Buscar features/patrones similares online SOLO si no están en carpeta research
   * Guardar findings en subcarpeta apropiada de `research/`
   * Documentación de librerías (incluir URLs específicas)
   * Ejemplos de implementación (GitHub/StackOverflow/blogs)
   * Mejores prácticas y problemas comunes
   
   **Formato**: Guardar como `research/{category}/{topic}.md` con:
   ```markdown
   # Investigación de {Topic}
   
   ## Resumen
   Breve overview de findings
   
   ## Puntos Clave
   - Findings importantes
   - Patrones relevantes
   - Mejores prácticas
   
   ## Links de Documentación
   - [Link 1](url) - Descripción
   - [Link 2](url) - Descripción
   
   ## Ejemplos de Código
   ```{language}
   // Ejemplos de código relevantes
   ```
   
   ## Notas de Implementación
   * Específico a nuestro proyecto
   * Consideraciones de integración
   
   ## Última Actualización
   {Fecha}
   ```

6. **Consolidación de Investigación**
   * Crear archivo de investigación específico del feature: `research/features/{feature-name}.md`
   * Consolidar todos los findings relevantes de diferentes archivos de investigación
   * Incluir referencias cruzadas a otros archivos de investigación
   * Destacar gaps que necesitan clarificación del usuario

7. **Clarificación del Usuario** (si es necesario)
   * ¿Patrones específicos a seguir y dónde encontrarlos?
   * ¿Requisitos de integración y dónde encontrarlos?
   * ¿Endpoints de API y requisitos de flujo de datos?

## Generación de PRP

Usando PRPs/templates/prp_base.md como template:

### Contexto Crítico a Incluir y pasar al agente IA como parte del PRP

* **Findings de Investigación**: Referenciar archivos de investigación relevantes de carpeta `research/` con paths directos
* **Project Overview**: Referencia a PROJECT_OVERVIEW.md para contexto arquitectónico
* **Patrones de Flujo de Datos**: Integración de rutas API y patrones de manejo de estado
* **Manejo de Estado**: Stores existentes y cómo extenderlos
* **Integración de API**: Patrones de rutas API y integración con backend
* **Contexto de Autenticación**: Patrones de conexión y autenticación
* **Documentación**: URLs con secciones específicas de archivos de investigación
* **Ejemplos de Código**: Snippets reales de patrones existentes en codebase y archivos de investigación
* **Requisitos de Theming**: Consideraciones de customización
* **Patrones de Componentes**: Ejemplos de integración de componentes de investigación
* **Gotchas**: Peculiaridades de librerías, issues de versiones, consideraciones de archivos de investigación
* **Investigación de Feature**: Link a archivo consolidado `research/features/{feature-name}.md`

### Blueprint de Implementación

* Empezar con overview arquitectónico mostrando flujo de datos
* Referenciar archivos reales para patrones establecidos (stores, hooks, rutas API, componentes)
* Seguir patrones de integración de manejo de estado existentes
* Respetar requisitos de autenticación y contexto de usuario
* Incluir estrategia de manejo de errores siguiendo patrones existentes
* Considerar requisitos de theming
* Listar tareas a completar para cumplir el PRP en el orden que deben completarse
* Asegurar que los tipos TypeScript estén correctamente definidos y exportados

### Validation Gates (Deben ser Ejecutables)

```bash
# TypeScript type checking
npx tsc --noEmit

# ESLint checking
npm run lint

# Build verification
npm run build

# Development server start (verificación opcional)
npm run dev
```

### Cumplimiento de Arquitectura Requerido

* Sigue flujo de datos establecido
* Usa patrones de autenticación existentes
* Implementa tipos TypeScript apropiados con exports
* Integra con stores existentes o crea nuevos siguiendo patrones
* Usa componentes con soporte apropiado de theming
* Sigue requisitos de customización
* Incluye manejo apropiado de errores y estados de loading
* Respeta patrones de integración de API existentes

*** CRÍTICO DESPUÉS DE INVESTIGAR Y EXPLORAR EL CODEBASE ANTES DE EMPEZAR A ESCRIBIR EL PRP ***

*** PIENSA BIEN SOBRE EL PRP Y PLANEA TU APPROACH LUEGO EMPIEZA A ESCRIBIR EL PRP ***

## Output

Guardar como: `PRPs/{feature-name}.md`

## Checklist de Calidad

* **Carpeta research revisada primero** - Investigación existente revisada antes de búsquedas externas
* **Findings de investigación guardados** - Todos los nuevos findings guardados en archivos estructurados de `research/`
* **Investigación de feature consolidada** - `research/features/{feature-name}.md` creado con todos los findings relevantes
* PROJECT_OVERVIEW.md referenciado y contexto arquitectónico proporcionado
* Patrones de flujo de datos claramente documentados
* Stores existentes y patrones de manejo de estado identificados de investigación
* Requisitos de autenticación y contexto de usuario abordados
* Requisitos de theming y customización considerados
* Patrones de componentes referenciados de archivos de investigación
* Patrones de integración de API documentados
* Tipos y patrones TypeScript establecidos
* Validation gates son ejecutables por IA
* Referencias a patrones existentes en codebase con ejemplos de archivos específicos
* **Archivos de investigación referenciados en PRP** - Paths directos a investigación relevante incluidos
* Path de implementación claro siguiendo arquitectura establecida
* Manejo de errores y estados de loading documentados
* Todas las URLs de documentación externa necesarias incluidas y guardadas en archivos de investigación

Calificar el PRP en escala de 1-10 (nivel de confianza para tener éxito en implementación de un solo paso usando claude codes)

Recuerda: El objetivo es éxito de implementación en un paso a través de contexto comprehensivo que respeta la arquitectura establecida, patrones de manejo de estado, y requisitos de integración.
