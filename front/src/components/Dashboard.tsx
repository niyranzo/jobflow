"use client";

import { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useLocations, useOffers, useStats } from "@/hooks/useDashboardData";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useSync } from "@/hooks/useSync";
import { formatNumber } from "@/lib/format";
import type { Category, Offer, SortOrder } from "@/lib/types";
import { Filters } from "./Filters";
import { Hero } from "./Hero";
import { OfferList } from "./OfferList";
import { OfferModal } from "./OfferModal";
import { Pagination } from "./Pagination";
import { Ribbons } from "./Ribbons";
import { StatsGrid } from "./StatsGrid";
import type { SyncStatus } from "./SyncButton";
import { TopBar } from "./TopBar";

const PAGE_SIZE = 12;
const SYNC_STATUSES: SyncStatus[] = ["pending", "syncing", "completed", "error"];

// Pantalla principal: guarda los filtros, pide los datos a la API y reparte el resultado a cada componente.
export function Dashboard() {
  // Filtros. La búsqueda se retrasa 350 ms para no llamar a la API en cada tecla.
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput.trim(), 350);
  const search = searchInput.trim() === "" ? "" : debouncedSearch;
  const [categoria, setCategoria] = useState<Category | "">("");
  const [ubicacion, setUbicacion] = useState("");
  const [order, setOrder] = useState<SortOrder>("desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Offer | null>(null);

  // Datos
  const stats = useStats();
  const locations = useLocations();
  const offers = useOffers({ page, limit: PAGE_SIZE, search, categoria, ubicacion, order });

  const hasFilters = searchInput.trim() !== "" || categoria !== "" || ubicacion !== "";
  const pagination = offers.error ? null : (offers.data?.pagination ?? null);

  // Sincronización real con n8n. Al terminar bien se vuelven a pedir cifras, ubicaciones y listado.
  const [totalBefore, setTotalBefore] = useState<number | null>(null);
  const sync = useSync({
    onFinished: (outcome) => {
      if (outcome !== "completed") return;
      stats.reload();
      locations.reload();
      offers.reload();
    },
  });

  // Solo en desarrollo: ?syncPreview=syncing|completed|error enseña cada estado sin llamar a n8n.
  const preview = useQueryParam("syncPreview");
  const previewStatus =
    process.env.NODE_ENV !== "production" && SYNC_STATUSES.includes(preview as SyncStatus)
      ? (preview as SyncStatus)
      : null;
  const syncStatus: SyncStatus = previewStatus ?? sync.status;

  function completedMessage(): string | undefined {
    if (stats.loading) return "Actualizando las cifras…";
    const now = stats.data?.total;
    if (totalBefore === null || now === undefined) return undefined;
    const added = now - totalBefore;
    if (added <= 0) return "No había ofertas nuevas: todo está al día.";
    return `Se ${added === 1 ? "ha añadido 1 oferta nueva" : `han añadido ${formatNumber(added)} ofertas nuevas`}. Ahora hay ${formatNumber(now)}.`;
  }

  const syncMessage = previewStatus
    ? previewStatus === "error"
      ? "No se pudo conectar con n8n. Comprueba que está en marcha."
      : undefined
    : sync.status === "completed"
      ? completedMessage()
      : sync.message;

  function handleSync() {
    setTotalBefore(stats.data?.total ?? null);
    void sync.start();
  }

  function handleSearch(value: string) {
    setSearchInput(value);
    setPage(1);
  }

  function handleCategoria(value: Category | "") {
    setCategoria(value);
    setPage(1);
  }

  function handleUbicacion(value: string) {
    setUbicacion(value);
    setPage(1);
  }

  function handleOrder(value: SortOrder) {
    setOrder(value);
    setPage(1);
  }

  // Tras un fallo del servidor, «Reintentar» vuelve a pedir también lo que no hubiera cargado
  function handleRetry() {
    offers.reload();
    if (stats.error) stats.reload();
    if (locations.error) locations.reload();
  }

  function clearFilters() {
    setSearchInput("");
    setCategoria("");
    setUbicacion("");
    setPage(1);
  }

  function handlePage(next: number) {
    setPage(next);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("ofertas")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  const summary = pagination
    ? pagination.total === 0
      ? "Sin resultados"
      : `Mostrando ${formatNumber((pagination.page - 1) * pagination.limit + 1)}–${formatNumber(
          Math.min(pagination.page * pagination.limit, pagination.total),
        )} de ${formatNumber(pagination.total)} ofertas`
    : "";

  return (
    <>
      <TopBar />
      <main className="flex-1">
        <Hero syncStatus={syncStatus} syncMessage={syncMessage} onSync={handleSync} />
        <Ribbons />

        <section id="resumen" aria-label="Resumen de ofertas" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-8 sm:px-6">
          <StatsGrid stats={stats.data} unavailable={stats.error !== null} selected={categoria} onSelect={handleCategoria} />
        </section>

        <section id="ofertas" aria-labelledby="ofertas-title" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-20 pt-14 sm:px-6">
          <h2 id="ofertas-title" className="font-display text-3xl font-extrabold sm:text-4xl">
            Ofertas
          </h2>

          <Filters
            search={searchInput}
            onSearch={handleSearch}
            categoria={categoria}
            onCategoria={handleCategoria}
            ubicacion={ubicacion}
            onUbicacion={handleUbicacion}
            order={order}
            onOrder={handleOrder}
            locations={locations.data ?? []}
            locationsLoading={locations.loading}
          />

          <div className="my-6 flex min-h-10 flex-wrap items-center justify-between gap-3">
            <p className="font-medium" aria-live="polite">
              {summary}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="retro-box retro-press rounded-full bg-cream px-4 py-2 text-sm font-bold [--o:3px]"
              >
                Quitar filtros
              </button>
            )}
          </div>

          <OfferList
            offers={offers.data?.data ?? null}
            loading={offers.loading}
            error={offers.error}
            hasFilters={hasFilters}
            onOpen={setSelected}
            onRetry={handleRetry}
            onClearFilters={clearFilters}
          />

          {pagination && pagination.totalPages > 1 && (
            <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={handlePage} />
          )}
        </section>
      </main>

      <footer className="border-t-2 border-espresso px-4 py-6 text-center text-sm font-medium text-espresso-soft">
        Los datos salen de tu base PostgreSQL y se actualizan al sincronizar.
      </footer>

      <OfferModal offer={selected} onClose={() => setSelected(null)} />
    </>
  );
}
