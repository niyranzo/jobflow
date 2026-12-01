"use client";

import { fetchAllLocations, fetchOffer, fetchOffers, fetchStats } from "@/lib/api";
import type { OffersQuery } from "@/lib/types";
import { useApiData } from "./useApiData";

export function useStats() {
  return useApiData(fetchStats, [], { keepPrevious: true });
}

export function useOffers(query: OffersQuery) {
  return useApiData((signal) => fetchOffers(query, signal), [query], { keepPrevious: true });
}

export function useLocations() {
  return useApiData(fetchAllLocations, [], { keepPrevious: true });
}

export function useOffer(id: number | null) {
  return useApiData((signal) => fetchOffer(id as number, signal), [id], { enabled: id !== null });
}
