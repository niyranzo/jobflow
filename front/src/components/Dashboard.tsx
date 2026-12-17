"use client";

import { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useLocations, useOffers, useStats } from "@/hooks/useDashboardData";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useSync } from "@/hooks/useSync";
import { ApiError, deleteOffer, updateOfferStatus } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { statusInfo } from "@/lib/status";
import type { Category, Offer, OfferStatus, SortOrder } from "@/lib/types";
import { ConfirmDeleteDialog } from "./ConfirmDeleteDialog";
import { Filters } from "./Filters";
import { Hero } from "./Hero";
import { OfferList } from "./OfferList";
import { OfferModal } from "./OfferModal";
import { Pagination } from "./Pagination";
import { Ribbons } from "./Ribbons";
import { StatsGrid } from "./StatsGrid";
import { StatusFilter } from "./StatusFilter";
import type { SyncStatus } from "./SyncButton";
import { useToast } from "./Toasts";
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
  const [estado, setEstado] = useState<OfferStatus | "">("");
  const [order, setOrder] = useState<SortOrder>("desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Offer | null>(null);

  const [toDelete, setToDelete] = useState<Offer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const notify = useToast();

  // Datos
  const stats = useStats();
  const locations = useLocations();
  const offers = useOffers({ page, limit: PAGE_SIZE, search, categoria, ubicacion, estado, order });

  const hasFilters = searchInput.trim() !== "" || categoria !== "" || ubicacion !== "" || estado !== "";
  const pagination = offers.error ? null : (offers.data?.pagination ?? null);

  // Si al eliminar o cambiar de estado la página actual se queda vacía, se retrocede
  const lastPage = Math.max(1, pagination?.totalPages ?? 1);
  if (pagination && !offers.loading && page > lastPage) setPage(lastPage);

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

  function handleEstado(value: OfferStatus | "") {
    setEstado(value);
    setPage(1);
  }

  async function handleStatus(offer: Offer, next: OfferStatus) {
    try {
      await updateOfferStatus(offer.id, next);
      offers.mutate((current) => ({
        ...current,
        data: current.data.map((item) => (item.id === offer.id ? { ...item, estado: next } : item)),
      }));
      setSelected((current) => (current?.id === offer.id ? { ...current, estado: next } : current));
      notify(`Estado actualizado: ${statusInfo(next).label}`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "No se pudo cambiar el estado.", "error");
    }
    stats.reload();
    offers.reload();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const { id } = toDelete;
    setDeleting(true);
    try {
      await deleteOffer(id);
      notify("Oferta eliminada");
    } catch (error) {
      notify(error instanceof Error ? error.message : "No se pudo eliminar la oferta.", "error");
      // 404 = ya no está en la base: se quita también de la pantalla. Otro error: se deja todo como está
      if (!(error instanceof ApiError && error.status === 404)) {
        setDeleting(false);
        setToDelete(null);
        return;
      }
    }
    offers.mutate((current) => ({ ...current, data: current.data.filter((item) => item.id !== id) }));
    setSelected((current) => (current?.id === id ? null : current));
    setDeleting(false);
    setToDelete(null);
    stats.reload();
    offers.reload();
    locations.reload();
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
    setEstado("");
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
          <StatusFilter stats={stats.data} selected={estado} onSelect={handleEstado} />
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
            onStatus={handleStatus}
            onDelete={setToDelete}
          />

          {pagination && pagination.totalPages > 1 && (
            <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={handlePage} />
          )}
        </section>
      </main>

      <footer className="border-t-2 border-espresso px-4 py-6 text-center text-sm font-medium text-espresso-soft">
        Los datos salen de tu base PostgreSQL y se actualizan al sincronizar.
      </footer>

      <OfferModal offer={selected} onClose={() => setSelected(null)} onStatus={handleStatus} onDelete={setToDelete} />
      <ConfirmDeleteDialog offer={toDelete} busy={deleting} onCancel={() => setToDelete(null)} onConfirm={() => void confirmDelete()} />
    </>
  );
}
