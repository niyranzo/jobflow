import type { ReactNode } from "react";

interface StateMessageProps {
  /** Icono dentro del círculo de color. */
  icon: ReactNode;
  /** Color del círculo: uno de los tonos de la paleta. */
  tone: "total" | "it" | "atencion" | "otros";
  title: string;
  children: ReactNode;
  /** Botón de acción (reintentar, quitar filtros...). */
  action?: ReactNode;
}

// Mensaje a pantalla completa para los estados vacío y de error.
export function StateMessage({ icon, tone, title, children, action }: StateMessageProps) {
  return (
    <div
      data-tone={tone}
      role="status"
      className="retro-box mx-auto flex max-w-xl flex-col items-center gap-4 rounded-[24px] bg-cream px-6 py-10 text-center [--o:8px] [--shade:var(--tone-deep)]"
    >
      <span className="flex size-16 items-center justify-center rounded-full border-2 border-espresso bg-(--tone) text-3xl">{icon}</span>
      <h3 className="font-display text-xl font-extrabold sm:text-2xl">{title}</h3>
      <p className="max-w-sm leading-relaxed text-espresso-soft">{children}</p>
      {action}
    </div>
  );
}

interface ActionButtonProps {
  onClick: () => void;
  children: ReactNode;
}

export function ActionButton({ onClick, children }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="retro-box retro-press rounded-full bg-espresso px-6 py-3 font-bold text-cream [--o:5px] [--shade:var(--color-marigold)]"
    >
      {children}
    </button>
  );
}
