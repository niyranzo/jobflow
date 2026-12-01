import type { Tone } from "@/lib/categories";
import { formatNumber } from "@/lib/format";
import type { Category, Stats } from "@/lib/types";

interface Item {
  tone: Tone;
  label: string;
  value: (stats: Stats) => number;
  category: Category | "";
}

const ITEMS: Item[] = [
  { tone: "total", label: "Total de ofertas", value: (s) => s.total, category: "" },
  { tone: "it", label: "IT", value: (s) => s.it, category: "IT" },
  { tone: "atencion", label: "Atención al cliente", value: (s) => s.atencionCliente, category: "ATENCION_CLIENTE" },
  { tone: "otros", label: "Otros", value: (s) => s.otros, category: "OTROS" },
];

interface StatsGridProps {
  stats: Stats | null;
  /** La petición falló: se muestra «—» en lugar del indicador de carga. */
  unavailable?: boolean;
  selected: Category | "";
  onSelect: (category: Category | "") => void;
}

// Cada tarjeta es también un filtro rápido: al pulsarla se muestran solo esas ofertas.
export function StatsGrid({ stats, unavailable = false, selected, onSelect }: StatsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {ITEMS.map((item) => {
        const isFilter = item.category !== "";
        return (
          <button
            key={item.tone}
            type="button"
            data-tone={item.tone}
            onClick={() => onSelect(item.category)}
            aria-pressed={isFilter ? selected === item.category : undefined}
            className="retro-box retro-press flex min-h-32 flex-col justify-between gap-4 rounded-[20px] bg-(--tone) p-4 text-left [--o:6px] [--shade:var(--tone-deep)] sm:p-5"
          >
            <span className="text-base font-semibold leading-tight">{item.label}</span>
            <span className="font-display text-4xl font-extrabold tabular-nums sm:text-5xl">
              {stats ? (
                formatNumber(item.value(stats))
              ) : unavailable ? (
                <span title="No se pudieron cargar las estadísticas">—</span>
              ) : (
                <span className="inline-block h-10 w-16 rounded-lg bg-espresso/15 motion-safe:animate-pulse sm:h-12" />
              )}
            </span>
            <span className="sr-only">{isFilter ? "Pulsa para filtrar por esta categoría" : "Pulsa para ver todas las categorías"}</span>
          </button>
        );
      })}
    </div>
  );
}
