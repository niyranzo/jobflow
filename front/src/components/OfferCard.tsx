import { categoryInfo } from "@/lib/categories";
import { formatDate, humanize } from "@/lib/format";
import type { Offer } from "@/lib/types";
import { CategoryBadge } from "./CategoryBadge";
import { BuildingIcon, CalendarIcon, PinIcon } from "./Icons";
import { OfferActions, type OfferHandlers } from "./OfferActions";

interface OfferCardProps extends OfferHandlers {
  offer: Offer;
  onOpen: (offer: Offer) => void;
}

export function OfferCard({ offer, onOpen, onStatus, onDelete }: OfferCardProps) {
  const { label, tone } = categoryInfo(offer.categoria);
  const date = formatDate(offer.fecha_registro);
  const company = humanize(offer.empresa);
  const location = offer.ubicacion?.trim();

  return (
    <article
      data-tone={tone}
      className="retro-box retro-press relative flex h-full min-h-52 flex-col gap-3 rounded-[20px] bg-(--tone) p-5 [--o:6px] [--shade:var(--tone-deep)]"
    >
      <div className="flex items-center justify-between gap-3">
        <CategoryBadge label={label} />
        {date && (
          <span className="flex items-center gap-1.5 text-sm font-medium">
            <CalendarIcon className="text-base" />
            {date}
          </span>
        )}
      </div>

      {/* El botón ocupa toda la tarjeta (after:inset-0), pero el título sigue siendo un encabezado */}
      <h3 className="text-lg font-bold leading-snug sm:text-xl">
        <button
          type="button"
          onClick={() => onOpen(offer)}
          aria-haspopup="dialog"
          className="text-left after:absolute after:inset-0 after:rounded-[18px] focus-visible:outline-none focus-visible:after:outline-[3px] focus-visible:after:outline-offset-4 focus-visible:after:outline-espresso"
        >
          <span className="line-clamp-3">{humanize(offer.puesto)}</span>
        </button>
      </h3>

      <div className="mt-auto space-y-1.5 text-[15px] font-medium">
        {company && (
          <p className="flex items-start gap-2">
            <BuildingIcon className="mt-0.5 shrink-0 text-lg" />
            <span className="line-clamp-2">{company}</span>
          </p>
        )}
        {location && (
          <p className="flex items-start gap-2">
            <PinIcon className="mt-0.5 shrink-0 text-lg" />
            <span className="line-clamp-2">{location}</span>
          </p>
        )}
      </div>

      <OfferActions offer={offer} onStatus={onStatus} onDelete={onDelete} />
    </article>
  );
}
