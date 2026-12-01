// Formas de los datos que devuelve la API de Express (back/).

export type Category = "IT" | "ATENCION_CLIENTE" | "OTROS";
export type SortOrder = "asc" | "desc";

export interface Offer {
  id: number;
  puesto: string;
  empresa: string | null;
  ubicacion: string | null;
  categoria: string | null;
  enlace: string | null;
  fecha_registro: string | null;
}

export interface OfferDetail extends Offer {
  descripcion: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OffersResponse {
  data: Offer[];
  pagination: Pagination;
}

export interface Stats {
  total: number;
  it: number;
  atencionCliente: number;
  otros: number;
}

// Estado de una sincronización con n8n (lo calcula el backend a partir de la ejecución real)
export interface SyncState {
  id: string;
  status: "syncing" | "completed" | "error";
  startedAt: string | null;
  stoppedAt: string | null;
  message?: string;
}

export interface OffersQuery {
  page: number;
  limit: number;
  search: string;
  categoria: Category | "";
  ubicacion: string;
  order: SortOrder;
}
