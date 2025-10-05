# Patrones de Manejo de Errores

**Última Actualización:** 2025-10-05  
**Autor:** Sistema PRP

## Resumen
Documento que establece los patrones y mejores prácticas para manejo de errores en el proyecto Buchon.

## Puntos Clave
- Clasificar errores por tipo (red, validación, autenticación, etc.)
- Proporcionar mensajes claros al usuario
- Logging apropiado para debugging
- Recuperación automática cuando sea posible
- Never fail silently

## Tipos de Errores

### 1. Network Errors
Errores de conectividad, timeouts, etc.

```typescript
class NetworkError extends Error {
  constructor(
    message: string,
    public status?: number,
    public statusText?: string
  ) {
    super(message);
    this.name = 'NetworkError';
  }
}

// Uso
if (!response.ok) {
  throw new NetworkError(
    'Request failed',
    response.status,
    response.statusText
  );
}
```

### 2. Validation Errors
Errores de validación de datos

```typescript
class ValidationError extends Error {
  constructor(
    message: string,
    public fields: Record<string, string>
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Uso
throw new ValidationError('Invalid form data', {
  email: 'Email is required',
  password: 'Password must be at least 8 characters'
});
```

### 3. Authentication Errors
Errores de autenticación/autorización

```typescript
class AuthError extends Error {
  constructor(
    message: string,
    public code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'TOKEN_EXPIRED'
  ) {
    super(message);
    this.name = 'AuthError';
  }
}
```

### 4. Business Logic Errors
Errores de lógica de negocio

```typescript
class BusinessError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'BusinessError';
  }
}
```

## Patrón de Error Boundary (React)

```typescript
import { Component, ReactNode, ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
    
    // Enviar a servicio de error tracking
    // logErrorToService(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div>
          <h2>Algo salió mal</h2>
          <p>{this.state.error?.message}</p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

## Try-Catch Pattern

### Async/Await
```typescript
async function fetchData() {
  try {
    const response = await fetch('/api/data');
    
    if (!response.ok) {
      throw new NetworkError('Fetch failed', response.status);
    }
    
    const data = await response.json();
    return { success: true, data };
    
  } catch (error) {
    if (error instanceof NetworkError) {
      // Manejo específico de errores de red
      console.error('Network error:', error);
      return { success: false, error: 'Error de conexión' };
    }
    
    // Error desconocido
    console.error('Unknown error:', error);
    return { success: false, error: 'Error inesperado' };
  }
}
```

### Con Retry Logic
```typescript
async function fetchWithRetry(
  fn: () => Promise<Response>,
  retries = 3,
  delay = 1000
): Promise<Response> {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    
    console.log(`Retrying... (${retries} attempts left)`);
    await new Promise(resolve => setTimeout(resolve, delay));
    
    return fetchWithRetry(fn, retries - 1, delay * 2); // Exponential backoff
  }
}
```

## Manejo de Errores en UI

### Loading/Error/Success Pattern
```typescript
import { useState } from 'react';

function DataComponent() {
  const [state, setState] = useState<{
    status: 'idle' | 'loading' | 'success' | 'error';
    data: any | null;
    error: string | null;
  }>({
    status: 'idle',
    data: null,
    error: null
  });

  const fetchData = async () => {
    setState({ status: 'loading', data: null, error: null });
    
    try {
      const response = await fetch('/api/data');
      const data = await response.json();
      setState({ status: 'success', data, error: null });
    } catch (error) {
      setState({
        status: 'error',
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  if (state.status === 'loading') return <LoadingSpinner />;
  if (state.status === 'error') return <ErrorMessage error={state.error} />;
  if (state.status === 'success') return <DataDisplay data={state.data} />;
  
  return <button onClick={fetchData}>Load Data</button>;
}
```

### Error Message Component
```typescript
interface ErrorMessageProps {
  error: string | Error | null;
  retry?: () => void;
}

function ErrorMessage({ error, retry }: ErrorMessageProps) {
  const message = typeof error === 'string' 
    ? error 
    : error?.message || 'Error desconocido';

  return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <p className="error-message">{message}</p>
      {retry && (
        <button onClick={retry} className="retry-button">
          Intentar de nuevo
        </button>
      )}
    </div>
  );
}
```

## Logging de Errores

### Estructura de Log
```typescript
interface ErrorLog {
  timestamp: string;
  level: 'error' | 'warning' | 'info';
  message: string;
  stack?: string;
  context?: Record<string, any>;
  userId?: string;
}

function logError(error: Error, context?: Record<string, any>) {
  const log: ErrorLog = {
    timestamp: new Date().toISOString(),
    level: 'error',
    message: error.message,
    stack: error.stack,
    context
  };

  console.error('Error logged:', log);
  
  // Enviar a servicio de logging
  // sendToLoggingService(log);
}
```

### Error Tracking Service
```typescript
// Ejemplo con Sentry
import * as Sentry from '@sentry/browser';

export function initErrorTracking() {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    beforeSend(event, hint) {
      // Filtrar información sensible
      if (event.request?.cookies) {
        delete event.request.cookies;
      }
      return event;
    }
  });
}

export function captureError(error: Error, context?: Record<string, any>) {
  Sentry.captureException(error, {
    extra: context
  });
}
```

## API Error Handling

### Backend Error Response Format
```typescript
interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

// Ejemplo en Express
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  const errorResponse: ApiErrorResponse = {
    success: false,
    error: {
      code: err.name || 'INTERNAL_ERROR',
      message: err.message || 'Something went wrong',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  };

  const statusCode = err instanceof ValidationError ? 400
    : err instanceof AuthError ? 401
    : err instanceof BusinessError ? 422
    : 500;

  res.status(statusCode).json(errorResponse);
});
```

### Frontend Error Parsing
```typescript
async function apiRequest<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error.message);
    }

    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Request failed');
  }
}
```

## Mejores Prácticas

### ✓ Do's
- ✓ Siempre especifica tipos de error
- ✓ Proporciona mensajes claros al usuario
- ✓ Log errores con contexto suficiente
- ✓ Implementa retry logic donde sea apropiado
- ✓ Usa Error Boundaries en React
- ✓ Valida datos antes de procesarlos
- ✓ Maneja errores de manera consistente

### ✗ Don'ts
- ✗ No ignores errores (catch vacío)
- ✗ No expongas información sensible
- ✗ No uses alert() para errores
- ✗ No uses console.log en producción
- ✗ No retornes stack traces al usuario
- ✗ No asumas que las APIs siempre responden

## Gotchas

### 1. Promises no Manejados
```typescript
// MAL
promise.then(/* ... */); // Si falla, error silencioso

// BIEN
promise
  .then(/* ... */)
  .catch(error => handleError(error));

// O con async/await
try {
  await promise;
} catch (error) {
  handleError(error);
}
```

### 2. Error Boundaries y Async
```typescript
// Error boundaries NO capturan errores async
// Necesitas manejarlos en el componente

async function fetchData() {
  try {
    // ...
  } catch (error) {
    setError(error); // Manejo explícito
  }
}
```

## Aplicación a Buchon

[Completar con patrones específicos del proyecto]

## Referencias Cruzadas

- Ver: `research/patterns/data-fetching.md` para errores en fetch
- Ver: `research/libraries/` para error handling de librerías específicas

---

## Historial de Cambios
- 2025-10-05: Creación inicial del documento
