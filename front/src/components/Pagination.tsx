import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

// Números a mostrar: primera, última y la página actual con sus vecinas; "gap" = puntos suspensivos
function pageItems(current: number, total: number): (number | "gap")[] {
  const wanted = new Set([1, total, current - 1, current, current + 1]);
  const pages = [...wanted].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  pages.forEach((p, index) => {
    if (index > 0 && p - pages[index - 1] > 1) items.push("gap");
    items.push(p);
  });
  return items;
}

const BUTTON =
  "retro-box retro-press flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-cream px-3 text-[15px] font-bold [--o:4px] disabled:cursor-not-allowed disabled:opacity-40";

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  return (
    <nav aria-label="Paginación" className="mt-10 flex items-center justify-center gap-2 sm:gap-3">
      <button type="button" className={BUTTON} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Página anterior">
        <ChevronLeftIcon className="text-lg" />
        <span className="hidden sm:inline">Anterior</span>
      </button>

      {/* Móvil: solo "Página X de Y" */}
      <p className="px-2 text-sm font-semibold sm:hidden">
        Página {page} de {totalPages}
      </p>

      {/* Escritorio: números */}
      <ul className="hidden items-center gap-2 sm:flex">
        {pageItems(page, totalPages).map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 font-bold">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-label={`Página ${item}`}
                aria-current={item === page ? "page" : undefined}
                className={`${BUTTON} ${item === page ? "!bg-espresso !text-cream" : ""}`}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ul>

      <button type="button" className={BUTTON} onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Página siguiente">
        <span className="hidden sm:inline">Siguiente</span>
        <ChevronRightIcon className="text-lg" />
      </button>
    </nav>
  );
}
