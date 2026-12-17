// Único punto del frontend que habla con el backend Express.
// No contiene credenciales: solo la dirección pública de la API.
import type { OfferDetail, OfferStatus, OffersQuery, OffersResponse, Stats, SyncState } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  status?: number;
  /** Cuerpo JSON de la respuesta de error (por ejemplo, el id de la sincronización en curso). */
  payload?: unknown;

  constructor(message: string, status?: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

async function request<T>(path: string, signal?: AbortSignal, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, signal, cache: "no-store" });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      `No se puede conectar con el servidor (${API_URL}). Comprueba que el backend está arrancado.`,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // La respuesta no era JSON; se usa el mensaje genérico de abajo
  }

  if (!response.ok) {
    const message = (body as { message?: string } | null)?.message;
    throw new ApiError(message ?? `El servidor respondió con el error ${response.status}.`, response.status, body);
  }
  return body as T;
}

export async function fetchStats(signal?: AbortSignal): Promise<Stats> {
  const response = await request<{ data: Stats }>("/api/stats", signal);
  return response.data;
}

export function fetchOffers(query: OffersQuery, signal?: AbortSignal): Promise<OffersResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
    order: query.order,
  });
  if (query.search) params.set("search", query.search);
  if (query.categoria) params.set("categoria", query.categoria);
  if (query.ubicacion) params.set("ubicacion", query.ubicacion);
  if (query.estado) params.set("estado", query.estado);
  return request<OffersResponse>(`/api/offers?${params}`, signal);
}

export async function fetchOffer(id: number, signal?: AbortSignal): Promise<OfferDetail> {
  const response = await request<{ data: OfferDetail }>(`/api/offers/${id}`, signal);
  return response.data;
}

export async function updateOfferStatus(id: number, estado: OfferStatus): Promise<void> {
  await request(`/api/offers/${id}/estado`, undefined, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado }),
  });
}

export async function deleteOffer(id: number): Promise<void> {
  await request(`/api/offers/${id}`, undefined, { method: "DELETE" });
}

// El backend no tiene (todavía) un endpoint de ubicaciones, así que se recogen
// recorriendo el listado completo en páginas de 50. Con unos cientos de ofertas
// son 3 o 4 peticiones, una sola vez al abrir el panel.
export async function fetchAllLocations(signal?: AbortSignal): Promise<string[]> {
  const found = new Set<string>();
  const MAX_PAGES = 40;
  let page = 1;
  let totalPages = 1;

  do {
    const response = await request<OffersResponse>(`/api/offers?page=${page}&limit=50&order=desc`, signal);
    for (const offer of response.data) {
      const location = offer.ubicacion?.trim();
      if (location) found.add(location);
    }
    totalPages = response.pagination.totalPages;
    page += 1;
  } while (page <= totalPages && page <= MAX_PAGES);

  return [...found].sort((a, b) => a.localeCompare(b, "es"));
}

// --- Sincronización con n8n. El navegador solo habla con Express: nunca ve la URL ni las claves de n8n ---

export async function startSync(signal?: AbortSignal): Promise<SyncState> {
  const response = await request<{ data: SyncState }>("/api/sync", signal, { method: "POST" });
  return response.data;
}

export async function fetchSyncStatus(id: string, signal?: AbortSignal): Promise<SyncState> {
  const response = await request<{ data: SyncState }>(`/api/sync/status/${encodeURIComponent(id)}`, signal);
  return response.data;
}

/** La sincronización en curso, o null si no hay ninguna. */
export async function fetchCurrentSync(signal?: AbortSignal): Promise<SyncState | null> {
  const response = await request<{ data: SyncState | null }>("/api/sync/current", signal);
  return response.data;
}
