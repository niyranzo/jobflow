import type { Category } from "./types";

export type Tone = "it" | "atencion" | "otros" | "total";

export const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: "IT", label: "IT" },
  { value: "ATENCION_CLIENTE", label: "Atención al cliente" },
  { value: "OTROS", label: "Otros" },
];

// Cualquier categoría que no sea IT ni Atención al cliente cuenta como "Otros",
// igual que hace el backend en las estadísticas.
export function categoryInfo(category: string | null): { label: string; tone: Tone } {
  if (category === "IT") return { label: "IT", tone: "it" };
  if (category === "ATENCION_CLIENTE") return { label: "Atención al cliente", tone: "atencion" };
  return { label: "Otros", tone: "otros" };
}
