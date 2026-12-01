// Etiqueta con el nombre de la categoría. El color por sí solo no basta para
// distinguirlas (accesibilidad), así que siempre lleva texto.
export function CategoryBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border-2 border-espresso bg-cream px-3 py-0.5 text-sm font-semibold">
      {label}
    </span>
  );
}
