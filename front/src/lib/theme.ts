export type Theme = "light" | "dark";

export const THEME_KEY = "jobflow-theme";

// Se ejecuta en <head> antes de pintar, para que no haya parpadeo. Sin preferencia
// guardada se usa la del sistema operativo.
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Sin almacenamiento (modo privado): el tema se aplica igual, pero no se recuerda
  }
}
