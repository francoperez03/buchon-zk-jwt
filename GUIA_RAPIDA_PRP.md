# Guía Rápida: Sistema PRP para Buchon

Esta guía te explica cómo usar el sistema PRP (Project Repository Pattern) que acabas de configurar.

## ¿Qué es el Sistema PRP?

Es un framework de trabajo que optimiza la colaboración entre humanos e IA al:
1. **Estructurar la investigación** antes de implementar
2. **Documentar decisiones** de manera que la IA pueda consumirlas
3. **Permitir implementaciones en un solo paso** con contexto completo

## Archivos Clave Creados

### 1. `.cursorrules`
**Ubicación:** Raíz del proyecto  
**Propósito:** Cursor AI lee este archivo AUTOMÁTICAMENTE en cada interacción  
**Contiene:** Reglas, patrones y convenciones que yo debo seguir

### 2. `PROJECT_OVERVIEW.md`
**Ubicación:** Raíz del proyecto  
**Propósito:** Contexto arquitectónico del proyecto  
**Acción requerida:** ⚠️ DEBES completarlo con información de tu proyecto

### 3. `PRPs/templates/generate-prp.md`
**Ubicación:** `PRPs/templates/`  
**Propósito:** Instrucciones para que yo genere PRPs  
**Cuándo usar:** Dale este archivo a Cursor cuando quieras que cree un PRP

### 4. `PRPs/templates/prp_base.md`
**Ubicación:** `PRPs/templates/`  
**Propósito:** Template que se usa como base para todos los PRPs  
**Uso:** Yo lo uso automáticamente al crear PRPs

### 5. `research/`
**Ubicación:** Carpeta en raíz  
**Propósito:** Almacenar TODA la investigación del proyecto  
**Estructura:**
```
research/
├── architecture/      # Decisiones arquitectónicas
├── libraries/         # Docs de librerías específicas
├── patterns/          # Patrones de implementación
├── features/          # Investigación de features
├── authentication/    # Patrones de auth
└── ui-components/     # Patrones de UI
```

## Workflow Recomendado

### Para Features Simples (1-2 pasos)
```
Tú: "Agrega un botón de logout en el navbar"
AI: [Implementa directamente sin PRP]
```

### Para Features Complejos (3+ pasos)

#### Paso 1: Crear el PRP
```
Tú: "Crea un PRP para implementar autenticación con JWT"
AI: [Lee PROJECT_OVERVIEW.md]
    [Busca en research/ investigación existente]
    [Investiga si es necesario]
    [Guarda findings en research/]
    [Crea PRP en PRPs/autenticacion-jwt.md]
```

#### Paso 2: Revisar y Ajustar
- Revisa el PRP generado
- Verifica que el contexto sea correcto
- Ajusta si es necesario

#### Paso 3: Implementar
```
Tú: "Implementa el PRP de autenticación JWT"
AI: [Sigue el PRP paso a paso]
    [Ejecuta validation gates]
    [Completa la implementación]
```

## Comandos Útiles para Cursor

### Generar un PRP
```
@PRPs/templates/generate-prp.md crea un PRP para [descripción del feature]
```

### Implementar un PRP existente
```
Implementa el PRP en @PRPs/nombre-del-feature.md
```

### Buscar investigación existente
```
Busca en @research/ información sobre [tema]
```

## Pasos Iniciales CRÍTICOS

### 1. Completa PROJECT_OVERVIEW.md
⚠️ **MUY IMPORTANTE** - Sin esto, la IA no tendrá contexto adecuado

Edita `PROJECT_OVERVIEW.md` y completa:
- Stack tecnológico (frameworks, librerías)
- Arquitectura (cómo fluyen los datos)
- Convenciones de código
- Comandos de tu proyecto

### 2. Agrega Research Inicial (Opcional pero recomendado)

Si ya tienes decisiones tomadas, documéntalas:

```bash
# Ejemplo: Documentar decisión de usar React Query
research/libraries/tanstack-query/setup.md
research/libraries/tanstack-query/patterns.md
```

### 3. Ajusta .cursorrules (Opcional)

Si tienes reglas específicas de tu equipo, agrégalas a `.cursorrules`

## Ejemplos de Uso

### Ejemplo 1: Feature Simple (sin PRP)
```
Tú: "Agrega un componente Button con variants primary y secondary"
AI: [Crea el componente directamente]
```

### Ejemplo 2: Feature Complejo (con PRP)
```
Tú: "@PRPs/templates/generate-prp.md crea un PRP para sistema de 
     autenticación con OAuth2, Google y GitHub, con refresh tokens"

AI: 1. Leo PROJECT_OVERVIEW.md
    2. Busco en research/authentication/
    3. Investigo OAuth2 patterns
    4. Guardo findings en research/
    5. Creo PRP detallado en PRPs/oauth2-auth.md

Tú: [Revisas el PRP]
    "Perfecto, impleméntalo"

AI: [Sigue el PRP paso a paso]
    [Ejecuta validation gates]
    [Implementa todo el sistema]
```

## Ventajas del Sistema

### 1. Contexto Persistente
- La investigación se guarda en `research/`
- No se duplica trabajo
- Decisiones documentadas

### 2. Implementaciones Más Precisas
- La IA tiene TODO el contexto necesario
- Sigue patrones establecidos
- Menos iteraciones

### 3. Onboarding Más Rápido
- Nuevos desarrolladores leen `PROJECT_OVERVIEW.md`
- La IA lee lo mismo
- Todos trabajan con el mismo contexto

### 4. Documentación Automática
- Los PRPs sirven como documentación
- La investigación queda guardada
- Fácil de auditar decisiones

## Mejores Prácticas

### ✓ Do's
- ✓ Siempre completa PROJECT_OVERVIEW.md primero
- ✓ Usa PRPs para features complejos
- ✓ Guarda research para evitar duplicación
- ✓ Actualiza documentación cuando cambies arquitectura
- ✓ Revisa PRPs generados antes de implementar

### ✗ Don'ts
- ✗ No uses PRPs para cambios triviales
- ✗ No omitas PROJECT_OVERVIEW.md
- ✗ No ignores research existente
- ✗ No olvides validation gates
- ✗ No dejes PRPs desactualizados

## Troubleshooting

### "La IA no sigue mis convenciones"
→ Verifica que estén documentadas en `.cursorrules` y `PROJECT_OVERVIEW.md`

### "La IA no encuentra mi research"
→ Asegúrate de que los archivos estén en la estructura correcta de `research/`

### "Los PRPs son muy genéricos"
→ Completa PROJECT_OVERVIEW.md con más detalles específicos de tu proyecto

### "La implementación falló en validation gates"
→ Revisa que los comandos en el PRP coincidan con tu proyecto

## Próximos Pasos

1. **Ahora mismo:** Completa `PROJECT_OVERVIEW.md`
2. **Hoy:** Prueba crear tu primer PRP para un feature real
3. **Esta semana:** Documenta decisiones arquitectónicas en `research/architecture/`
4. **Próximo sprint:** Documenta patrones comunes en `research/patterns/`

## Recursos Adicionales

- [Gist original de Luciano Lupo](https://gist.github.com/LucianoLupo/093c9970d5ae8de5fc1136edf7938f94)
- `research/README.md` - Guía detallada de la carpeta research
- `PRPs/templates/generate-prp.md` - Instrucciones completas para PRPs

## Preguntas Frecuentes

**P: ¿Necesito crear PRPs para todo?**  
R: No, solo para features complejos (3+ pasos) o cuando necesites documentar investigación.

**P: ¿Puedo modificar los templates?**  
R: Sí, están diseñados para ser adaptados a tu proyecto específico.

**P: ¿Qué hago si mi proyecto ya está avanzado?**  
R: Completa PROJECT_OVERVIEW.md con lo que tienes, y ve agregando research gradualmente.

**P: ¿La IA siempre seguirá estos archivos?**  
R: `.cursorrules` se lee automáticamente. Los demás debes mencionarlos con @ o pedirle que los lea.

---

**Última actualización:** 2025-10-05

¿Tienes dudas? Pregúntale a Cursor: "Explícame cómo usar el sistema PRP"
