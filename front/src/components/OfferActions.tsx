import { humanize } from "@/lib/format";
import type { Offer, OfferStatus } from "@/lib/types";
import { TrashIcon } from "./Icons";
import { ShareButton } from "./ShareButton";
import { StatusSelect } from "./StatusSelect";

export interface OfferHandlers {
  onStatus: (offer: Offer, status: OfferStatus) => Promise<void>;
  /** Pide confirmación; el borrado real ocurre al aceptar. */
  onDelete: (offer: Offer) => void;
}

// Estado, compartir y eliminar: la misma fila en la tarjeta y en el detalle.
export function OfferActions({ offer, onStatus, onDelete }: { offer: Offer } & OfferHandlers) {
  const name = humanize(offer.puesto);
  return (
    // data-card-action: pulsar aquí no debe "hundir" la tarjeta. z-10: por encima del botón que la cubre.
    <div data-card-action className="relative z-10 flex items-center justify-between gap-3">
      <StatusSelect status={offer.estado} offerName={name} onChange={(status) => onStatus(offer, status)} />
      <div className="flex gap-2.5">
        <ShareButton offer={offer} />
        <button
          type="button"
          onClick={() => onDelete(offer)}
          aria-label={`Eliminar ${name}`}
          title="Eliminar oferta"
          className="retro-box retro-press flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-lg [--o:3px] hover:bg-poppy"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}
