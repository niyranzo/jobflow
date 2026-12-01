"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Lee un parámetro de la URL (?nombre=valor) solo en el navegador. En el servidor devuelve null. */
export function useQueryParam(name: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}
