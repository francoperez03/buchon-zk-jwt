# Semaphore - Aplicación Específica a Buchon

**Última Actualización:** 2025-10-05  
**Para:** Proyecto Buchon MVP  
**Referencia:** `research/buchon_mvp.md`

## Resumen

Guía de implementación de Semaphore específicamente para el proyecto Buchon - plataforma de whistleblowing anónimo. Integra conceptos de Semaphore con la arquitectura de Buchon.

## Arquitectura de Buchon con Semaphore

```
┌─────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                    │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  EnrollPage  │  │  ReportPage  │  │  Dashboard   │ │
│  │              │  │              │  │  (Reviewer)  │ │
│  │ - Generar ID │  │ - Cifrar     │  │ - Ver casos  │ │
│  │ - Enviar     │  │ - Generate   │  │ - Asignar    │ │
│  │   commitment │  │   Proof ZK   │  │ - Cerrar     │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│         │                  │                  │         │
└─────────┼──────────────────┼──────────────────┼─────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                   BACKEND API (Express)                  │
│                                                          │
│  POST /enroll/request     → Guardar commitment pending  │
│  POST /admin/approve      → Agregar a grupo Workers     │
│  GET  /group/root/:role   → Retornar merkle root actual │
│  POST /report             → Verificar proof + guardar   │
│  GET  /reports            → Listar (requiere proof)     │
│                                                          │
│  ┌────────────────────────────────────────────────────┐│
│  │             Semaphore Integration                  ││
│  │                                                    ││
│  │  - Group Management (Workers, Reviewers, Admins) ││
│  │  - Proof Verification                            ││
│  │  - Nullifier Anti-Replay                         ││
│  │  - Root Publication                              ││
│  └────────────────────────────────────────────────────┘│
│                                                          │
│  ┌────────────────────────────────────────────────────┐│
│  │                  Data Persistence                  ││
│  │                                                    ││
│  │  MongoDB:                                         ││
│  │  - UserShell (pending/approved)                  ││
│  │  - Membership (commitment + role)                ││
│  │  - GroupState (role → root)                      ││
│  │  - Case (denuncias)                              ││
│  │  - Nullifier (anti-replay)                       ││
│  └────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

## Roles y Grupos Semaphore

### Grupos Definidos

```typescript
// Buchon tiene 3 grupos Semaphore, uno por rol

enum SemaphoreGroup {
  WORKERS = 'Workers',      // Empleados que pueden reportar
  REVIEWERS = 'Reviewers',  // Compliance team
  ADMINS = 'Admins'         // Administradores
}

// Cada grupo tiene su propio Merkle Tree y root
```

### Permisos por Grupo

| Grupo | Permisos |
|-------|----------|
| **Workers** | Crear denuncias anónimas |
| **Reviewers** | Ver denuncias, asignar casos, cambiar estado |
| **Admins** | Todo lo de Reviewer + aprobar usuarios + gestionar roles |

## Flujo 1: Alta de Usuario (Enrollment)

### Frontend: Crear Identidad

```typescript
// pages/EnrollPage.tsx

import { useState } from 'react';
import { Identity } from '@semaphore-protocol/identity';

export function EnrollPage() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [seed, setSeed] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  const handleCreateIdentity = () => {
    // Generar identidad desde seed o aleatorio
    const userSeed = seed || crypto.randomUUID();
    const newIdentity = new Identity(userSeed);
    
    setIdentity(newIdentity);
    
    // ⚠️ CRÍTICO: Guardar seed de forma segura
    // En producción: cifrar seed con password del usuario
    localStorage.setItem('buchon:identity-seed', userSeed);
    
    alert('Identidad creada. Guarda tu seed en un lugar seguro.');
  };

  const handleEnroll = async () => {
    if (!identity) return;
    
    setEnrolling(true);
    
    try {
      // Enviar commitment al backend
      const response = await fetch('/api/enroll/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identityCommitment: identity.commitment.toString()
        })
      });
      
      if (response.ok) {
        alert('Solicitud enviada. Espera aprobación del administrador.');
      } else {
        throw new Error('Error en enrollment');
      }
    } catch (error) {
      alert('Error al enviar solicitud');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div>
      <h1>Enrollment - Alta de Usuario</h1>
      
      {!identity ? (
        <>
          <input 
            type="password"
            placeholder="Seed (opcional, generará uno aleatorio)"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
          />
          <button onClick={handleCreateIdentity}>
            Crear Identidad Anónima
          </button>
        </>
      ) : (
        <>
          <div>
            <strong>Commitment (ID Público):</strong>
            <code>{identity.commitment.toString()}</code>
          </div>
          
          <button onClick={handleEnroll} disabled={enrolling}>
            {enrolling ? 'Enviando...' : 'Solicitar Acceso'}
          </button>
          
          <div className="warning">
            ⚠️ Guarda tu seed de forma segura. Sin él, no podrás generar pruebas.
          </div>
        </>
      )}
    </div>
  );
}
```

### Backend: Guardar Pending y Aprobar

```typescript
// backend/routes/enroll.ts

import { Router } from 'express';
import { Group } from '@semaphore-protocol/group';

const router = Router();

// Endpoint: Solicitar enrollment
router.post('/enroll/request', async (req, res) => {
  const { identityCommitment } = req.body;
  
  // Validar commitment
  if (!identityCommitment || typeof identityCommitment !== 'string') {
    return res.status(400).json({ error: 'Invalid commitment' });
  }
  
  // Guardar como pending
  const user = await db.users.create({
    status: 'PENDING',
    // No guardamos el commitment aún
  });
  
  await db.memberships.create({
    userId: user.id,
    commitment: identityCommitment,
    role: 'Worker', // Por defecto
    status: 'PENDING'
  });
  
  res.json({ success: true, userId: user.id });
});

// Endpoint: Admin aprueba usuario
router.post('/admin/enroll/approve', requireAdmin, async (req, res) => {
  const { userId, role = 'Worker' } = req.body;
  
  // Obtener membership pending
  const membership = await db.memberships.findOne({ 
    userId, 
    status: 'PENDING' 
  });
  
  if (!membership) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Actualizar user status
  await db.users.updateOne(
    { id: userId },
    { status: 'APPROVED' }
  );
  
  // Actualizar membership
  await db.memberships.updateOne(
    { userId },
    { status: 'APPROVED', role }
  );
  
  // Agregar al grupo Semaphore correspondiente
  const groupState = await db.groupStates.findOne({ role });
  const group = new Group();
  
  // Recrear grupo con miembros existentes
  const existingMembers = await db.memberships.find({ 
    role, 
    status: 'APPROVED' 
  });
  
  existingMembers.forEach(m => {
    group.addMember(BigInt(m.commitment));
  });
  
  // Agregar nuevo miembro
  group.addMember(BigInt(membership.commitment));
  
  // Actualizar root del grupo
  await db.groupStates.updateOne(
    { role },
    { 
      merkleRoot: group.root.toString(),
      updatedAt: new Date()
    }
  );
  
  res.json({ 
    success: true,
    role,
    newRoot: group.root.toString()
  });
});

// Endpoint: Obtener root actual de un grupo
router.get('/group/root/:role', async (req, res) => {
  const { role } = req.params;
  
  const groupState = await db.groupStates.findOne({ role });
  
  if (!groupState) {
    return res.status(404).json({ error: 'Group not found' });
  }
  
  res.json({
    role,
    merkleRoot: groupState.merkleRoot,
    updatedAt: groupState.updatedAt
  });
});

export default router;
```

## Flujo 2: Crear Denuncia (Report)

### Frontend: Generar Proof

```typescript
// pages/ReportPage.tsx

import { useState, useEffect } from 'react';
import { Identity } from '@semaphore-protocol/identity';
import { Group } from '@semaphore-protocol/group';
import { generateProof } from '@semaphore-protocol/proof';

export function ReportPage() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [reportContent, setReportContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [groupRoot, setGroupRoot] = useState<string>('');

  useEffect(() => {
    // Cargar identidad desde seed guardado
    const seed = localStorage.getItem('buchon:identity-seed');
    if (seed) {
      setIdentity(new Identity(seed));
    }
    
    // Obtener root actual del grupo Workers
    fetch('/api/group/root/Workers')
      .then(res => res.json())
      .then(data => setGroupRoot(data.merkleRoot));
  }, []);

  const handleSubmitReport = async () => {
    if (!identity || !reportContent.trim()) return;
    
    setSubmitting(true);
    
    try {
      // 1. Cifrar contenido de la denuncia
      const encrypted = await encryptContent(reportContent);
      
      // 2. Subir a IPFS o storage (obtener CID)
      const payloadCID = await uploadToIPFS(encrypted);
      
      // 3. Preparar signal y external nullifier
      const signal = `report:${payloadCID}`;
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const externalNullifier = `org:reports:${today}`; // 1 reporte por día
      
      // 4. Obtener miembros del grupo Workers para recrear grupo
      const membersResponse = await fetch('/api/group/members/Workers');
      const { members } = await membersResponse.json();
      
      // 5. Recrear grupo
      const group = new Group();
      members.forEach((commitment: string) => {
        group.addMember(BigInt(commitment));
      });
      
      // 6. Generar prueba ZK
      const proof = await generateProof(
        identity,
        group,
        externalNullifier,
        signal
      );
      
      // 7. Enviar prueba al backend
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proof: proof.proof,
          merkleRoot: proof.merkleTreeRoot.toString(),
          nullifierHash: proof.nullifierHash.toString(),
          externalNullifier,
          signal,
          payloadCID
        })
      });
      
      if (response.ok) {
        alert('Denuncia enviada de forma anónima exitosamente');
        setReportContent('');
      } else {
        const error = await response.json();
        throw new Error(error.error);
      }
      
    } catch (error) {
      console.error('Error:', error);
      alert('Error al enviar denuncia: ' + (error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!identity) {
    return <div>Primero debes crear una identidad en la página de Enrollment</div>;
  }

  return (
    <div>
      <h1>Reportar Irregularidad</h1>
      
      <div className="info">
        Tu denuncia será completamente anónima. Nadie podrá identificarte.
      </div>
      
      <textarea
        placeholder="Describe los hechos..."
        value={reportContent}
        onChange={(e) => setReportContent(e.target.value)}
        rows={10}
      />
      
      <button onClick={handleSubmitReport} disabled={submitting || !reportContent.trim()}>
        {submitting ? 'Enviando...' : 'Enviar Denuncia Anónima'}
      </button>
      
      <div className="note">
        📝 Puedes enviar 1 denuncia por día
      </div>
    </div>
  );
}

// Funciones auxiliares
async function encryptContent(content: string): Promise<string> {
  // Implementar cifrado (ej: AES-GCM)
  // Por simplicidad, aquí un placeholder
  return btoa(content); // En producción: usar crypto real
}

async function uploadToIPFS(content: string): Promise<string> {
  // Subir a IPFS y obtener CID
  // Placeholder
  return 'Qm' + crypto.randomUUID();
}
```

### Backend: Verificar y Guardar

```typescript
// backend/routes/report.ts

import { Router } from 'express';
import { Group } from '@semaphore-protocol/group';
import { verifyProof } from '@semaphore-protocol/proof';

const router = Router();

router.post('/report', async (req, res) => {
  const {
    proof,
    merkleRoot,
    nullifierHash,
    externalNullifier,
    signal,
    payloadCID
  } = req.body;
  
  try {
    // 1. Verificar que el merkle root sea el actual del grupo Workers
    const groupState = await db.groupStates.findOne({ role: 'Workers' });
    
    if (merkleRoot !== groupState.merkleRoot) {
      return res.status(400).json({ 
        error: 'Invalid group root. Please refresh and try again.' 
      });
    }
    
    // 2. Verificar que no se haya usado este nullifier antes
    const nullifierExists = await db.nullifiers.findOne({
      hash: nullifierHash,
      scope: externalNullifier
    });
    
    if (nullifierExists) {
      return res.status(400).json({ 
        error: 'You have already submitted a report today' 
      });
    }
    
    // 3. Verificar la prueba ZK
    const isValid = await verifyProof({
      proof,
      merkleTreeRoot: BigInt(merkleRoot),
      nullifierHash: BigInt(nullifierHash),
      externalNullifier: BigInt(externalNullifier),
      signal
    }, groupState.depth || 20);
    
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid proof' });
    }
    
    // 4. Todo válido: guardar caso
    const reportCase = await db.cases.create({
      cid: payloadCID,
      state: 'NEW',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // 5. Guardar nullifier para prevenir doble-reporting
    await db.nullifiers.create({
      hash: nullifierHash,
      scope: externalNullifier,
      usedAt: new Date()
    });
    
    res.json({ 
      success: true,
      caseId: reportCase.id
    });
    
  } catch (error) {
    console.error('Error processing report:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint auxiliar: obtener miembros de un grupo
router.get('/group/members/:role', async (req, res) => {
  const { role } = req.params;
  
  const members = await db.memberships.find({
    role,
    status: 'APPROVED'
  });
  
  res.json({
    members: members.map(m => m.commitment)
  });
});

export default router;
```

## Flujo 3: Gestionar Denuncias (Reviewer/Admin)

### Frontend: Dashboard

```typescript
// pages/DashboardPage.tsx

import { useState, useEffect } from 'react';
import { Identity } from '@semaphore-protocol/identity';
import { Group } from '@semaphore-protocol/group';
import { generateProof } from '@semaphore-protocol/proof';

interface Case {
  id: string;
  cid: string;
  state: 'NEW' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
  createdAt: string;
  assignedTo?: string;
}

export function DashboardPage() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const seed = localStorage.getItem('buchon:identity-seed');
    if (seed) {
      setIdentity(new Identity(seed));
    }
  }, []);

  const handleLoadCases = async () => {
    if (!identity) return;
    
    setLoading(true);
    
    try {
      // Generar prueba de que soy Reviewer/Admin
      const role = 'Reviewers'; // O 'Admins'
      const membersRes = await fetch(`/api/group/members/${role}`);
      const { members } = await membersRes.json();
      
      const group = new Group();
      members.forEach((c: string) => group.addMember(BigInt(c)));
      
      const proof = await generateProof(
        identity,
        group,
        'buchon:list-reports',
        'list'
      );
      
      // Solicitar casos con prueba
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proof: proof.proof,
          merkleRoot: proof.merkleTreeRoot.toString(),
          role
        })
      });
      
      const data = await response.json();
      setCases(data.cases);
      
    } catch (error) {
      alert('Error cargando casos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Dashboard - Gestión de Denuncias</h1>
      
      <button onClick={handleLoadCases} disabled={loading}>
        {loading ? 'Cargando...' : 'Cargar Casos'}
      </button>
      
      <div className="cases-list">
        {cases.map(c => (
          <div key={c.id} className="case-card">
            <div>
              <strong>Estado:</strong> {c.state}
            </div>
            <div>
              <strong>CID:</strong> <code>{c.cid}</code>
            </div>
            <div>
              <small>Creado: {new Date(c.createdAt).toLocaleString()}</small>
            </div>
            {/* Botones para asignar, cerrar, etc. */}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Modelo de Datos MongoDB

```typescript
// backend/models/

// UserShell - Usuario sin información sensible
interface UserShell {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: Date;
}

// Membership - Relación usuario-grupo
interface Membership {
  userId: string;
  commitment: string;  // Identity commitment
  role: 'Worker' | 'Reviewer' | 'Admin';
  status: 'PENDING' | 'APPROVED';
  addedAt: Date;
}

// GroupState - Estado actual de cada grupo Semaphore
interface GroupState {
  role: string;  // 'Workers', 'Reviewers', 'Admins'
  merkleRoot: string;
  depth: number;
  updatedAt: Date;
}

// Case - Denuncia
interface Case {
  id: string;
  cid: string;  // IPFS CID del payload cifrado
  state: 'NEW' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
  assignedTo?: string;  // Reviewer ID (opcional)
  notes?: string;
}

// Nullifier - Anti-replay
interface Nullifier {
  hash: string;  // nullifierHash
  scope: string;  // externalNullifier
  usedAt: Date;
}
```

## Consideraciones de Seguridad

### 1. Gestión de Seeds

```typescript
// ❌ MAL: Guardar seed en plain text
localStorage.setItem('seed', seed);

// ✅ BIEN: Cifrar seed con password del usuario
const encrypted = await encryptWithPassword(seed, userPassword);
localStorage.setItem('encrypted-seed', encrypted);

// Al recuperar
const encrypted = localStorage.getItem('encrypted-seed');
const seed = await decryptWithPassword(encrypted, userPassword);
const identity = new Identity(seed);
```

### 2. Validación de Roots

```typescript
// Siempre verificar que el root es el actual
const currentRoot = await fetch('/api/group/root/Workers')
  .then(r => r.json())
  .then(d => d.merkleRoot);

if (proof.merkleTreeRoot.toString() !== currentRoot) {
  throw new Error('Stale group root. Refresh and try again.');
}
```

### 3. Rate Limiting

```typescript
// External nullifiers diseñados para limitar acciones
const dailyLimit = `org:reports:${YYYYMMDD}`;  // 1 reporte/día
const weeklyLimit = `org:reports:${YYYYWW}`;   // 1 reporte/semana
const perPollLimit = `poll:${pollId}`;         // 1 voto/encuesta
```

## Testing

```typescript
// tests/semaphore.test.ts

describe('Semaphore Integration', () => {
  it('should create identity and generate proof', async () => {
    const identity = new Identity();
    const group = new Group();
    group.addMember(identity.commitment);
    
    const proof = await generateProof(
      identity,
      group,
      'test-scope',
      'test-signal'
    );
    
    expect(proof).toBeDefined();
    expect(proof.merkleTreeRoot).toEqual(group.root);
  });
  
  it('should prevent double-signaling with same nullifier', async () => {
    const identity = new Identity();
    const group = new Group();
    group.addMember(identity.commitment);
    
    const scope = 'unique-scope';
    
    const proof1 = await generateProof(identity, group, scope, 'msg1');
    const proof2 = await generateProof(identity, group, scope, 'msg2');
    
    // Mismo nullifier hash porque mismo identity + scope
    expect(proof1.nullifierHash).toEqual(proof2.nullifierHash);
  });
});
```

## Referencias

- Conceptos Semaphore: `research/libraries/semaphore/conceptos-fundamentales.md`
- Implementación práctica: `research/libraries/semaphore/implementacion-practica.md`
- Arquitectura Buchon: `research/buchon_mvp.md`
- Patrón Context: `research/libraries/semaphore/patron-context-zkwt.md`

---

## Historial de Cambios
- 2025-10-05: Creación inicial - Integración Semaphore + Buchon
