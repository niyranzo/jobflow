import type { Offer } from "@/lib/types";
import { AlertIcon, MailIcon, SearchIcon } from "./Icons";
import type { OfferHandlers } from "./OfferActions";
import { OfferCard } from "./OfferCard";
import { ActionButton, StateMessage } from "./StateMessage";

interface OfferListProps extends OfferHandlers {
  offers: Offer[] | null;
  /** Hay una petición en curso. */
  loading: boolean;
  error: string | null;
  /** Hay filtros o búsqueda activos (cambia el mensaje cuando no hay resultados). */
  hasFilters: boolean;
  onOpen: (offer: Offer) => void;
  onRetry: () => void;
  onClearFilters: () => void;
}

const GRID = "grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3";

export function OfferList({ offers, loading, error, hasFilters, onOpen, onRetry, onClearFilters, onStatus, onDelete }: OfferListProps) {
  if (error) {
    return (
      <StateMessage
        tone="atencion"
        icon={<AlertIcon />}
        title="No se pueden cargar las ofertas"
        action={<ActionButton onClick={onRetry}>Reintentar</ActionButton>}
      >
        {error}
      </StateMessage>
    );
  }

  // Primera carga: tarjetas vacías con la misma forma que las reales
  if (!offers) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Cargando ofertas">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="retro-box min-h-52 rounded-[20px] bg-sand-deep [--o:6px] [--shade:rgb(43_27_20/0.25)] motion-safe:animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (offers.length === 0) {
    return hasFilters ? (
      <StateMessage
        tone="it"
        icon={<SearchIcon />}
        title="Ninguna oferta coincide"
        action={<ActionButton onClick={onClearFilters}>Quitar filtros</ActionButton>}
      >
        Prueba con otras palabras o quita algún filtro.
      </StateMessage>
    ) : (
      <StateMessage tone="total" icon={<MailIcon />} title="Aún no hay ofertas">
        Pulsa «Sincronizar correos» para traer las ofertas de los últimos 2 días.
      </StateMessage>
    );
  }

  return (
    <ul className={`${GRID} transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
      {offers.map((offer) => (
        <li key={offer.id}>
          <OfferCard offer={offer} onOpen={onOpen} onStatus={onStatus} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}
