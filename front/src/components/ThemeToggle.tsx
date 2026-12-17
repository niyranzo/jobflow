"use client";

import { applyTheme } from "@/lib/theme";
import { MoonIcon, SunIcon } from "./Icons";

// El icono visible lo decide el CSS según el tema, así no hay desajustes al cargar.
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={() => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}
      aria-label="Cambiar entre modo claro y oscuro"
      title="Cambiar tema"
      className="retro-box retro-press flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-xl [--o:3px]"
    >
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </button>
  );
}
