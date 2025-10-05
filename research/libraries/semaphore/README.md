# Semaphore - Documentación para Buchon

**Última Actualización:** 2025-10-05  
**Fuente:** Análisis de proyecto ZKWT + Documentación oficial

## Índice de Contenidos

Esta carpeta contiene toda la documentación de Semaphore necesaria para implementar Buchon.

### 1. Conceptos Fundamentales
**Archivo:** [`conceptos-fundamentales.md`](./conceptos-fundamentales.md)

**Contenido:**
- ¿Qué es Semaphore?
- Identidad, Grupos, Pruebas ZK
- External Nullifiers y Signals
- Nullifier Hashes
- Flujo completo end-to-end
- Propiedades de seguridad
- Limitaciones y consideraciones

**Cuándo leer:** PRIMERO - Para entender la teoría y conceptos base.

### 2. Implementación Práctica
**Archivo:** [`implementacion-practica.md`](./implementacion-practica.md)

**Contenido:**
- Setup e instalación
- Arquitectura de componentes
- TypeScript types
- Utilidades de storage
- Componentes React completos (Identity, Group, Proof)
- Mejores prácticas de código

**Cuándo leer:** SEGUNDO - Para ver código real y patrones de implementación.

### 3. Patrón Context Provider
**Archivo:** [`patron-context-zkwt.md`](./patron-context-zkwt.md)

**Contenido:**
- Patrón de Context Provider de ZKWT
- Gestión de estado global
- Persistencia con localStorage
- Patterns de conversión BigInt ↔️ String
- Mejoras sugeridas para Buchon

**Cuándo leer:** TERCERO - Para entender el patrón de gestión de estado.

### 4. Aplicación Específica a Buchon
**Archivo:** [`aplicacion-buchon.md`](./aplicacion-buchon.md)

**Contenido:**
- Cómo usar Semaphore en Buchon
- Flujos específicos (enroll, report, review)
- Adaptaciones necesarias
- Integración con backend

**Cuándo leer:** CUARTO - Para implementar en Buchon específicamente.

## Quick Start para IA

Si necesitas implementar algo rápido en Buchon:

1. **Entender qué necesitas:**
   - Identidades anónimas → Lee `conceptos-fundamentales.md` sección "Identity"
   - Grupos de usuarios → Lee `conceptos-fundamentales.md` sección "Groups"
   - Pruebas ZK → Lee `conceptos-fundamentales.md` sección "Proof"
   - Prevenir doble-voto → Lee `conceptos-fundamentales.md` sección "Nullifier Hash"

2. **Ver código de ejemplo:**
   - Crear identidades → `implementacion-practica.md` sección 5
   - Crear grupos → `implementacion-practica.md` sección 6
   - Generar pruebas → `implementacion-practica.md` sección 7
   - Context Provider → `patron-context-zkwt.md` sección 4

3. **Implementar en Buchon:**
   - Ver flujos específicos → `aplicacion-buchon.md`
   - Arquitectura backend → `../../buchon_mvp.md`

## Mapa de Decisiones

```
¿Necesitas crear identidades?
    → conceptos-fundamentales.md (sección Identity)
    → implementacion-practica.md (componente IdentityManager)

¿Necesitas gestionar grupos?
    → conceptos-fundamentales.md (sección Groups)
    → implementacion-practica.md (componente GroupManager)
    → patron-context-zkwt.md (patrón completo)

¿Necesitas generar/verificar pruebas?
    → conceptos-fundamentales.md (sección Proof)
    → implementacion-practica.md (componente ProofGenerator)

¿Necesitas prevenir doble-signaling?
    → conceptos-fundamentales.md (sección External Nullifier)
    → aplicacion-buchon.md (implementación de nullifiers)

¿Necesitas integrar con backend?
    → aplicacion-buchon.md (integración backend)
    → ../../buchon_mvp.md (arquitectura completa)
```

## Dependencias Necesarias

```json
{
  "dependencies": {
    "@semaphore-protocol/identity": "^4.0.3",
    "@semaphore-protocol/group": "^4.0.3",
    "@semaphore-protocol/proof": "^4.0.3"
  }
}
```

## Conceptos Clave (Resumen Rápido)

### Identity (Identidad)
Credencial criptográfica del usuario. Solo el **commitment** es público.

```typescript
import { Identity } from "@semaphore-protocol/identity";
const identity = new Identity();
console.log(identity.commitment); // Público - se puede compartir
```

### Group (Grupo)
Colección de identidades en un Merkle Tree. Tiene un **root** único.

```typescript
import { Group } from "@semaphore-protocol/group";
const group = new Group();
group.addMember(identity.commitment);
console.log(group.root); // Identificador del grupo
```

### Proof (Prueba ZK)
Demuestra pertenencia al grupo sin revelar identidad.

```typescript
import { generateProof } from "@semaphore-protocol/proof";
const proof = await generateProof(identity, group, scope, message);
// Prueba: "Soy miembro del grupo pero no revelaré quién soy"
```

### Nullifier Hash
Hash único que previene doble-signaling en un scope.

```typescript
// Mismo usuario + mismo scope = mismo nullifier hash
// Permite: 1 voto por ronda, 1 reporte por día, etc.
const scope = "voting-round-1"; // Define el contexto
```

## Flujo Básico

```typescript
// 1. Crear identidad
const alice = new Identity();

// 2. Admin crea grupo y agrega a Alice
const group = new Group();
group.addMember(alice.commitment);

// 3. Alice genera prueba anónima
const proof = await generateProof(
  alice,
  group,
  "voting-round-1",  // scope
  "Yes"              // mensaje/voto
);

// 4. Servidor verifica (sin saber que es Alice)
const isValid = await verifyProof(proof, group.depth);
// Servidor solo sabe: "Un miembro válido del grupo votó Yes"
```

## Aplicación a Buchon

En Buchon usaremos Semaphore para:

1. **Workers** (empleados) crean identidades anónimas
2. **Admin** aprueba y los agrega al grupo "Workers"
3. **Workers** crean denuncias anónimas con prueba ZK
4. **Backend** verifica pruebas sin conocer identidad
5. **Nullifiers** previenen spam (ej: 1 denuncia/día)

Ver detalles completos en:
- `aplicacion-buchon.md` - Implementación específica
- `../../buchon_mvp.md` - Arquitectura completa del MVP

## Referencias Externas

### Documentación Oficial
- [Semaphore Docs](https://docs.semaphore.pse.dev/)
- [GitHub](https://github.com/semaphore-protocol/semaphore)
- [Whitepaper](https://semaphore.pse.dev/whitepaper-v1.pdf)

### Proyecto de Referencia
- **ZKWT**: `/Users/francoperez/repos/proyectos-lokos/ZKWT/`
- Implementación completa de Semaphore en React
- Base para los ejemplos de código en esta documentación

### Conceptos Relacionados
- [Zero-Knowledge Proofs](https://en.wikipedia.org/wiki/Zero-knowledge_proof)
- [Merkle Trees](https://en.wikipedia.org/wiki/Merkle_tree)
- [zkSNARKs](https://z.cash/technology/zksnarks/)

## Navegación del Research

```
research/
├── buchon_mvp.md                      # ← Arquitectura completa de Buchon
├── libraries/
│   └── semaphore/                     # ← ESTÁS AQUÍ
│       ├── README.md                  # ← Este archivo
│       ├── conceptos-fundamentales.md # Teoría de Semaphore
│       ├── implementacion-practica.md # Código y ejemplos
│       ├── patron-context-zkwt.md     # Patrón de estado
│       └── aplicacion-buchon.md       # Específico para Buchon
└── patterns/                          # Patrones generales del proyecto
```

## Notas para la IA

Al trabajar con esta documentación:

1. **SIEMPRE** lee `conceptos-fundamentales.md` primero para entender la base
2. **NO** asumas conocimiento previo de Semaphore - está todo documentado aquí
3. **USA** los ejemplos de código de `implementacion-practica.md` como base
4. **ADAPTA** los ejemplos según las necesidades específicas de Buchon
5. **VERIFICA** que las versiones de las librerías coincidan con las documentadas

---

## Historial de Cambios
- 2025-10-05: Creación inicial como índice de documentación Semaphore
