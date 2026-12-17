import { formatNumber } from "@/lib/format";
import { STATUS_OPTIONS } from "@/lib/status";
import type { OfferStatus, Stats } from "@/lib/types";

interface Props {
  stats: Stats | null;
  selected: OfferStatus | "";
  onSelect: (status: OfferStatus | "") => void;
}

// Cuántas ofertas hay en cada estado; cada etiqueta filtra el listado (pulsar otra vez lo quita).
export function StatusFilter({ stats, selected, onSelect }: Props) {
  return (
    <div role="group" aria-labelledby="status-filter-title" className="mt-7">
      <h2 id="status-filter-title" className="mb-3 font-display text-base font-bold">
        Seguimiento
      </h2>
      <div className="flex flex-wrap gap-3.5">
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected === option.value}
            onClick={() => onSelect(selected === option.value ? "" : option.value)}
            className={`retro-box retro-press flex items-center gap-2.5 rounded-full py-2 pl-4 pr-2.5 text-sm font-bold [--o:4px] ${option.tone}`}
          >
            {option.label}
            <span className="min-w-7 rounded-full border-2 border-espresso bg-sand px-1.5 text-center tabular-nums">
              {stats ? formatNumber(stats.estados[option.value]) : "—"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
