# Semaphore - Implementación Práctica

**Última Actualización:** 2025-10-05  
**Basado en:** Proyecto ZKWT  
**Para:** Proyecto Buchon

## Resumen

Guía práctica de implementación de Semaphore basada en análisis del proyecto ZKWT. Incluye patrones de código real, manejo de estado, persistencia y mejores prácticas.

## Instalación y Setup

### Dependencias Necesarias

```bash
npm install @semaphore-protocol/identity \
            @semaphore-protocol/group \
            @semaphore-protocol/proof
```

```json
{
  "dependencies": {
    "@semaphore-protocol/identity": "^4.0.3",
    "@semaphore-protocol/group": "^4.0.3",
    "@semaphore-protocol/proof": "^4.0.3"
  }
}
```

## Arquitectura de Componentes

Basado en análisis de ZKWT, estructura recomendada:

```
src/
├── components/
│   ├── IdentityManager.tsx      # Crear y gestionar identidades
│   ├── GroupManager.tsx         # Crear y gestionar grupos
│   └── ProofGenerator.tsx       # Generar y verificar pruebas
├── hooks/
│   └── useSemaphore.ts          # Hook para lógica Semaphore
├── context/
│   └── SemaphoreContext.tsx     # Context para estado global
├── types/
│   └── semaphore.ts             # TypeScript types
└── utils/
    └── storage.ts               # Persistencia local
```

## 1. Tipos TypeScript

```typescript
// types/semaphore.ts

export interface StoredIdentity {
  id: string;
  name: string;
  commitment: string;
  createdAt: string;
  // ⚠️ En producción, usar seed en lugar de guardar claves directamente
  seed?: string;
}

export interface StoredGroup {
  id: string;
  name: string;
  members: string[];  // Array de commitments
  root: string;
  depth: number;
  createdAt: string;
}

export interface ProofData {
  proof: unknown;
  merkleRoot: string;
  nullifierHash: string;
  externalNullifier: string;
  signal: string;
  groupId: string;
  groupName: string;
}

export interface SemaphoreContextType {
  // Identities
  identities: Record<string, StoredIdentity>;
  addIdentity: (name: string, commitment: string, seed?: string) => void;
  getIdentity: (id: string) => StoredIdentity | undefined;
  
  // Groups
  groups: Record<string, StoredGroup>;
  addGroup: (name: string) => string;
  addMember: (groupId: string, commitment: string) => void;
  getGroup: (id: string) => StoredGroup | undefined;
}
```

## 2. Utilidades de Storage

```typescript
// utils/storage.ts

const STORAGE_KEYS = {
  IDENTITIES: 'semaphore:identities',
  GROUPS: 'semaphore:groups',
  IDENTITY_SEED: (id: string) => `semaphore:identity:${id}:seed`
} as const;

export const storage = {
  // Identities
  saveIdentities(identities: Record<string, StoredIdentity>) {
    localStorage.setItem(
      STORAGE_KEYS.IDENTITIES,
      JSON.stringify(identities)
    );
  },

  loadIdentities(): Record<string, StoredIdentity> {
    const data = localStorage.getItem(STORAGE_KEYS.IDENTITIES);
    return data ? JSON.parse(data) : {};
  },

  // Identity Seed (más seguro)
  saveIdentitySeed(id: string, seed: string) {
    localStorage.setItem(STORAGE_KEYS.IDENTITY_SEED(id), seed);
  },

  loadIdentitySeed(id: string): string | null {
    return localStorage.getItem(STORAGE_KEYS.IDENTITY_SEED(id));
  },

  // Groups
  saveGroups(groups: Record<string, StoredGroup>) {
    localStorage.setItem(
      STORAGE_KEYS.GROUPS,
      JSON.stringify(groups)
    );
  },

  loadGroups(): Record<string, StoredGroup> {
    const data = localStorage.getItem(STORAGE_KEYS.GROUPS);
    return data ? JSON.parse(data) : {};
  }
};
```

## 3. Context Provider

```typescript
// context/SemaphoreContext.tsx

import React, { createContext, useState, useEffect } from 'react';
import { Group } from '@semaphore-protocol/group';
import { Identity } from '@semaphore-protocol/identity';
import { storage } from '../utils/storage';
import type { SemaphoreContextType, StoredIdentity, StoredGroup } from '../types/semaphore';

export const SemaphoreContext = createContext<SemaphoreContextType | null>(null);

export function SemaphoreProvider({ children }: { children: React.ReactNode }) {
  const [identities, setIdentities] = useState<Record<string, StoredIdentity>>({});
  const [groups, setGroups] = useState<Record<string, StoredGroup>>({});

  // Cargar desde localStorage al iniciar
  useEffect(() => {
    setIdentities(storage.loadIdentities());
    setGroups(storage.loadGroups());
  }, []);

  // Guardar en localStorage cuando cambian
  useEffect(() => {
    storage.saveIdentities(identities);
  }, [identities]);

  useEffect(() => {
    storage.saveGroups(groups);
  }, [groups]);

  const addIdentity = (name: string, commitment: string, seed?: string) => {
    const id = crypto.randomUUID();
    const newIdentity: StoredIdentity = {
      id,
      name,
      commitment,
      createdAt: new Date().toISOString(),
      seed
    };

    setIdentities(prev => ({ ...prev, [id]: newIdentity }));

    // Guardar seed por separado si existe
    if (seed) {
      storage.saveIdentitySeed(id, seed);
    }
  };

  const addGroup = (name: string): string => {
    const id = crypto.randomUUID();
    const group = new Group();

    const newGroup: StoredGroup = {
      id,
      name,
      members: [],
      root: group.root.toString(),
      depth: group.depth,
      createdAt: new Date().toISOString()
    };

    setGroups(prev => ({ ...prev, [id]: newGroup }));
    return id;
  };

  const addMember = (groupId: string, commitment: string) => {
    setGroups(prev => {
      const group = prev[groupId];
      if (!group) return prev;

      // Recrear el grupo Semaphore
      const semaphoreGroup = new Group();
      group.members.forEach(m => semaphoreGroup.addMember(BigInt(m)));
      
      // Agregar nuevo miembro
      semaphoreGroup.addMember(BigInt(commitment));

      return {
        ...prev,
        [groupId]: {
          ...group,
          members: [...group.members, commitment],
          root: semaphoreGroup.root.toString()
        }
      };
    });
  };

  const getIdentity = (id: string) => identities[id];
  const getGroup = (id: string) => groups[id];

  const value: SemaphoreContextType = {
    identities,
    addIdentity,
    getIdentity,
    groups,
    addGroup,
    addMember,
    getGroup
  };

  return (
    <SemaphoreContext.Provider value={value}>
      {children}
    </SemaphoreContext.Provider>
  );
}
```

## 4. Custom Hook

```typescript
// hooks/useSemaphore.ts

import { useContext } from 'react';
import { SemaphoreContext } from '../context/SemaphoreContext';

export function useSemaphore() {
  const context = useContext(SemaphoreContext);
  
  if (!context) {
    throw new Error('useSemaphore debe usarse dentro de SemaphoreProvider');
  }
  
  return context;
}
```

## 5. Componente: Identity Manager

```typescript
// components/IdentityManager.tsx

import { useState } from 'react';
import { Identity } from '@semaphore-protocol/identity';
import { useSemaphore } from '../hooks/useSemaphore';

export function IdentityManager() {
  const { identities, addIdentity } = useSemaphore();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastIdentity, setLastIdentity] = useState<Identity | null>(null);

  const handleCreateIdentity = async () => {
    if (!name.trim()) {
      alert('Por favor ingresa un nombre');
      return;
    }

    setLoading(true);

    // Generar identidad con seed aleatorio para recuperación
    const seed = crypto.randomUUID();
    const identity = new Identity(seed);
    
    setLastIdentity(identity);
    
    // Guardar en context
    addIdentity(name.trim(), identity.commitment.toString(), seed);
    
    setLoading(false);
    setName('');
    alert(`Identidad "${name}" creada exitosamente`);
  };

  return (
    <div className="identity-manager">
      <h2>Gestor de Identidades</h2>
      
      {/* Formulario de creación */}
      <div className="create-identity">
        <input
          type="text"
          placeholder="Nombre de la identidad"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
        />
        <button 
          onClick={handleCreateIdentity}
          disabled={loading || !name.trim()}
        >
          {loading ? 'Generando...' : 'Crear Identidad'}
        </button>
      </div>

      {/* Mostrar última identidad generada */}
      {lastIdentity && (
        <div className="identity-result">
          <h3>Identidad Generada</h3>
          <div>
            <label>Commitment (Público):</label>
            <code>{lastIdentity.commitment.toString()}</code>
          </div>
          <p className="warning">
            ⚠️ Guarda tu seed de forma segura para poder recuperar esta identidad
          </p>
        </div>
      )}

      {/* Lista de identidades guardadas */}
      <div className="identities-list">
        <h3>Identidades Guardadas ({Object.keys(identities).length})</h3>
        {Object.entries(identities).map(([id, identity]) => (
          <div key={id} className="identity-card">
            <h4>{identity.name}</h4>
            <div>
              <small>Commitment:</small>
              <code>{identity.commitment.slice(0, 20)}...</code>
            </div>
            <small>
              Creada: {new Date(identity.createdAt).toLocaleDateString()}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## 6. Componente: Group Manager

```typescript
// components/GroupManager.tsx

import { useState } from 'react';
import { useSemaphore } from '../hooks/useSemaphore';

export function GroupManager() {
  const { groups, addGroup, identities, addMember } = useSemaphore();
  const [groupName, setGroupName] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Para agregar miembros
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedIdentity, setSelectedIdentity] = useState('');

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;
    
    setLoading(true);
    addGroup(groupName.trim());
    setLoading(false);
    setGroupName('');
  };

  const handleAddMember = () => {
    if (!selectedGroup || !selectedIdentity) return;
    
    const identity = identities[selectedIdentity];
    addMember(selectedGroup, identity.commitment);
    
    alert(`Identidad agregada al grupo`);
    setSelectedIdentity('');
  };

  return (
    <div className="group-manager">
      <h2>Gestor de Grupos</h2>

      {/* Crear grupo */}
      <div className="create-group">
        <input
          type="text"
          placeholder="Nombre del grupo"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          disabled={loading}
        />
        <button 
          onClick={handleCreateGroup}
          disabled={loading || !groupName.trim()}
        >
          {loading ? 'Creando...' : 'Crear Grupo'}
        </button>
      </div>

      {/* Agregar miembros */}
      <div className="add-member">
        <h3>Agregar Identidad a Grupo</h3>
        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
        >
          <option value="">Seleccionar grupo...</option>
          {Object.entries(groups).map(([id, group]) => (
            <option key={id} value={id}>
              {group.name} ({group.members.length} miembros)
            </option>
          ))}
        </select>

        <select
          value={selectedIdentity}
          onChange={(e) => setSelectedIdentity(e.target.value)}
        >
          <option value="">Seleccionar identidad...</option>
          {Object.entries(identities).map(([id, identity]) => (
            <option key={id} value={id}>
              {identity.name}
            </option>
          ))}
        </select>

        <button 
          onClick={handleAddMember}
          disabled={!selectedGroup || !selectedIdentity}
        >
          Agregar al Grupo
        </button>
      </div>

      {/* Lista de grupos */}
      <div className="groups-list">
        <h3>Grupos ({Object.keys(groups).length})</h3>
        {Object.entries(groups).map(([id, group]) => (
          <div key={id} className="group-card">
            <h4>{group.name}</h4>
            <div>
              <small>Miembros:</small>
              <span>{group.members.length}</span>
            </div>
            <div>
              <small>Merkle Root:</small>
              <code>{group.root.slice(0, 20)}...</code>
            </div>
            <div>
              <small>Profundidad:</small>
              <span>{group.depth} niveles</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## 7. Componente: Proof Generator

```typescript
// components/ProofGenerator.tsx

import { useState } from 'react';
import { Identity } from '@semaphore-protocol/identity';
import { Group } from '@semaphore-protocol/group';
import { generateProof, verifyProof } from '@semaphore-protocol/proof';
import { useSemaphore } from '../hooks/useSemaphore';
import type { ProofData } from '../types/semaphore';
import { storage } from '../utils/storage';

export function ProofGenerator() {
  const { groups, identities } = useSemaphore();
  const [selectedIdentityId, setSelectedIdentityId] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [signal, setSignal] = useState('');
  const [externalNullifier, setExternalNullifier] = useState('');
  const [generating, setGenerating] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [proofData, setProofData] = useState<ProofData | null>(null);
  const [verificationResult, setVerificationResult] = useState<boolean | null>(null);

  const handleGenerateProof = async () => {
    if (!selectedIdentityId || !selectedGroupId || !signal || !externalNullifier) {
      alert('Completa todos los campos');
      return;
    }

    setGenerating(true);
    setVerificationResult(null);

    try {
      // 1. Recuperar identidad desde seed
      const seed = storage.loadIdentitySeed(selectedIdentityId);
      if (!seed) {
        throw new Error('No se pudo recuperar la identidad');
      }
      const identity = new Identity(seed);

      // 2. Verificar que la identidad esté en el grupo
      const group = groups[selectedGroupId];
      const storedIdentity = identities[selectedIdentityId];
      
      if (!group.members.includes(storedIdentity.commitment)) {
        alert('Tu identidad no pertenece a este grupo');
        setGenerating(false);
        return;
      }

      // 3. Recrear el grupo Semaphore
      const semaphoreGroup = new Group();
      group.members.forEach(member => {
        semaphoreGroup.addMember(BigInt(member));
      });

      // 4. Generar la prueba
      const fullProof = await generateProof(
        identity,
        semaphoreGroup,
        externalNullifier,
        signal
      );

      const proof: ProofData = {
        proof: fullProof.proof,
        merkleRoot: fullProof.merkleTreeRoot.toString(),
        nullifierHash: fullProof.nullifierHash.toString(),
        externalNullifier,
        signal,
        groupId: selectedGroupId,
        groupName: group.name
      };

      setProofData(proof);
      alert('Prueba generada exitosamente');

    } catch (error) {
      console.error('Error generando prueba:', error);
      alert('Error al generar la prueba');
    } finally {
      setGenerating(false);
    }
  };

  const handleVerifyProof = async () => {
    if (!proofData) return;

    setVerifying(true);

    try {
      const group = groups[proofData.groupId];
      
      const isValid = await verifyProof({
        proof: proofData.proof,
        merkleTreeRoot: BigInt(proofData.merkleRoot),
        nullifierHash: BigInt(proofData.nullifierHash),
        externalNullifier: BigInt(proofData.externalNullifier),
        signal: proofData.signal
      }, group.depth);

      setVerificationResult(isValid);
      alert(isValid ? 'Prueba válida ✅' : 'Prueba inválida ❌');

    } catch (error) {
      console.error('Error verificando prueba:', error);
      alert('Error al verificar la prueba');
      setVerificationResult(false);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="proof-generator">
      <h2>Generador de Pruebas ZK</h2>

      {/* Formulario */}
      <div className="proof-form">
        <select
          value={selectedIdentityId}
          onChange={(e) => setSelectedIdentityId(e.target.value)}
        >
          <option value="">Seleccionar identidad...</option>
          {Object.entries(identities).map(([id, identity]) => (
            <option key={id} value={id}>
              {identity.name}
            </option>
          ))}
        </select>

        <select
          value={selectedGroupId}
          onChange={(e) => setSelectedGroupId(e.target.value)}
        >
          <option value="">Seleccionar grupo...</option>
          {Object.entries(groups).map(([id, group]) => (
            <option key={id} value={id}>
              {group.name} ({group.members.length} miembros)
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Signal/Mensaje"
          value={signal}
          onChange={(e) => setSignal(e.target.value)}
        />

        <input
          type="text"
          placeholder="External Nullifier (scope)"
          value={externalNullifier}
          onChange={(e) => setExternalNullifier(e.target.value)}
        />

        <button
          onClick={handleGenerateProof}
          disabled={generating || !selectedIdentityId || !selectedGroupId || !signal || !externalNullifier}
        >
          {generating ? 'Generando...' : 'Generar Prueba ZK'}
        </button>
      </div>

      {/* Resultado */}
      {proofData && (
        <div className="proof-result">
          <h3>Prueba Generada</h3>
          
          <div>
            <label>Grupo:</label>
            <span>{proofData.groupName}</span>
          </div>

          <div>
            <label>Nullifier Hash:</label>
            <code>{proofData.nullifierHash}</code>
          </div>

          <div>
            <label>Signal:</label>
            <span>"{proofData.signal}"</span>
          </div>

          <button
            onClick={handleVerifyProof}
            disabled={verifying}
          >
            {verifying ? 'Verificando...' : 'Verificar Prueba'}
          </button>

          {verificationResult !== null && (
            <div className={verificationResult ? 'valid' : 'invalid'}>
              {verificationResult ? '✅ Válida' : '❌ Inválida'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

## 8. App Setup

```typescript
// App.tsx

import { SemaphoreProvider } from './context/SemaphoreContext';
import { IdentityManager } from './components/IdentityManager';
import { GroupManager } from './components/GroupManager';
import { ProofGenerator } from './components/ProofGenerator';

function App() {
  return (
    <SemaphoreProvider>
      <div className="app">
        <h1>Semaphore Demo</h1>
        <div className="layout">
          <IdentityManager />
          <GroupManager />
          <ProofGenerator />
        </div>
      </div>
    </SemaphoreProvider>
  );
}

export default App;
```

## Mejores Prácticas

### 1. Seguridad de Identidades
```typescript
// ✅ BIEN: Usar seed para recuperación
const seed = crypto.randomUUID(); // O derivar de password
const identity = new Identity(seed);
secureStorage.save('identity-seed', seed);

// ❌ MAL: Exponer claves privadas
console.log(identity.nullifier); // NUNCA hacer esto
```

### 2. Validación de Pertenencia
```typescript
// Siempre verificar antes de generar prueba
const isMember = group.members.includes(identity.commitment.toString());
if (!isMember) {
  throw new Error('Identity not in group');
}
```

### 3. Manejo de Nullifiers (Backend)
```typescript
// Base de datos para nullifiers usados
interface NullifierRecord {
  hash: string;
  scope: string;
  usedAt: Date;
}

// Verificar antes de aceptar acción
const exists = await db.nullifiers.findOne({
  hash: nullifierHash,
  scope: externalNullifier
});

if (exists) {
  throw new Error('Action already performed in this scope');
}

// Guardar después de verificar prueba
await db.nullifiers.create({
  hash: nullifierHash,
  scope: externalNullifier,
  usedAt: new Date()
});
```

## Referencias

- Proyecto analizado: ZKWT (`/Users/francoperez/repos/proyectos-lokos/ZKWT/`)
- Conceptos fundamentales: `research/libraries/semaphore/conceptos-fundamentales.md`
- Aplicación a Buchon: `research/buchon_mvp.md`

---

## Historial de Cambios
- 2025-10-05: Creación inicial basada en análisis de ZKWT
