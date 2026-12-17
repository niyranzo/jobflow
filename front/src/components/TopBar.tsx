import { ThemeToggle } from "./ThemeToggle";

// Barra superior fija: marca a la izquierda y salto a cada sección a la derecha.
export function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-espresso bg-sand">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5 rounded-full font-display text-base font-bold" aria-label="JobFlow, ir al inicio">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
            <circle cx="16" cy="16" r="14" fill="var(--color-marigold)" stroke="var(--color-espresso)" strokeWidth="2.5" />
            <path d="M5 18c3-6 6-6 9 0s6 6 9 0" fill="none" stroke="var(--color-espresso)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          JobFlow
        </a>
        <nav aria-label="Secciones">
          <ul className="flex items-center gap-1 text-sm font-semibold">
            {/* En pantallas muy estrechas no cabe junto al botón de tema */}
            <li className="max-[359px]:hidden">
              <a href="#resumen" className="rounded-full px-2 py-2 hover:bg-espresso sm:px-3.5 hover:text-cream">
                Resumen
              </a>
            </li>
            <li>
              <a href="#ofertas" className="rounded-full px-2 py-2 hover:bg-espresso sm:px-3.5 hover:text-cream">
                Ofertas
              </a>
            </li>
            <li className="ml-1 sm:ml-2">
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
