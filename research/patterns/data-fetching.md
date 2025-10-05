# Patrones de Data Fetching

**Última Actualización:** 2025-10-05  
**Autor:** Sistema PRP

## Resumen
Este documento describe los patrones establecidos para data fetching en el proyecto Buchon.

## Puntos Clave
- [A definir según implementación]
- Usar custom hooks para encapsular lógica
- Manejar estados de loading, error y success
- Implementar retry logic cuando sea apropiado
- Cache de datos cuando sea posible

## Patrón Establecido

### Estructura de Custom Hook

```typescript
// Ejemplo de estructura de custom hook para data fetching
import { useState, useEffect } from 'react';

interface UseFetchOptions {
  enabled?: boolean;
  retry?: number;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}

export function useFetchData<T>(
  url: string,
  options: UseFetchOptions = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (options.enabled === false) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Fetch failed');
        const result = await response.json();
        setData(result);
        options.onSuccess?.(result);
      } catch (err) {
        const error = err as Error;
        setError(error);
        options.onError?.(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url, options.enabled]);

  return { data, loading, error };
}
```

## Mejores Prácticas

### 1. Siempre Manejar Estados
```typescript
const { data, loading, error } = useFetchData('/api/data');

if (loading) return <LoadingSpinner />;
if (error) return <ErrorMessage error={error} />;
if (!data) return null;

return <DataDisplay data={data} />;
```

### 2. Usar TypeScript Generics
```typescript
interface User {
  id: string;
  name: string;
}

const { data } = useFetchData<User>('/api/user');
// data es tipado como User | null
```

### 3. Implementar Cancelación
```typescript
useEffect(() => {
  const controller = new AbortController();
  
  fetch(url, { signal: controller.signal })
    .then(/* ... */);
    
  return () => controller.abort();
}, [url]);
```

## Patrones Avanzados

### Polling
```typescript
export function usePolling<T>(url: string, interval: number) {
  const [data, setData] = useState<T | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch(url);
      const result = await response.json();
      setData(result);
    };

    fetchData(); // Inicial
    const timer = setInterval(fetchData, interval);

    return () => clearInterval(timer);
  }, [url, interval]);

  return { data };
}
```

### Infinite Scroll / Pagination
```typescript
export function usePaginatedFetch<T>(baseUrl: string) {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const loadMore = async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    const response = await fetch(`${baseUrl}?page=${page}`);
    const newItems = await response.json();
    
    setItems(prev => [...prev, ...newItems]);
    setHasMore(newItems.length > 0);
    setPage(prev => prev + 1);
    setLoading(false);
  };

  return { items, loadMore, hasMore, loading };
}
```

## Manejo de Errores

### Clasificación de Errores
```typescript
class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Uso
try {
  // fetch logic
} catch (error) {
  if (error instanceof NetworkError) {
    // Mostrar mensaje de red
  } else if (error instanceof ValidationError) {
    // Mostrar mensaje de validación
  }
}
```

### Retry Logic
```typescript
async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retries = 3
): Promise<Response> {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
}
```

## Cache Strategy

### Simple In-Memory Cache
```typescript
const cache = new Map<string, { data: any; timestamp: number }>();

export function useCachedFetch<T>(url: string, ttl = 60000) {
  const [data, setData] = useState<T | null>(null);

  useEffect(() => {
    const cached = cache.get(url);
    const now = Date.now();

    if (cached && (now - cached.timestamp) < ttl) {
      setData(cached.data);
      return;
    }

    fetch(url)
      .then(res => res.json())
      .then(result => {
        cache.set(url, { data: result, timestamp: now });
        setData(result);
      });
  }, [url, ttl]);

  return { data };
}
```

## Documentación de Librerías

Si decides usar una librería, documenta aquí:

### TanStack Query (React Query)
- [Documentación](https://tanstack.com/query/latest)
- Beneficios: Cache automático, refetch, etc.

### SWR
- [Documentación](https://swr.vercel.app/)
- Beneficios: Revalidación automática

### Apollo Client (GraphQL)
- [Documentación](https://www.apollographql.com/docs/react/)
- Beneficios: Cache normalizado, GraphQL

## Gotchas y Pitfalls

### 1. Race Conditions
```typescript
// MAL: Puede haber race condition
useEffect(() => {
  fetch(url).then(data => setState(data));
}, [url]);

// BIEN: Ignora respuestas obsoletas
useEffect(() => {
  let cancelled = false;
  fetch(url).then(data => {
    if (!cancelled) setState(data);
  });
  return () => { cancelled = true; };
}, [url]);
```

### 2. Memory Leaks
```typescript
// Siempre limpiar en cleanup
useEffect(() => {
  const controller = new AbortController();
  // fetch con controller.signal
  return () => controller.abort();
}, []);
```

### 3. Dependencias en useEffect
```typescript
// Incluir TODAS las dependencias
useEffect(() => {
  fetchData(url, options);
}, [url, options]); // No omitir dependencias
```

## Aplicación a Buchon

[Completar con patrones específicos del proyecto]

## Referencias Cruzadas

- Ver: `research/patterns/error-handling.md` para manejo de errores
- Ver: `research/patterns/state-management.md` para integración con estado
- Ver: `research/libraries/` para librerías específicas

---

## Historial de Cambios
- 2025-10-05: Creación inicial del documento
