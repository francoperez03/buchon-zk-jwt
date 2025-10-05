# Semaphore - Conceptos Fundamentales

**Última Actualización:** 2025-10-05  
**Autor:** Análisis de proyecto ZKWT  
**Versión Referencia:** @semaphore-protocol/identity v4.x

## Resumen

Semaphore es un protocolo de privacidad que permite a los usuarios probar su pertenencia a un grupo y enviar señales (votos, mensajes, endosos) sin revelar su identidad específica. Usa pruebas zero-knowledge (ZK) para garantizar anonimato mientras mantiene accountability mediante nullifiers.

## Puntos Clave

- **Identidad anónima**: Cada usuario genera una identidad Semaphore (par de claves criptográficas)
- **Grupos con Merkle Trees**: Las identidades se organizan en grupos usando árboles de Merkle
- **Pruebas ZK**: Los usuarios pueden probar pertenencia al grupo sin revelar su identidad
- **Nullifiers**: Previenen doble-gasto/doble-voto manteniendo anonimato
- **Signal**: Mensaje o acción que se quiere realizar de forma anónima

## Conceptos Clave

### 1. Identity (Identidad)

Una identidad Semaphore es la credencial criptográfica del usuario.

```typescript
import { Identity } from "@semaphore-protocol/identity";

// Crear nueva identidad (genera claves aleatorias)
const identity = new Identity();

// O desde un seed/string para recuperación
const identityFromSeed = new Identity("mi-seed-secreto");

// Componentes de la identidad
console.log(identity.commitment);     // Identificador público (se puede compartir)
console.log(identity.nullifier);      // Clave privada (NUNCA compartir)
console.log(identity.trapdoor);       // Parte de la clave privada (NUNCA compartir)
```

**Componentes:**
- **Commitment**: Identificador público derivado de la clave privada. Es lo que se agrega al grupo.
- **Nullifier**: Parte de la clave privada usada para generar nullifier hashes únicos
- **Trapdoor**: Otra parte de la clave privada

**⚠️ IMPORTANTE**: Solo el commitment es público. Nullifier y trapdoor deben mantenerse secretos.

### 2. Group (Grupo)

Un grupo es una colección de identidades organizadas en un Merkle Tree.

```typescript
import { Group } from "@semaphore-protocol/group";

// Crear un nuevo grupo
const group = new Group();

// Agregar miembros (commitments)
group.addMember(identity1.commitment);
group.addMember(identity2.commitment);
group.addMember(identity3.commitment);

// Propiedades del grupo
console.log(group.root);           // Merkle root (identificador único del grupo)
console.log(group.depth);          // Profundidad del árbol
console.log(group.members);        // Array de commitments
console.log(group.size);           // Número de miembros
```

**Merkle Tree:**
- Estructura de datos que permite verificación eficiente de pertenencia
- El **root** representa todo el grupo de forma compacta
- Cambiar cualquier miembro cambia el root
- Permite pruebas de pertenencia sin revelar qué miembro específico eres

### 3. Proof (Prueba Zero-Knowledge)

Una prueba ZK que demuestra pertenencia a un grupo sin revelar identidad.

```typescript
import { generateProof } from "@semaphore-protocol/proof";

// Generar una prueba
const proof = await generateProof(
  identity,              // Tu identidad privada
  group,                 // El grupo al que perteneces
  externalNullifier,     // Scope de la acción
  signal                 // El mensaje/acción que quieres enviar
);

// La prueba contiene:
// - proof: datos criptográficos de la prueba ZK
// - merkleRoot: root del grupo (para verificar)
// - nullifierHash: hash único para este scope
// - signal: el mensaje enviado
```

**Componentes de la Prueba:**

1. **Proof**: Datos criptográficos que demuestran conocimiento del secreto
2. **Merkle Root**: Root del grupo al momento de generar la prueba
3. **Nullifier Hash**: Hash único derivado de identidad + externalNullifier
4. **Signal**: El mensaje o acción que se está realizando

### 4. External Nullifier (Scope)

Define el contexto o alcance de una acción. Permite limitar acciones (ej: 1 voto por ronda).

```typescript
// Diferentes contextos generan diferentes nullifier hashes
const votingRound1 = "voting-round-1";
const votingRound2 = "voting-round-2";
const poll123 = "poll-123";

// Mismo usuario, diferente scope = diferentes nullifier hashes
// Esto permite 1 voto por ronda, pero votos en múltiples rondas
```

**Uso común:**
- Votaciones: `"voting-round-X"` - permite 1 voto por ronda
- Encuestas: `"poll-ID"` - permite 1 respuesta por encuesta
- Claims: `"airdrop-campaign-Y"` - permite 1 claim por campaña
- Denuncias (Buchon): `"org:reports:YYYYMMDD"` - permite 1 denuncia por día

### 5. Signal (Señal/Mensaje)

El mensaje o acción que se quiere realizar anónimamente.

```typescript
// Ejemplos de signals
const signal1 = "Yes";                           // Voto simple
const signal2 = "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"; // Dirección para airdrop
const signal3 = "ipfs://QmX...";                 // CID de contenido cifrado (Buchon)
const signal4 = JSON.stringify({ option: "A" }); // Datos estructurados
```

**Nota**: El signal es público y visible en la prueba. Si necesitas privacidad del contenido, cifra antes de usarlo como signal.

### 6. Nullifier Hash

Hash único que identifica una acción específica de un usuario en un scope.

```typescript
// El nullifier hash es generado automáticamente:
// nullifierHash = hash(identity.nullifier + externalNullifier)

// Propiedades:
// 1. Único por (identidad + scope)
// 2. Imposible derivar la identidad desde el nullifier hash
// 3. Permite detectar doble-signaling en el mismo scope
```

**Usos:**
- Prevenir doble-voto
- Prevenir doble-claim
- Tracking anónimo de acciones
- Rate limiting por usuario sin conocer identidad

## Flujo Completo End-to-End

### Fase 1: Setup

```typescript
import { Identity } from "@semaphore-protocol/identity";
import { Group } from "@semaphore-protocol/group";

// 1. Admin crea el grupo
const group = new Group();

// 2. Usuarios crean sus identidades
const alice = new Identity();
const bob = new Identity();
const charlie = new Identity();

// 3. Admin aprueba y agrega usuarios al grupo
group.addMember(alice.commitment);
group.addMember(bob.commitment);
group.addMember(charlie.commitment);

// 4. Publicar el root del grupo para que usuarios lo usen
const currentRoot = group.root;
```

### Fase 2: Generar Prueba (Usuario)

```typescript
import { generateProof } from "@semaphore-protocol/proof";

// Alice quiere votar anónimamente
const aliceIdentity = alice; // Su identidad privada (guardada localmente)
const votingScope = "voting-round-1";
const aliceVote = "Yes";

// Generar prueba
const proof = await generateProof(
  aliceIdentity,
  group,
  votingScope,
  aliceVote
);

// Alice envía la prueba al servidor (sin revelar su identidad)
await fetch('/api/vote', {
  method: 'POST',
  body: JSON.stringify({
    proof: proof.proof,
    merkleRoot: proof.merkleRoot,
    nullifierHash: proof.nullifierHash,
    signal: proof.signal
  })
});
```

### Fase 3: Verificar Prueba (Servidor)

```typescript
import { verifyProof } from "@semaphore-protocol/proof";

// Servidor recibe la prueba
app.post('/api/vote', async (req, res) => {
  const { proof, merkleRoot, nullifierHash, signal } = req.body;

  // 1. Verificar que el merkle root es válido (grupo actual)
  if (merkleRoot !== currentGroupRoot) {
    return res.status(400).json({ error: 'Invalid group root' });
  }

  // 2. Verificar que no se haya usado este nullifier antes (prevenir doble-voto)
  const alreadyVoted = await db.nullifiers.exists(nullifierHash);
  if (alreadyVoted) {
    return res.status(400).json({ error: 'Already voted in this round' });
  }

  // 3. Verificar la prueba criptográfica
  const isValid = await verifyProof({
    proof,
    merkleRoot,
    nullifierHash,
    externalNullifier: 'voting-round-1',
    signal
  }, group.depth);

  if (!isValid) {
    return res.status(400).json({ error: 'Invalid proof' });
  }

  // 4. Todo válido: guardar voto y nullifier
  await db.votes.create({ signal, timestamp: Date.now() });
  await db.nullifiers.create({ hash: nullifierHash, scope: 'voting-round-1' });

  res.json({ success: true });
});
```

## Propiedades de Seguridad

### Anonimato
- **Garantía**: Nadie puede determinar qué miembro del grupo generó una prueba específica
- **Conjunto de anonimato**: Todos los miembros del grupo
- **Límite**: Si el grupo tiene solo 1 miembro, no hay anonimato

### Prevención de Doble-Signaling
- **Garantía**: Un usuario solo puede generar 1 nullifier hash único por scope
- **Mecanismo**: nullifierHash = hash(identity.nullifier + externalNullifier)
- **Detección**: Servidor mantiene tabla de nullifiers usados

### Unforgeability
- **Garantía**: Imposible generar una prueba válida sin ser miembro del grupo
- **Mecanismo**: Pruebas zero-knowledge verifican conocimiento de Merkle path
- **Protección**: Contra sybil attacks y falsificación

### Non-Repudiation con Privacidad
- **Garantía**: Las acciones son rastreables (via nullifier) pero anónimas
- **Balance**: Accountability sin sacrificar privacidad
- **Uso**: Auditorías, compliance, anti-abuse

## Limitaciones y Consideraciones

### 1. Gestión de Identidades
```typescript
// ⚠️ Las identidades deben guardarse de forma segura
// Si pierdes tu identidad, no puedes regenerar el mismo commitment

// BIEN: Guardar con seed
const identity = new Identity("mi-seed-recuperable-seguro");
localStorage.setItem('identity-seed', "mi-seed-recuperable-seguro");

// PRECAUCIÓN: Guardar commitment + claves privadas
const identityData = {
  commitment: identity.commitment,
  nullifier: identity.nullifier,  // ⚠️ Mantener seguro
  trapdoor: identity.trapdoor      // ⚠️ Mantener seguro
};
```

### 2. Actualización de Grupos
```typescript
// Cuando agregas miembros, el root cambia
const oldRoot = group.root;
group.addMember(newMember);
const newRoot = group.root; // Diferente!

// Los usuarios necesitan el root actualizado para generar pruebas válidas
// Solución: Publicar root actualizado regularmente
```

### 3. Tamaño del Grupo
- Grupos más grandes = mayor anonimato
- Grupos más grandes = árboles más profundos = pruebas más lentas
- Trade-off entre privacidad y performance

### 4. External Nullifier Scope
```typescript
// Scope muy amplio = limita acciones excesivamente
const tooCoarse = "organization";  // Solo 1 acción por toda la org

// Scope muy estrecho = no previene spam
const tooFine = `action-${Date.now()}`; // Infinitas acciones

// Balance adecuado
const balanced = "voting-round-1";     // 1 voto por ronda
const dailyLimit = `reports-${YYYYMMDD}`; // 1 reporte por día
```

## Implementación en Buchon

Basado en `research/buchon_mvp.md`:

```typescript
// 1. Alta de Usuario
const workerIdentity = new Identity();
await backend.enrollRequest(workerIdentity.commitment);
// Admin aprueba y agrega a grupo "Workers"

// 2. Crear Denuncia
const payloadCID = "ipfs://Qm..."; // Contenido cifrado
const externalNullifier = `org:reports:${YYYYMMDD}`; // 1 denuncia/día
const signal = `report:${payloadCID}`;

const proof = await generateProof(
  workerIdentity,
  workersGroup,
  externalNullifier,
  signal
);

await backend.submitReport({
  proof: proof.proof,
  merkleRoot: proof.merkleRoot,
  nullifierHash: proof.nullifierHash,
  signal,
  payloadCID
});

// 3. Backend verifica y guarda sin conocer identidad
```

## Referencias y Recursos

### Documentación Oficial
- [Semaphore Documentation](https://docs.semaphore.pse.dev/)
- [Semaphore GitHub](https://github.com/semaphore-protocol/semaphore)
- [Semaphore Protocol Whitepaper](https://semaphore.pse.dev/whitepaper-v1.pdf)

### Librerías NPM
```json
{
  "dependencies": {
    "@semaphore-protocol/identity": "^4.0.0",
    "@semaphore-protocol/group": "^4.0.0",
    "@semaphore-protocol/proof": "^4.0.0"
  }
}
```

### Ejemplos en ZKWT
- Proyecto analizado: `/Users/francoperez/repos/proyectos-lokos/ZKWT/`
- Componentes clave:
  - `IdentityManager.tsx` - Gestión de identidades
  - `GroupManager.tsx` - Gestión de grupos
  - `ProofGenerator.tsx` - Generación y verificación de pruebas

### Papers y Background
- [Zero-Knowledge Proofs](https://en.wikipedia.org/wiki/Zero-knowledge_proof)
- [Merkle Trees](https://en.wikipedia.org/wiki/Merkle_tree)
- [zkSNARKs](https://z.cash/technology/zksnarks/)

## Aplicación a Buchon

Ver archivos relacionados:
- `research/buchon_mvp.md` - Arquitectura completa
- `research/libraries/semaphore/implementacion-buchon.md` - Guía de implementación
- `research/patterns/privacy-patterns.md` - Patrones de privacidad

---

## Historial de Cambios
- 2025-10-05: Creación inicial basada en análisis de proyecto ZKWT
