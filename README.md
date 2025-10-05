# Buchon

[Descripción breve del proyecto]

## Getting Started

[Instrucciones para iniciar el proyecto]

## Documentación

### Para Desarrolladores
- **[PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)** - Overview completo del proyecto, arquitectura y convenciones
- **[.cursorrules](./.cursorrules)** - Reglas y guías para trabajar con Cursor AI
- **[docs/](./docs/)** - Documentación detallada del proyecto

### Sistema PRP (Project Repository Pattern)

Este proyecto usa un sistema de PRPs para gestionar el desarrollo de features de manera estructurada y optimizada para trabajo con IA.

#### Archivos Clave
- **[PRPs/templates/generate-prp.md](./PRPs/templates/generate-prp.md)** - Instrucciones para generar PRPs
- **[PRPs/templates/prp_base.md](./PRPs/templates/prp_base.md)** - Template base para crear PRPs
- **[research/](./research/)** - Investigación y findings del proyecto

#### Workflow con PRPs

1. **Antes de implementar un feature:**
   - Lee `PROJECT_OVERVIEW.md` para contexto
   - Revisa `research/` para investigación existente
   - Busca patrones similares en el codebase

2. **Para features complejos:**
   - Crea un PRP siguiendo `PRPs/templates/generate-prp.md`
   - Documenta investigación en `research/`
   - Consolida findings en `research/features/[feature-name].md`

3. **Durante implementación:**
   - Sigue el PRP paso a paso
   - Ejecuta validation gates regularmente
   - Actualiza documentación según necesario

4. **Después de implementar:**
   - Marca PRP como completado
   - Actualiza `PROJECT_OVERVIEW.md` si es necesario
   - Documenta lecciones aprendidas en `research/`

## Estructura del Proyecto

```
buchon/
├── .cursorrules           # Reglas para Cursor AI
├── PROJECT_OVERVIEW.md    # Overview del proyecto
├── README.md              # Este archivo
├── docs/                  # Documentación adicional
├── packages/              # Monorepo packages
├── PRPs/                  # Project Repository Patterns
│   ├── templates/         # Templates de PRPs
│   └── [feature].md       # PRPs de features
└── research/              # Investigación del proyecto
    ├── architecture/      # Decisiones arquitectónicas
    ├── libraries/         # Docs de librerías
    ├── patterns/          # Patrones comunes
    ├── features/          # Research de features
    └── README.md          # Guía de research
```

## Comandos

[A completar según tu proyecto]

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

## Contribuir

[Guías de contribución]

## License

[Información de licencia]
