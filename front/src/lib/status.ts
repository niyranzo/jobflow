import type { OfferStatus } from "./types";

// Estados de seguimiento, en el orden en que se muestran. "tone" es el fondo de la etiqueta.
export const STATUS_OPTIONS: { value: OfferStatus; label: string; tone: string }[] = [
  { value: "PENDIENTE", label: "Pendiente", tone: "bg-cream" },
  { value: "APLICADA", label: "Aplicada", tone: "bg-azure" },
  { value: "ENTREVISTA", label: "Entrevista", tone: "bg-marigold" },
  { value: "DESCARTADA", label: "Descartada", tone: "bg-sand-deep" },
  { value: "ACEPTADA", label: "Aceptada", tone: "bg-lagoon" },
];

export function statusInfo(status: OfferStatus) {
  return STATUS_OPTIONS.find((option) => option.value === status) ?? STATUS_OPTIONS[0];
}
