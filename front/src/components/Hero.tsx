import { SyncPanel, type SyncStatus } from "./SyncButton";

interface HeroProps {
  syncStatus: SyncStatus;
  syncMessage?: string;
  onSync: () => void;
}

// Bienvenida: el nombre de la app en grande y, al lado, el botón de sincronización.
export function Hero({ syncStatus, syncMessage, onSync }: HeroProps) {
  return (
    <section id="top" className="mx-auto grid max-w-6xl items-end gap-8 px-4 pb-6 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
      <div>
        <h1 className="font-display text-[clamp(3rem,13vw,6.25rem)] font-black leading-[0.95] tracking-tight [text-shadow:0.05em_0.05em_0_var(--color-marigold)]">
          JobFlow
        </h1>
        <p className="mt-6 max-w-md text-lg font-medium leading-snug sm:text-xl">
          Las ofertas que llegan a tu correo, clasificadas y listas para consultar.
        </p>
      </div>
      <SyncPanel status={syncStatus} message={syncMessage} onSync={onSync} />
    </section>
  );
}
