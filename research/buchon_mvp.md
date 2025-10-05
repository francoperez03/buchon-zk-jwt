# BUCHON 🕵️‍♂️  
**Anonymous Whistleblower Platform (MVP con Semaphore)**

> **Nota**: Este archivo fue movido desde la raíz del proyecto a `research/` como parte del sistema PRP.

## 🎯 Objetivo
Plataforma mínima que permite a los empleados de una organización reportar hechos de corrupción o irregularidades de forma **anónima**, garantizando:
- **Prueba criptográfica de pertenencia** a la organización (Semaphore).
- **Unicidad de acción** en un período (nullifier).
- **Privacidad de contenido** (payload cifrado y almacenado por CID).
- **Gestión de denuncias** por reviewers y admins sin exponer identidades.

---

## 🏗️ Arquitectura General
Separación en capas clara:

```
frontend/ (Vite + React)
backend/  (Node + Express, DI por interfaces)
 ├── infrastructure/   # drivers concretos: Mongo, Redis, File/IPFS
 ├── services/         # lógica de negocio: ReportService, UserService
 ├── interfaces/       # contratos (ports) de repositorios y providers
 └── app.ts            # arranque, inyección de dependencias
```

### Principios
- **Inyección por interfaces**: ningún servicio conoce implementaciones concretas.
- **Infraestructura plug-in**: se puede mockear en tests.
- **Scope estricto**: solo lo definido aquí.

---

## 👥 Roles y Grupos
- **Admin**  
  - Aprueba/rechaza usuarios.  
  - Gestiona roles (promover a Reviewer).  
  - Lista todas las denuncias.  

- **Reviewer (Compliance)**  
  - Lista denuncias.  
  - Asigna y cambia estado (UNDER_REVIEW, RESOLVED, REJECTED).  

- **Worker**  
  - Crea denuncias.  

> Cada rol corresponde a un **grupo Semaphore** (`Admins`, `Reviewers`, `Workers`).  
> Toda acción sensible requiere `verifyProof`.

---

## 📜 Estados del Caso
- `NEW` → creado por Worker.  
- `UNDER_REVIEW` → asignado a un Reviewer.  
- `RESOLVED` → cerrado como válido.  
- `REJECTED` → cerrado como descartado.

---

## 🔐 Flujos de Usuario

### 1. Alta de Usuario
- El usuario crea su **Semaphore Identity** local (seed).  
- Envía **identity commitment** al backend (`/enroll/request`).  
- Admin aprueba y agrega commitment a grupo `Workers`.  
- Root del grupo actualizado y publicado (`/group/root/:role`).  

### 2. Crear Denuncia (Worker)
- Worker cifra contenido → obtiene `payloadCID`.  
- Genera `signal = H("report:"+payloadCID)`.  
- Genera `externalNullifier = H("org:reports:YYYYMMDD")` (una denuncia/día).  
- Genera `proof` con identidad y root vigente.  
- Envía a `/report` junto con `nullifierHash`.  
- Backend verifica y guarda `Case` con estado `NEW`.

### 3. Gestionar Denuncias (Reviewer/Admin)
- Reviewer/Admin presenta `proof` de su grupo.  
- Lista denuncias (`/reports`).  
- Puede:  
  - Asignar caso → `UNDER_REVIEW`.  
  - Cerrar caso → `RESOLVED` o `REJECTED`.

---

## 🛠️ Endpoints

### Auth/Group
- `POST /enroll/request`  
  → `{ identityCommitment }`  
- `POST /admin/enroll/approve`  
  → `{ commitment, role }`  
- `GET /group/root/:role`  
  → retorna root vigente para ese rol.

### Reports
- `POST /report`  
  → `{ proof, merkleRoot, nullifierHash, externalNullifier, signal, payloadCID }`  
- `GET /reports`  
  → requiere proof de Reviewer/Admin.  
- `PATCH /reports/:id/assign`  
  → `{ assignee }` → estado `UNDER_REVIEW`.  
- `PATCH /reports/:id/close`  
  → `{ resolution: "RESOLVED"|"REJECTED", note? }`.

### Users (solo Admin)
- `GET /admin/users/pending`  
- `POST /admin/users/:id/approve`  
- `POST /admin/users/:id/role`

---

## 🗄️ Modelo de Datos

### UserShell
```ts
{
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}
```

### Membership
```ts
{
  userId: string;
  commitment: string;
  role: "Worker" | "Reviewer" | "Admin";
  addedAt: Date;
}
```

### GroupState
```ts
{
  role: string;
  merkleRoot: string;
  updatedAt: Date;
}
```

### Case
```ts
{
  id: string;
  cid: string;               // payload cifrado
  state: "NEW"|"UNDER_REVIEW"|"RESOLVED"|"REJECTED";
  createdAt: Date;
  updatedAt: Date;
  assignedTo?: string;       // Reviewer id
}
```

### Nullifier
```ts
{
  hash: string;
  scope: string;
  usedAt: Date;
}
```

---

## 🔒 Seguridad / Criptografía
- **Semaphore**: pruebas de membresía + nullifiers para unicidad.  
- **External Nullifier**: coarse (ej. 1 denuncia/día).  
- **Signal**: hash de `report:CID`.  
- **Anti-replay**: tabla de `Nullifier` usada.  
- **Cifrado**: cliente cifra payload antes de subir; backend guarda solo CID.  
- **Root publication**: `GET /group/root/:role` para obtener el Merkle root actual.

---

## 🖥️ Frontend (Vite + React)
- **Views**:
  - `EnrollPage`: genera identidad, envía commitment.  
  - `ReportPage`: formulario de denuncia (cifrar + enviar proof).  
  - `DashboardPage` (Reviewer/Admin): lista denuncias y cambiar estado.  
- **Libs**: `@zk-kit/semaphore`, `ethers` (si root se publica on-chain), `axios`.

---

## ⚙️ Backend (Node + Express)
- **Interfaces**:
  - `IUserRepository` (save, findPending, approve).  
  - `IReportRepository` (create, list, updateState).  
  - `INullifierRepository` (exists, save).  
  - `IGroupProvider` (getRoot, updateRoot).  
- **Services**:
  - `UserService` (enroll, approve).  
  - `ReportService` (submit, assign, close).  
  - `ProofService` (verifySemaphoreProof).  
- **Infra**:
  - MongoDB para repositorios.  
  - IPFS driver para payload.  
  - Express server `app.ts` con inyección de dependencias.

---

## 🧩 Roadmap de Desarrollo (Hack MVP)
1. **Infra básica**: Express + repos en memoria + endpoint `/group/root`.  
2. **Enroll flow**: request/approve usuario → update root.  
3. **Report flow**: generar/verificar proof → guardar Case → nullifier anti-replay.  
4. **Dashboard simple**: listar, asignar, cerrar casos.  
5. **Demo script**:  
   - Crear Admin, aprobar 1 Worker y 1 Reviewer.  
   - Worker crea denuncia.  
   - Reviewer la ve y la resuelve.

---

## ✅ Checklist
- [ ] Root server listo (memoria o Mongo).  
- [ ] Endpoints enroll + approve.  
- [ ] Submit report con prueba Semaphore.  
- [ ] Nullifier store (anti-replay).  
- [ ] Dashboard reviewer (list + close).  
- [ ] Cifrado cliente (demo con AES-GCM).  
- [ ] Pitch: demo de caso end-to-end.
