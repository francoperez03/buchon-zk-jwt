# Semaphore - Patrón de Context Provider (ZKWT)

**Última Actualización:** 2025-10-05  
**Basado en:** `/Users/francoperez/repos/proyectos-lokos/ZKWT/src/components/GroupProvider.tsx`

## Resumen

Análisis del patrón de Context Provider usado en ZKWT para gestionar estado global de Semaphore. Este patrón centraliza la lógica de grupos, identidades y persistencia.

## Arquitectura del Pattern

```
GroupProvider (Context Provider)
    ├── State Management (useState)
    │   ├── groups: Record<string, StoredGroup>
    │   └── identities: Record<string, StoredIdentity>
    ├── Persistence (localStorage)
    │   ├── loadGroups() - Cargar al iniciar
    │   ├── saveGroups() - Guardar en cada cambio
    │   ├── loadIdentities()
    │   └── saveIdentities()
    └── Actions (mutations)
        ├── addGroup()
        ├── addMember()
        ├── addIdentity()
        └── removeIdentity()
```

## Implementación Completa

### 1. Tipos TypeScript

```typescript
// types/index.ts

export interface StoredGroup {
  name: string;
  depth: number;
  members: string[];  // Array de commitments en string
  root: string;       // Merkle root en string
  createdAt: string;  // ISO date string
}

export interface StoredIdentity {
  id: string;
  name: string;
  commitment: string;
  createdAt: string;
}
```

### 2. Utilidades de Storage

```typescript
// utils/storage.ts

const STORAGE_KEYS = {
  GROUPS: 'semaphore:groups',
  IDENTITIES: 'semaphore:identities'
} as const;

export function loadGroups(): Record<string, StoredGroup> {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.GROUPS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error loading groups:', error);
    return {};
  }
}

export function saveGroups(groups: Record<string, StoredGroup>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
  } catch (error) {
    console.error('Error saving groups:', error);
  }
}

export function loadIdentities(): Record<string, StoredIdentity> {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.IDENTITIES);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error loading identities:', error);
    return {};
  }
}

export function saveIdentities(identities: Record<string, StoredIdentity>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.IDENTITIES, JSON.stringify(identities));
  } catch (error) {
    console.error('Error saving identities:', error);
  }
}
```

### 3. Context Definition

```typescript
// context/GroupContext.ts

import { createContext } from 'react';
import type { StoredGroup, StoredIdentity } from '../types';

export interface GroupContextType {
  groups: Record<string, StoredGroup>;
  identities: Record<string, StoredIdentity>;
  addGroup: (name: string) => string;
  addMember: (groupId: string, commitment: string) => void;
  addIdentity: (name: string, commitment: string) => string;
  removeIdentity: (identityId: string) => void;
}

export const GroupCtx = createContext<GroupContextType | null>(null);
```

### 4. Provider Implementation

```typescript
// components/GroupProvider.tsx

import { useState } from "react";
import type { ReactNode } from "react";
import { Group } from "@semaphore-protocol/group";
import { v4 as uuidv4 } from "uuid";
import type { StoredGroup, StoredIdentity } from '../types';
import { loadGroups, saveGroups, loadIdentities, saveIdentities } from '../utils/storage';
import { GroupCtx } from '../context/GroupContext';

interface GroupProviderProps {
  children: ReactNode;
}

export function GroupProvider({ children }: GroupProviderProps) {
  // Estado cargado desde localStorage al iniciar
  const [groups, setGroups] = useState<Record<string, StoredGroup>>(loadGroups());
  const [identities, setIdentities] = useState<Record<string, StoredIdentity>>(loadIdentities());

  // Crear nuevo grupo
  const addGroup = (name: string): string => {
    const id = uuidv4(); // UUID para el grupo
    const group = new Group(); // Grupo Semaphore vacío
    
    const storedGroup: StoredGroup = { 
      name, 
      depth: 20,  // Profundidad del Merkle tree (hardcoded)
      members: [], 
      root: group.root.toString(),  // Root inicial del árbol vacío
      createdAt: new Date().toISOString()
    };
    
    const newGroups = { ...groups, [id]: storedGroup };
    setGroups(newGroups);
    saveGroups(newGroups);  // Persistir inmediatamente
    
    return id; // Retornar ID del grupo creado
  };

  // Agregar miembro a un grupo existente
  const addMember = (groupId: string, commitment: string): void => {
    const storedGroup = groups[groupId];
    if (!storedGroup) return;
    
    // Recrear el grupo Semaphore desde los miembros guardados
    const group = new Group(storedGroup.members.map(BigInt));
    
    // Agregar nuevo miembro
    group.addMember(BigInt(commitment));
    
    // Actualizar estado con nuevos miembros y root
    const updatedGroups = {
      ...groups,
      [groupId]: { 
        ...storedGroup, 
        members: group.members.map(m => m.toString()),  // Convertir BigInt a string
        root: group.root.toString()  // Actualizar root
      },
    };
    
    setGroups(updatedGroups);
    saveGroups(updatedGroups);  // Persistir inmediatamente
  };

  // Crear nueva identidad
  const addIdentity = (name: string, commitment: string): string => {
    const id = uuidv4(); // UUID para la identidad
    
    const identity: StoredIdentity = {
      id,
      name,
      commitment,
      createdAt: new Date().toISOString()
    };
    
    const newIdentities = { ...identities, [id]: identity };
    setIdentities(newIdentities);
    saveIdentities(newIdentities);  // Persistir inmediatamente
    
    return id; // Retornar ID de la identidad creada
  };

  // Eliminar identidad
  const removeIdentity = (identityId: string): void => {
    const { [identityId]: _, ...remaining } = identities;
    setIdentities(remaining);
    saveIdentities(remaining);  // Persistir inmediatamente
  };

  return (
    <GroupCtx.Provider value={{ 
      groups, 
      identities, 
      addGroup, 
      addMember, 
      addIdentity, 
      removeIdentity 
    }}>
      {children}
    </GroupCtx.Provider>
  );
}
```

### 5. Custom Hook para Consumir el Context

```typescript
// hooks/useGroups.ts

import { useContext } from "react";
import { GroupCtx } from '../context/GroupContext';

export const useGroups = () => {
  const ctx = useContext(GroupCtx);
  
  if (!ctx) {
    throw new Error("useGroups debe usarse dentro de GroupProvider");
  }
  
  return ctx;
};
```

### 6. Uso en App

```typescript
// App.tsx

import { GroupProvider } from './components/GroupProvider';
import { IdentityManager } from './components/IdentityManager';
import { GroupManager } from './components/GroupManager';
import { ProofGenerator } from './components/ProofGenerator';

function App() {
  return (
    <GroupProvider>
      <div className="app">
        <h1>Semaphore ZKWT</h1>
        <div className="grid">
          <IdentityManager />
          <GroupManager />
          <ProofGenerator />
        </div>
      </div>
    </GroupProvider>
  );
}

export default App;
```

### 7. Uso en Componentes

```typescript
// components/IdentityManager.tsx

import { useState } from 'react';
import { Identity } from '@semaphore-protocol/identity';
import { useGroups } from '../hooks/useGroups';

export function IdentityManager() {
  const { identities, addIdentity } = useGroups();
  const [name, setName] = useState('');

  const handleCreate = () => {
    const identity = new Identity();
    const id = addIdentity(name, identity.commitment.toString());
    console.log('Identity created:', id);
  };

  return (
    <div>
      <h2>Identidades ({Object.keys(identities).length})</h2>
      <input 
        value={name} 
        onChange={(e) => setName(e.target.value)} 
      />
      <button onClick={handleCreate}>Crear</button>
      
      {Object.entries(identities).map(([id, identity]) => (
        <div key={id}>
          <strong>{identity.name}</strong>
          <code>{identity.commitment}</code>
        </div>
      ))}
    </div>
  );
}
```

## Patrones y Decisiones de Diseño

### 1. Persistencia Inmediata

```typescript
// ✅ PATRÓN: Guardar inmediatamente después de cada mutación
const addGroup = (name: string) => {
  const newGroups = { ...groups, [id]: group };
  setGroups(newGroups);
  saveGroups(newGroups);  // ⚠️ Importante: usar newGroups, no groups
  return id;
};

// ❌ NO HACER: Usar estado anterior (puede estar desactualizado)
const addGroup = (name: string) => {
  setGroups({ ...groups, [id]: group });
  saveGroups(groups);  // ❌ groups aún tiene valor anterior!
};
```

### 2. Conversión BigInt ↔️ String

```typescript
// Los BigInt no son serializables a JSON, por eso se convierten a string

// Guardar: BigInt → String
const members = group.members.map(m => m.toString());
const root = group.root.toString();

// Cargar: String → BigInt
const group = new Group(storedGroup.members.map(BigInt));
group.addMember(BigInt(commitment));
```

### 3. Recreación del Grupo Semaphore

```typescript
// Para modificar un grupo, primero se recrea desde los miembros guardados
const addMember = (groupId: string, commitment: string) => {
  const storedGroup = groups[groupId];
  
  // Recrear el grupo con los miembros existentes
  const group = new Group(storedGroup.members.map(BigInt));
  
  // Ahora podemos modificarlo
  group.addMember(BigInt(commitment));
  
  // Guardar el nuevo estado
  // ...
};
```

**¿Por qué?** Porque `Group` de Semaphore construye internamente el Merkle tree. No se puede serializar el objeto completo a JSON, solo sus propiedades básicas.

### 4. Record<string, T> para Colecciones

```typescript
// ✅ Uso de Record para acceso O(1)
const groups: Record<string, StoredGroup> = {
  'uuid-1': { name: 'Grupo A', ... },
  'uuid-2': { name: 'Grupo B', ... }
};

// Acceso rápido por ID
const group = groups[groupId];

// Iteración cuando se necesita
Object.entries(groups).map(([id, group]) => {
  // ...
});
```

**Ventajas:**
- Acceso rápido por ID (O(1))
- Fácil de actualizar inmutablemente
- Serializable a JSON

### 5. Retornar ID en Creación

```typescript
// ✅ Retornar ID permite usar el recurso inmediatamente
const groupId = addGroup('Mi Grupo');
addMember(groupId, someCommitment);

// vs

// ❌ Sin retorno, necesitas buscar el grupo recién creado
addGroup('Mi Grupo');
const lastGroup = Object.values(groups).sort(...)[0]; // Complicado
```

## Mejoras Sugeridas para Buchon

### 1. Manejo de Errores

```typescript
const addMember = (groupId: string, commitment: string): void => {
  const storedGroup = groups[groupId];
  
  // ✅ Validación con error descriptivo
  if (!storedGroup) {
    throw new Error(`Group ${groupId} not found`);
  }
  
  // ✅ Validar commitment
  if (!commitment || typeof commitment !== 'string') {
    throw new Error('Invalid commitment');
  }
  
  // ✅ Validar duplicados
  if (storedGroup.members.includes(commitment)) {
    throw new Error('Member already in group');
  }
  
  // Proceder con la operación
  // ...
};
```

### 2. Callbacks de Éxito/Error

```typescript
interface AddMemberOptions {
  onSuccess?: (groupId: string, commitment: string) => void;
  onError?: (error: Error) => void;
}

const addMember = (
  groupId: string, 
  commitment: string, 
  options?: AddMemberOptions
): void => {
  try {
    // Lógica de agregar miembro
    // ...
    
    options?.onSuccess?.(groupId, commitment);
  } catch (error) {
    options?.onError?.(error as Error);
    throw error; // Re-throw si es necesario
  }
};
```

### 3. Async para Persistencia

```typescript
// Si en el futuro usas API en lugar de localStorage
const addGroup = async (name: string): Promise<string> => {
  const id = uuidv4();
  const group = new Group();
  
  const storedGroup: StoredGroup = { 
    name, 
    depth: 20, 
    members: [], 
    root: group.root.toString(),
    createdAt: new Date().toISOString()
  };
  
  const newGroups = { ...groups, [id]: storedGroup };
  
  // Persistir en API
  await api.createGroup(storedGroup);
  
  // Actualizar estado local solo si API tuvo éxito
  setGroups(newGroups);
  
  return id;
};
```

### 4. Separar Concerns

```typescript
// Separar lógica de negocio del Context Provider

// services/SemaphoreService.ts
export class SemaphoreService {
  static createGroup(name: string): StoredGroup {
    const group = new Group();
    return {
      name,
      depth: 20,
      members: [],
      root: group.root.toString(),
      createdAt: new Date().toISOString()
    };
  }
  
  static addMemberToGroup(
    storedGroup: StoredGroup, 
    commitment: string
  ): StoredGroup {
    const group = new Group(storedGroup.members.map(BigInt));
    group.addMember(BigInt(commitment));
    
    return {
      ...storedGroup,
      members: group.members.map(m => m.toString()),
      root: group.root.toString()
    };
  }
}

// GroupProvider.tsx - Solo maneja estado y persistencia
const addGroup = (name: string): string => {
  const id = uuidv4();
  const storedGroup = SemaphoreService.createGroup(name);
  
  const newGroups = { ...groups, [id]: storedGroup };
  setGroups(newGroups);
  saveGroups(newGroups);
  
  return id;
};
```

## Aplicación a Buchon

Para el proyecto Buchon, este patrón se puede adaptar para:

1. **Gestión de Grupos de Roles** (Workers, Reviewers, Admins)
2. **Tracking de Identidades** de usuarios aprobados
3. **Persistencia** de roots de grupos publicados
4. **Historial** de cambios en membresías

Ver:
- `research/buchon_mvp.md` - Requisitos de Buchon
- `research/libraries/semaphore/implementacion-buchon.md` - Implementación específica

## Referencias

- Código fuente: `/Users/francoperez/repos/proyectos-lokos/ZKWT/src/components/GroupProvider.tsx`
- Context Pattern: [React Context](https://react.dev/reference/react/useContext)
- Semaphore Docs: [Official Documentation](https://docs.semaphore.pse.dev/)

---

## Historial de Cambios
- 2025-10-05: Creación inicial basada en análisis de GroupProvider.tsx
