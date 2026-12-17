"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Options {
  /** Si es false no se hace la petición (por ejemplo, con el detalle cerrado). */
  enabled?: boolean;
  /** Mientras llega la nueva respuesta, sigue devolviendo la anterior (evita parpadeos al paginar). */
  keepPrevious?: boolean;
}

interface Settled<T> {
  key: string;
  data: T | null;
  error: string | null;
}

/**
 * Pide datos a la API y devuelve { data, error, loading, reload }.
 * Se vuelve a pedir cuando cambian las dependencias y cancela la petición
 * anterior si todavía no había terminado.
 */
export function useApiData<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: readonly unknown[],
  { enabled = true, keepPrevious = false }: Options = {},
) {
  const [version, setVersion] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  // La "clave" identifica la petición actual: si cambia, hay que volver a pedir
  const key = `${version}:${JSON.stringify(deps)}`;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();

    fetcherRef.current(controller.signal)
      .then((data) => setSettled({ key, data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : "Ha ocurrido un error inesperado.";
        setSettled((previous) => ({ key, data: keepPrevious ? (previous?.data ?? null) : null, error: message }));
      });

    return () => controller.abort();
  }, [key, enabled, keepPrevious]);

  const isCurrent = settled?.key === key;
  const loading = enabled && !isCurrent;
  const data = isCurrent || keepPrevious ? (settled?.data ?? null) : null;
  const error = isCurrent ? settled?.error ?? null : null;
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  /** Cambia los datos en pantalla al momento, sin esperar a la siguiente petición. */
  const mutate = useCallback((update: (data: T) => T) => {
    setSettled((previous) => (previous?.data ? { ...previous, data: update(previous.data) } : previous));
  }, []);

  return { data, error, loading, reload, mutate };
}
