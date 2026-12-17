"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertIcon, CheckIcon } from "./Icons";

type Kind = "success" | "error";
type Notify = (message: string, kind?: Kind) => void;

const ToastContext = createContext<Notify>(() => {});
export const useToast = () => useContext(ToastContext);

const DURATION_MS = 4000;

// Notificaciones abajo de la pantalla. Usan "popover" para verse también por encima de los <dialog>.
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string; kind: Kind } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  const notify = useCallback<Notify>((message, kind = "success") => {
    nextId.current += 1;
    setToast({ id: nextId.current, message, kind });
  }, []);

  useEffect(() => {
    const box = ref.current;
    if (!box || !toast) return;
    // Cerrar y volver a abrir lo coloca encima de cualquier diálogo abierto
    if (box.matches?.(":popover-open")) box.hidePopover();
    box.showPopover?.();
    const timer = setTimeout(() => setToast(null), DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        ref={ref}
        popover="manual"
        className="pointer-events-none fixed inset-x-0 bottom-4 top-auto m-0 w-full max-w-none overflow-visible border-0 bg-transparent p-0 px-4 text-espresso"
      >
        <div role="status" aria-live="polite" className="flex justify-center">
          {toast && (
            <p
              key={toast.id}
              className={`retro-box flex max-w-md items-center gap-3 rounded-full px-5 py-3 font-semibold [--o:4px] ${toast.kind === "error" ? "bg-poppy" : "bg-lagoon"}`}
            >
              <span className="shrink-0 text-xl">{toast.kind === "error" ? <AlertIcon /> : <CheckIcon />}</span>
              {toast.message}
            </p>
          )}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
