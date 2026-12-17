"use client";

import { copyText } from "@/lib/clipboard";
import { safeHttpUrl } from "@/lib/format";
import type { Offer } from "@/lib/types";
import { ShareIcon } from "./Icons";
import { useToast } from "./Toasts";

// Copia el enlace original guardado en la base. En móviles y tabletas abre además
// el menú de compartir del sistema.
export function ShareButton({ offer }: { offer: Offer }) {
  const notify = useToast();
  // Se comparte el texto tal cual está guardado, pero solo si es http(s)
  const link = safeHttpUrl(offer.enlace) ? offer.enlace!.trim() : null;

  async function share() {
    if (!link) {
      notify("Esta oferta no tiene un enlace para compartir", "error");
      return;
    }
    // Las dos llamadas salen a la vez: el navegador exige que sea justo tras la pulsación
    const copying = copyText(link);
    const native =
      typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches
        ? navigator.share({ title: offer.puesto, url: link })
        : null;
    // Cerrar el menú del sistema sin elegir nada no es un error
    native?.catch(() => {});

    if (await copying) notify("Enlace copiado");
    else notify("No se pudo copiar el enlace", "error");
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      aria-disabled={!link}
      aria-label={link ? "Compartir oferta" : "Compartir no disponible: la oferta no tiene enlace"}
      title={link ? "Compartir oferta" : "Esta oferta no tiene enlace"}
      className={`retro-box retro-press flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-lg [--o:3px] ${link ? "" : "cursor-not-allowed opacity-50"}`}
    >
      <ShareIcon />
    </button>
  );
}
