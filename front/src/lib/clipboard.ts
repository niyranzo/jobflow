// Copia texto al portapapeles. La API moderna solo existe en contextos seguros
// (https o localhost); si no está, se recurre a un campo de texto temporal.
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.style.position = "fixed";
    field.style.opacity = "0";
    // Dentro del <dialog> abierto, si lo hay: fuera de él no se puede enfocar
    (document.querySelector("dialog[open]") ?? document.body).appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
}
