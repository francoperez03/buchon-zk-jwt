# PRP: Sistema de Autenticación Básico

**Fecha de Creación:** 2025-10-05  
**Autor:** Sistema PRP  
**Status:** Ejemplo / Template  
**Confianza de Implementación:** 8/10

> **NOTA:** Este es un PRP de ejemplo para mostrar la estructura. No es para implementación real.

## 1. Overview

### Descripción del Feature
Implementar un sistema de autenticación básico que permita a los usuarios registrarse, iniciar sesión y cerrar sesión. Incluye manejo de tokens JWT y persistencia de sesión.

### Objetivos
- [ ] Formularios de registro e inicio de sesión
- [ ] Validación de credenciales
- [ ] Generación y validación de JWT tokens
- [ ] Persistencia de sesión (localStorage)
- [ ] Rutas protegidas
- [ ] Manejo de estados de autenticación

### Contexto Arquitectónico
**Referencia:** `PROJECT_OVERVIEW.md` - Sección de Autenticación

Este feature implementa la capa de autenticación base que será usada por todos los demás features que requieran identificación de usuario. Se integra con:
- Backend API para validación de credenciales
- State management para estado global de usuario
- Router para protección de rutas

## 2. Investigación y Referencias

### Investigación Consolidada
**Archivo Principal:** `research/features/autenticacion-basica.md`

### Research Files Relevantes
- `research/architecture/current-state.md` - Patrones de arquitectura del proyecto
- `research/patterns/data-fetching.md` - Cómo hacer requests al backend
- `research/patterns/error-handling.md` - Manejo de errores de auth
- `research/libraries/jwt/basics.md` - JWT fundamentals (crear este archivo)

### Patrones del Codebase a Seguir
1. **API Routes Pattern**: `src/api/users.ts` (líneas 10-45)
   - Estructura de endpoints
   - Manejo de responses
   
2. **Form Validation**: `src/components/forms/ContactForm.tsx` (líneas 20-80)
   - Patrón de validación
   - Manejo de errores de formulario

3. **State Management**: `src/stores/userStore.ts` (líneas 1-50)
   - Estructura de stores
   - Actions y getters

### Documentación Externa
- [JWT.io - Introduction](https://jwt.io/introduction) - Conceptos básicos de JWT
- [MDN - localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) - Almacenamiento local
- [OWASP Authentication Cheatsheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) - Seguridad

### Gotchas y Consideraciones
- [ ] JWTs no deben contener información sensible (está en base64, no encriptado)
- [ ] localStorage es vulnerable a XSS - considerar httpOnly cookies en futuro
- [ ] Implementar refresh tokens para sesiones largas (fase futura)
- [ ] Rate limiting en endpoints de login para prevenir brute force

## 3. Diseño Técnico

### Flujo de Datos

```
[Login Form] → [POST /api/auth/login] → [Backend Validation]
                                                ↓
                                        [Generate JWT]
                                                ↓
                                        [Return Token]
                                                ↓
    [Store in localStorage] ← [Auth Hook] ← [Response]
                ↓
        [Update Auth State]
                ↓
        [Redirect to Dashboard]
```

### Componentes Principales

#### 3.1 API Routes

**Archivo:** `src/api/auth.ts`
```typescript
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
  error?: string;
}

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });

  return response.json();
}

export async function register(data: RegisterRequest): Promise<RegisterResponse> {
  // Similar implementation
}

export async function logout(): Promise<void> {
  localStorage.removeItem('auth_token');
}
```

**Patrón a Seguir:** Estructura de API routes existente en `PROJECT_OVERVIEW.md`

#### 3.2 Data Fetching / Auth Hook

**Archivo:** `src/hooks/useAuth.ts`
```typescript
import { useState, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, logout as apiLogout } from '@/api/auth';
import { useAuthStore } from '@/stores/authStore';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setUser, clearUser } = useAuthStore();

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiLogin({ email, password });
      
      if (response.success && response.token && response.user) {
        localStorage.setItem('auth_token', response.token);
        setUser(response.user);
        return { success: true };
      }
      
      setError(response.error || 'Login failed');
      return { success: false, error: response.error };
      
    } catch (err) {
      const errorMessage = 'Connection error';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  const logout = useCallback(() => {
    apiLogout();
    clearUser();
  }, [clearUser]);

  return { login, logout, loading, error };
}
```

**Patrón a Seguir:** `research/patterns/data-fetching.md`

#### 3.3 State Management

**Archivo:** `src/stores/authStore.ts`
```typescript
import { create } from 'zustand'; // O tu state manager preferido

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  
  setUser: (user) => set({ user, isAuthenticated: true }),
  
  clearUser: () => set({ user: null, isAuthenticated: false })
}));
```

**Patrón a Seguir:** Stores existentes según `PROJECT_OVERVIEW.md`

#### 3.4 UI Components

**Archivo:** `src/components/auth/LoginForm.tsx`
```typescript
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router'; // O tu router

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await login(email, password);
    
    if (result.success) {
      router.push('/dashboard');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      
      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      
      {error && <div className="error">{error}</div>}
      
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

**Archivo:** `src/components/auth/ProtectedRoute.tsx`
```typescript
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuthStore } from '@/stores/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  return <>{children}</>;
}
```

**Patrón a Seguir:** `research/ui-components/patterns.md`

### TypeScript Types

**Archivo:** `src/types/auth.ts`
```typescript
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  name: string;
  confirmPassword: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  error?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
}
```

### Manejo de Errores

**Estrategia:** Según `research/patterns/error-handling.md`

```typescript
class AuthError extends Error {
  constructor(
    message: string,
    public code: 'INVALID_CREDENTIALS' | 'TOKEN_EXPIRED' | 'UNAUTHORIZED'
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

// Uso en hook
if (response.status === 401) {
  throw new AuthError('Invalid credentials', 'INVALID_CREDENTIALS');
}
```

### Loading States

```typescript
// En componentes
{loading && <LoadingSpinner />}
{!loading && <FormContent />}

// En botones
<button disabled={loading}>
  {loading ? 'Processing...' : 'Submit'}
</button>
```

## 4. Plan de Implementación

### Fase 1: Setup y Tipos
- [ ] Crear archivo de tipos `src/types/auth.ts`
- [ ] Definir interfaces para User, Credentials, Responses
- [ ] Exportar todos los tipos necesarios

### Fase 2: Backend/API Layer
- [ ] Crear `src/api/auth.ts` con funciones de API
- [ ] Implementar `login()`
- [ ] Implementar `register()`
- [ ] Implementar `logout()`
- [ ] Añadir manejo de errores

### Fase 3: State Management
- [ ] Crear `src/stores/authStore.ts`
- [ ] Definir AuthState interface
- [ ] Implementar actions: setUser, clearUser
- [ ] Agregar persistencia con localStorage sync

### Fase 4: Custom Hook
- [ ] Crear `src/hooks/useAuth.ts`
- [ ] Implementar login logic
- [ ] Implementar logout logic
- [ ] Integrar con authStore
- [ ] Manejar loading y error states

### Fase 5: UI Components
- [ ] Crear `LoginForm.tsx`
- [ ] Crear `RegisterForm.tsx`
- [ ] Crear `ProtectedRoute.tsx` component
- [ ] Añadir validación de formularios
- [ ] Implementar loading states
- [ ] Añadir mensajes de error

### Fase 6: Integración
- [ ] Configurar rutas `/login` y `/register`
- [ ] Proteger rutas privadas con `ProtectedRoute`
- [ ] Implementar auto-login desde localStorage
- [ ] Añadir botón de logout en navbar

### Fase 7: Testing
- [ ] Tests unitarios para authStore
- [ ] Tests para useAuth hook
- [ ] Tests de integración para flujo completo
- [ ] Validar edge cases (token expirado, etc.)

## 5. Validation Gates

### Pre-Implementation
```bash
# Verificar estructura existe
ls -la src/{api,hooks,stores,components/auth,types}
```

### Durante Implementation
```bash
# Type checking continuo
npx tsc --noEmit --watch
```

### Post-Implementation
```bash
# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Tests
npm run test

# Build
npm run build

# Dev server - probar manualmente
npm run dev
# Verificar:
# 1. Login funciona
# 2. Registro funciona
# 3. Logout funciona
# 4. Rutas protegidas redirigen
# 5. Sesión persiste en refresh
```

### Criterios de Éxito
- [ ] Todos los validation gates pasan
- [ ] No hay errores de TypeScript
- [ ] No hay warnings de linter
- [ ] Tests pasan (cuando se agreguen)
- [ ] Build exitoso
- [ ] Login/logout funciona en dev
- [ ] Rutas protegidas funcionan correctamente
- [ ] Sesión persiste después de refresh

## 6. Consideraciones Especiales

### Autenticación
- Tokens JWT guardados en localStorage (fase 1)
- En futuro: migrar a httpOnly cookies para mejor seguridad
- Implementar refresh tokens en fase posterior

### Security
- **No** guardar contraseñas en estado
- **No** logear tokens
- Validar inputs del lado del cliente Y servidor
- Implementar rate limiting en backend

### Performance
- Lazy load componentes de auth
- Memoizar funciones de auth hook
- Evitar re-renders innecesarios del authStore

### Accesibilidad
- Labels apropiados en formularios
- Mensajes de error descriptivos
- Focus management en errores
- ARIA attributes donde sea necesario

## 7. Dependencias

### Nuevas Dependencias
```json
{
  "dependencies": {
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3"
  },
  "devDependencies": {
    "@types/jsonwebtoken": "^9.0.0",
    "@types/bcryptjs": "^2.4.0"
  }
}
```

### Dependencias Internas
- Depende de: Router configurado, Store configurado
- Requerido por: Todos los features que requieren autenticación

## 8. Rollback Plan

En caso de problemas:
```bash
# Revertir commits
git revert <commit-hash>

# O restaurar archivos específicos
git checkout main -- src/api/auth.ts src/stores/authStore.ts

# Limpiar localStorage en cliente
localStorage.clear()
```

## 9. Documentación

### Actualizar
- [ ] `PROJECT_OVERVIEW.md` - Agregar sección de autenticación
- [ ] `research/authentication/auth-flow.md` - Documentar flujo implementado
- [ ] `.cursorrules` - Agregar convenciones de auth

### Crear
- [ ] `src/components/auth/README.md` - Documentar componentes de auth
- [ ] `research/libraries/jwt/implementation.md` - Decisiones de JWT
- [ ] Comentarios JSDoc en funciones públicas

## 10. Notas Adicionales

### Mejoras Futuras
- Implementar refresh tokens
- Migrar a httpOnly cookies
- Agregar autenticación de 2 factores
- Implementar "Remember me"
- Social auth (Google, GitHub, etc.)

### Deuda Técnica Conocida
- localStorage no es la solución más segura (migrar a cookies)
- Falta rate limiting en endpoints
- Tests pendientes

---

## Meta

### Historial de Cambios
- 2025-10-05: Creación inicial del PRP de ejemplo

### Referencias Rápidas
- Investigación: `research/features/autenticacion-basica.md`
- Arquitectura: `PROJECT_OVERVIEW.md`
- Patrones: `research/patterns/error-handling.md`, `research/patterns/data-fetching.md`
- Security: [OWASP Auth Cheatsheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
