"use client";

import { useEffect, useState } from "react";

/** Devuelve el valor con un pequeño retraso: así no se pide a la API en cada tecla. */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
