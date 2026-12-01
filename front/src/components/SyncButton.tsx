import type { ReactNode } from "react";
import { AlertIcon, CheckIcon, SyncIcon } from "./Icons";

export type SyncStatus = "pending" | "syncing" | "completed" | "error";

interface StatusConfig {
  name: string;
  label: string;
  description: string;
  button: string;
  chip: string;
  icon: ReactNode;
}

// Los cuatro estados del botón. En la Fase 5 se conectarán con la ejecución real de n8n.
const STATUS: Record<SyncStatus, StatusConfig> = {
  pending: {
    name: "Pendiente",
    label: "Sincronizar correos",
    description: "Busca ofertas nuevas en los correos de los últimos 2 días.",
    button: "bg-espresso text-cream [--shade:var(--color-marigold)]",
    chip: "bg-sand",
    icon: <SyncIcon />,
  },
  syncing: {
    name: "Sincronizando",
    label: "Sincronizando",
    description: "Esto puede tardar unos minutos. Puedes seguir consultando ofertas.",
    button: "bg-marigold text-espresso [--shade:var(--color-marigold-deep)] cursor-wait",
    chip: "bg-marigold",
    icon: <SyncIcon className="motion-safe:animate-spin" />,
  },
  completed: {
    name: "Completado",
    label: "Correos sincronizados",
    description: "Las ofertas y las cifras ya están actualizadas.",
    button: "bg-lagoon text-espresso [--shade:var(--color-lagoon-deep)]",
    chip: "bg-lagoon",
    icon: <CheckIcon />,
  },
  error: {
    name: "Error",
    label: "Reintentar sincronización",
    description: "No se pudo sincronizar. Inténtalo de nuevo.",
    button: "bg-poppy text-espresso [--shade:var(--color-poppy-deep)]",
    chip: "bg-poppy",
    icon: <AlertIcon />,
  },
};

interface SyncPanelProps {
  status: SyncStatus;
  /** Texto propio para «completado» o «error» (sustituye al texto genérico del estado). */
  message?: string;
  onSync: () => void;
}

export function SyncPanel({ status, message, onSync }: SyncPanelProps) {
  const config = STATUS[status];
  const isSyncing = status === "syncing";

  return (
    <div className="retro-box rounded-[24px] bg-cream p-5 [--o:8px] sm:p-6">
      <button
        type="button"
        onClick={onSync}
        disabled={isSyncing}
        aria-busy={isSyncing}
        className={`retro-box retro-press flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-lg font-bold [--o:7px] ${config.button}`}
      >
        <span className="text-2xl">{config.icon}</span>
        {config.label}
      </button>

      <div className="mt-4 flex items-start gap-3" aria-live="polite">
        <span className={`shrink-0 rounded-full border-2 border-espresso px-3 py-0.5 text-sm font-semibold ${config.chip}`}>
          {config.name}
        </span>
        <p className="text-sm leading-snug">
          {(status === "error" || status === "completed") && message ? message : config.description}
        </p>
      </div>

    </div>
  );
}
