const dateFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function toDate(iso: string | null): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(iso: string | null): string | null {
  const date = toDate(iso);
  return date ? dateFormat.format(date) : null;
}

export function formatDateTime(iso: string | null): string | null {
  const date = toDate(iso);
  return date ? dateTimeFormat.format(date) : null;
}

const SMALL_WORDS = new Set(["de", "del", "la", "las", "el", "los", "y", "e", "o", "u", "a", "en", "con", "para", "por", "al", "un", "una"]);

// Muchos correos traen puestos y empresas TODO EN MAYÚSCULAS. Se muestran en
// formato título para leerse mejor; el dato guardado en la base no se toca.
// Si el texto ya tiene minúsculas, se deja tal cual.
export function humanize(text: string | null): string {
  if (!text) return "";
  if (/\p{Ll}/u.test(text)) return text;
  return text.toLowerCase().replace(/(^|[\s\-(.])(\p{L})(\p{L}*)/gu, (match, before: string, first: string, rest: string, offset: number) => {
    if (offset > 0 && SMALL_WORDS.has(first + rest)) return match;
    return before + first.toUpperCase() + rest;
  });
}

// Solo se enlazan direcciones http(s); cualquier otra cosa (por ejemplo
// "javascript:") se descarta por seguridad.
export function safeHttpUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function formatNumber(value: number): string {
  return value.toLocaleString("es-ES");
}
