"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SyncStatus } from "@/components/SyncButton";
import { ApiError, fetchCurrentSync, fetchSyncStatus, startSync } from "@/lib/api";

const FIRST_POLL_MS = 1000;
const POLL_MS = 3000;
// Si pasa este tiempo sin que n8n termine, se avisa en lugar de esperar para siempre
const MAX_WAIT_MS = 15 * 60 * 1000;
// Fallos seguidos al consultar el estado antes de darse por vencido (un corte breve no cuenta)
const MAX_FAILURES = 3;

interface Options {
  /** Se llama una vez cuando la sincronización termina (con éxito o con error). */
  onFinished: (outcome: "completed" | "error") => void;
}

/**
 * Controla el botón «Sincronizar correos»:
 *  1. start() pide al backend que lance la sincronización y recibe el id de la ejecución.
 *  2. Mientras tanto consulta cada pocos segundos el estado REAL en n8n (vía el backend).
 *  3. Solo pasa a «completed» cuando n8n confirma que terminó bien.
 * Si se recarga la página con una sincronización en marcha, la retoma.
 */
export function useSync({ onFinished }: Options) {
  const [status, setStatus] = useState<SyncStatus>("pending");
  const [message, setMessage] = useState<string | undefined>();
  const [syncId, setSyncId] = useState<string | null>(null);

  const onFinishedRef = useRef(onFinished);
  useEffect(() => {
    onFinishedRef.current = onFinished;
  });

  // Al abrir el panel: ¿había ya una sincronización en curso? Entonces se retoma.
  useEffect(() => {
    const controller = new AbortController();
    fetchCurrentSync(controller.signal)
      .then((current) => {
        if (current?.status === "syncing") {
          setStatus("syncing");
          setSyncId(current.id);
        }
      })
      .catch(() => {
        // Si no se puede comprobar, el botón queda en «Pendiente»
      });
    return () => controller.abort();
  }, []);

  // Sondeo del estado mientras haya una sincronización en curso
  useEffect(() => {
    if (!syncId) return;
    const controller = new AbortController();
    const startedAt = Date.now();
    let failures = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function finish(outcome: "completed" | "error", text?: string) {
      setStatus(outcome);
      setMessage(text);
      setSyncId(null);
      onFinishedRef.current(outcome);
    }

    async function poll() {
      try {
        const state = await fetchSyncStatus(syncId as string, controller.signal);
        failures = 0;
        if (state.status === "syncing") {
          if (Date.now() - startedAt > MAX_WAIT_MS) {
            finish("error", "La sincronización está tardando más de lo normal. Mira el historial de ejecuciones de n8n.");
            return;
          }
          timer = setTimeout(poll, POLL_MS);
          return;
        }
        finish(state.status, state.message);
      } catch (error) {
        if (controller.signal.aborted) return;
        failures += 1;
        const text = error instanceof Error ? error.message : "No se pudo consultar el estado de la sincronización.";
        // 404 = n8n no conoce la ejecución: reintentar no ayuda
        if (failures >= MAX_FAILURES || (error instanceof ApiError && error.status === 404)) {
          finish("error", text);
          return;
        }
        timer = setTimeout(poll, POLL_MS);
      }
    }

    timer = setTimeout(poll, FIRST_POLL_MS);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [syncId]);

  const start = useCallback(async () => {
    if (status === "syncing") return;
    setStatus("syncing");
    setMessage(undefined);
    try {
      const state = await startSync();
      setSyncId(state.id);
    } catch (error) {
      // 409: ya hay una en marcha (por ejemplo, abierta desde otra pestaña): se une a ella
      const existingId =
        error instanceof ApiError && error.status === 409
          ? (error.payload as { data?: { id?: string } } | null)?.data?.id
          : undefined;
      if (existingId) {
        setSyncId(existingId);
        return;
      }
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "No se pudo iniciar la sincronización.");
    }
  }, [status]);

  return { status, message, start };
}
