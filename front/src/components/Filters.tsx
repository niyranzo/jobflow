import { CATEGORY_OPTIONS } from "@/lib/categories";
import type { Category, SortOrder } from "@/lib/types";
import { ChevronDownIcon, CloseIcon, SearchIcon } from "./Icons";

const FIELD =
  "w-full rounded-[14px] border-2 border-espresso bg-sand px-4 py-3 text-[15px] font-semibold placeholder:font-medium placeholder:text-espresso-soft";

interface SelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}

function Select({ label, value, onChange, disabled, children }: SelectProps) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={`${FIELD} cursor-pointer appearance-none pr-11 disabled:cursor-wait disabled:opacity-60`}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xl" />
    </div>
  );
}

interface FiltersProps {
  search: string;
  onSearch: (value: string) => void;
  categoria: Category | "";
  onCategoria: (value: Category | "") => void;
  ubicacion: string;
  onUbicacion: (value: string) => void;
  order: SortOrder;
  onOrder: (value: SortOrder) => void;
  locations: string[];
  locationsLoading: boolean;
}

export function Filters({
  search,
  onSearch,
  categoria,
  onCategoria,
  ubicacion,
  onUbicacion,
  order,
  onOrder,
  locations,
  locationsLoading,
}: FiltersProps) {
  return (
    <form
      role="search"
      aria-label="Buscar y filtrar ofertas"
      onSubmit={(event) => event.preventDefault()}
      className="retro-box mt-5 grid gap-3 rounded-[22px] bg-cream p-3 [--o:6px] sm:p-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,0.9fr)]"
    >
      <div className="relative md:col-span-2 lg:col-span-1">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl" />
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Buscar por puesto o empresa"
          placeholder="Buscar puesto o empresa"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className={`${FIELD} pl-11 pr-11`}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Borrar búsqueda"
            className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-lg hover:bg-espresso hover:text-cream"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      <Select label="Categoría" value={categoria} onChange={(value) => onCategoria(value as Category | "")}>
        <option value="">Todas las categorías</option>
        {CATEGORY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>

      <Select label="Ubicación" value={ubicacion} onChange={onUbicacion} disabled={locationsLoading && locations.length === 0}>
        <option value="">{locationsLoading && locations.length === 0 ? "Cargando ubicaciones…" : "Todas las ubicaciones"}</option>
        {locations.map((location) => (
          <option key={location} value={location}>
            {location}
          </option>
        ))}
      </Select>

      <Select label="Ordenar por fecha" value={order} onChange={(value) => onOrder(value as SortOrder)}>
        <option value="desc">Más recientes</option>
        <option value="asc">Más antiguas</option>
      </Select>
    </form>
  );
}
