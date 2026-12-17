"use client";

import { useEffect, useRef } from "react";
import { useOffer } from "@/hooks/useDashboardData";
import { categoryInfo } from "@/lib/categories";
import { formatDateTime, humanize, safeHttpUrl } from "@/lib/format";
import type { Offer } from "@/lib/types";
import { CategoryBadge } from "./CategoryBadge";
import { BuildingIcon, CalendarIcon, CloseIcon, ExternalIcon, PinIcon } from "./Icons";
import { OfferActions, type OfferHandlers } from "./OfferActions";

interface OfferModalProps extends OfferHandlers {
  /** Oferta pulsada en el listado; null = cerrado. */
  offer: Offer | null;
  onClose: () => void;
}

// Detalle de una oferta. En móvil sale como hoja desde abajo y en escritorio como ventana centrada.
// Usa el elemento <dialog> del navegador: ya trae foco atrapado, tecla Esc y fondo bloqueado.
export function OfferModal({ offer, onClose, onStatus, onDelete }: OfferModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const detail = useOffer(offer?.id ?? null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (offer && !dialog.open) dialog.showModal();
    if (!offer && dialog.open) dialog.close();
  }, [offer]);

  // Evita que la página de detrás se desplace mientras el detalle está abierto
  useEffect(() => {
    if (!offer) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [offer]);

  const { label, tone } = categoryInfo(offer?.categoria ?? null);
  const date = formatDateTime(offer?.fecha_registro ?? null);
  const link = safeHttpUrl(offer?.enlace ?? null);
  const description = detail.data?.descripcion?.trim();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="offer-title"
      // El diálogo de confirmación se abre encima: su cierre no debe cerrar también este
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClick={(event) => {
        // Un clic en el fondo oscuro llega al propio <dialog>
        if (event.target === event.currentTarget) onClose();
      }}
      className="sheet m-0 mt-auto h-fit max-h-none w-full max-w-none overflow-visible bg-transparent p-0 sm:m-auto sm:max-w-2xl"
    >
      {offer && (
        <div
          data-tone={tone}
          className="retro-box flex max-h-[92dvh] flex-col overflow-hidden rounded-t-[28px] bg-cream [--shade:var(--tone-deep)] sm:rounded-[28px] sm:[--o:8px] max-sm:!shadow-none"
        >
          <div className="flex items-start justify-between gap-4 border-b-2 border-espresso bg-(--tone) p-5 sm:p-6">
            <div className="min-w-0 space-y-3">
              <CategoryBadge label={label} />
              <h2 id="offer-title" className="text-xl font-bold leading-snug sm:text-2xl">
                {humanize(offer.puesto)}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle"
              className="retro-box retro-press flex size-11 shrink-0 items-center justify-center rounded-full bg-cream text-xl [--o:3px]"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-6">
            <OfferActions offer={offer} onStatus={onStatus} onDelete={onDelete} />

            <dl className="grid gap-3 text-[15px] sm:grid-cols-2">
              {offer.empresa && (
                <div className="flex items-start gap-2.5">
                  <BuildingIcon className="mt-0.5 shrink-0 text-xl" />
                  <div>
                    <dt className="text-sm text-espresso-soft">Empresa</dt>
                    <dd className="font-semibold">{humanize(offer.empresa)}</dd>
                  </div>
                </div>
              )}
              {offer.ubicacion && (
                <div className="flex items-start gap-2.5">
                  <PinIcon className="mt-0.5 shrink-0 text-xl" />
                  <div>
                    <dt className="text-sm text-espresso-soft">Ubicación</dt>
                    <dd className="font-semibold">{offer.ubicacion}</dd>
                  </div>
                </div>
              )}
              {date && (
                <div className="flex items-start gap-2.5">
                  <CalendarIcon className="mt-0.5 shrink-0 text-xl" />
                  <div>
                    <dt className="text-sm text-espresso-soft">Registrada</dt>
                    <dd className="font-semibold">{date}</dd>
                  </div>
                </div>
              )}
            </dl>

            <section aria-labelledby="offer-description-title">
              <h3 id="offer-description-title" className="mb-2 font-display text-base font-bold">
                Descripción
              </h3>
              {detail.loading && (
                <div className="space-y-2.5" aria-busy="true" aria-label="Cargando descripción">
                  <div className="h-4 w-full rounded bg-sand-deep motion-safe:animate-pulse" />
                  <div className="h-4 w-11/12 rounded bg-sand-deep motion-safe:animate-pulse" />
                  <div className="h-4 w-2/3 rounded bg-sand-deep motion-safe:animate-pulse" />
                </div>
              )}
              {detail.error && (
                <p className="leading-relaxed">
                  No se pudo cargar la descripción. {detail.error}{" "}
                  <button type="button" onClick={detail.reload} className="font-bold underline underline-offset-4">
                    Reintentar
                  </button>
                </p>
              )}
              {!detail.loading && !detail.error && (
                <p className="max-w-prose whitespace-pre-line leading-relaxed">
                  {description || "Esta oferta no incluye descripción."}
                </p>
              )}
            </section>

            {link ? (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="retro-box retro-press inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-espresso px-6 py-4 text-lg font-bold text-cream [--o:6px] [--shade:var(--tone)] sm:w-auto"
              >
                Abrir oferta original
                <ExternalIcon className="text-xl" />
              </a>
            ) : (
              <p className="text-sm font-medium text-espresso-soft">Esta oferta no tiene enlace.</p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
