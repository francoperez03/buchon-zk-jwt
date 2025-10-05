# Buchon Frontend - PoC

Frontend PoC para Buchon - Plataforma de denuncias anónimas con Zero-Knowledge Proofs.

## 🚀 Quick Start

### Requisitos
- Node.js >= 18
- Backend de Buchon corriendo en `http://localhost:3000`

### Instalación

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

## 📋 Scripts Disponibles

```bash
npm run dev      # Desarrollo con hot reload
npm run build    # Build para producción
npm run preview  # Preview del build
npm run lint     # Linting con ESLint
```

## 🏗️ Estructura del Proyecto

```
src/
├── components/     # Componentes React
│   ├── IdentityManager.tsx
│   ├── EnrollmentForm.tsx
│   ├── AdminPanel.tsx
│   ├── ReportForm.tsx
│   └── ReportsList.tsx
├── contexts/       # React Contexts
│   └── IdentityContext.tsx
├── api/            # API Client
│   └── buchonApi.ts
├── types/          # TypeScript types
├── utils/          # Utilidades
├── App.tsx         # Componente principal
└── main.tsx        # Entry point
```

## 🎯 Flujo del PoC

### 1. Crear Identidad (Identity tab)
- Genera una identidad Semaphore local
- Se guarda en localStorage
- Muestra el commitment

### 2. Solicitar Enrollment (Enroll tab)
- Envía el commitment al backend
- Espera aprobación de admin
- Muestra estado (pending/approved/rejected)

### 3. Aprobar Usuario (Admin tab)
- Lista usuarios pending
- Botones para aprobar/rechazar
- Selección de rol (Worker/Reviewer/Admin)

### 4. Crear Denuncia (Create Report tab)
- Formulario de denuncia
- Genera proof ZK localmente
- Envía proof + contenido al backend

### 5. Ver Denuncias (View Reports tab)
- Lista todas las denuncias
- Muestra: ID, estado, fecha
- Opción de ver contenido

## 🔧 Configuración

El frontend se conecta al backend en `http://localhost:3000` por defecto.

Para cambiar la URL del backend, edita `src/api/buchonApi.ts`:

```typescript
const API_BASE_URL = 'http://localhost:3000';
```

## 🧪 Testing Manual

### Flujo Completo E2E

1. **Crear identidad**
   - Ir a Identity tab
   - Click "Create Identity"
   - Copiar commitment

2. **Enrollar**
   - Ir a Enroll tab
   - El commitment se auto-completa
   - Click "Request Enrollment"
   - Estado: PENDING

3. **Aprobar (en otra ventana/navegador)**
   - Ir a Admin tab
   - Ver usuario pending
   - Seleccionar rol "Worker"
   - Click "Approve"

4. **Crear reporte**
   - Ir a Create Report tab
   - Llenar formulario
   - Click "Generate Proof & Submit"
   - Esperar verificación ZK

5. **Ver reportes**
   - Ir a View Reports tab
   - Ver lista de denuncias

## 🎨 Tecnologías

- **Vite**: Build tool
- **React 18**: UI framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **@semaphore-protocol/identity**: Identity management
- **@semaphore-protocol/proof**: Proof generation
- **@semaphore-protocol/group**: Group management
- **Axios**: HTTP client

## 📝 Notas del PoC

### Simplificaciones
- ❌ Sin cifrado AES-GCM (contenido en texto plano)
- ❌ Sin React Router (navegación simple)
- ❌ Sin validaciones complejas
- ❌ Sin manejo avanzado de errores
- ❌ UI básica (funcional, no pulida)

### Enfoque
✅ Demostrar que el flujo E2E funciona
✅ Proofs ZK REALES con Semaphore
✅ Integración completa con backend
✅ Anti-replay funcionando

## 🐛 Troubleshooting

### Error: "Network Error"
- Verifica que el backend esté corriendo en puerto 3000
- Revisa CORS en el backend

### Error: "Invalid proof"
- Verifica que el grupo tenga miembros
- Asegúrate de que el merkle root sea el actual
- Revisa que el identity esté aprobado

### Error: "Nullifier already used"
- El nullifier se genera por acción
- No puedes reportar dos veces con mismo nullifier/scope
- Cambia el externalNullifier o espera

## 🔗 Enlaces

- **Backend API Docs**: `../backend/API.md`
- **Semaphore Protocol**: https://semaphore.pse.dev
- **Project Overview**: `../PROJECT_OVERVIEW.md`

---

**Desarrollado con ❤️ como parte del proyecto Buchon**
