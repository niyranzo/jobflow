// Cintas onduladas de los cuatro colores: el "flujo" de correos hacia las ofertas.
// Es puramente decorativo, por eso está oculto para los lectores de pantalla.
const BANDS = [
  { color: "var(--color-marigold)", offset: 0 },
  { color: "var(--color-poppy)", offset: 21 },
  { color: "var(--color-lagoon)", offset: 42 },
  { color: "var(--color-azure)", offset: 63 },
];

const WAVE = "M-20,62 C180,-6 360,-6 560,62 S940,130 1140,62 S1360,10 1460,40";

export function Ribbons() {
  return (
    <svg
      viewBox="0 0 1440 190"
      preserveAspectRatio="none"
      className="block h-28 w-full sm:h-36 lg:h-44"
      aria-hidden="true"
    >
      {BANDS.map(({ color, offset }) => (
        <g key={color} transform={`translate(0 ${offset})`}>
          <path d={WAVE} fill="none" stroke="var(--color-espresso)" strokeWidth="24" vectorEffect="non-scaling-stroke" />
          <path d={WAVE} fill="none" stroke={color} strokeWidth="19" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </svg>
  );
}
