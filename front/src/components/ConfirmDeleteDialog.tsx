"use client";

import { useEffect, useRef } from "react";
import { humanize } from "@/lib/format";
import type { Offer } from "@/lib/types";

interface Props {
  /** Oferta que se quiere eliminar; null = cerrado. */
  offer: Offer | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({ offer, busy, onCancel, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (offer && !dialog.open) dialog.showModal();
    if (!offer && dialog.open) dialog.close();
  }, [offer]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-delete-title"
      // Esc equivale a «Cancelar», salvo mientras se está borrando
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="sheet m-auto w-[calc(100%-2rem)] max-w-md overflow-visible bg-transparent p-0 text-espresso"
    >
      {offer && (
        <div className="retro-box rounded-[24px] bg-cream p-6 [--o:8px] [--shade:var(--color-poppy-deep)]">
          <h2 id="confirm-delete-title" className="text-lg font-bold leading-snug">
            ¿Estás seguro de que quieres eliminar esta oferta? Esta acción no se puede deshacer.
          </h2>
          <p className="mt-3 line-clamp-2 text-sm text-espresso-soft">{humanize(offer.puesto)}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-4">
            <button
              type="button"
              autoFocus
              onClick={onCancel}
              disabled={busy}
              className="retro-box retro-press rounded-full bg-sand px-6 py-3 font-bold [--o:4px] disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="retro-box retro-press rounded-full bg-poppy px-6 py-3 font-bold [--o:4px] [--shade:var(--color-poppy-deep)] disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? "Eliminando…" : "Eliminar"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
