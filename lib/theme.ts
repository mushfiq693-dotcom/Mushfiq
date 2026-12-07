// Theme persistence. localStorage can throw (Safari private mode, disabled
// storage, quota), so every access is wrapped in try/catch.

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "toji-theme";

export function readStoredTheme(): Theme | null {
  try {
    const v = window.localStorage.getItem(THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* storage unavailable: the choice just won't survive a reload */
  }
}

/**
 * Inline <head> script, runs before first paint:
 *  - adds html.js (load-entrance CSS hooks)
 *  - applies a saved manual theme (--tp + data-theme) so there is no flash
 */
export const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='dark'||t==='light'){d.setAttribute('data-theme',t);d.style.setProperty('--tp',t==='dark'?'1':'0');}}catch(e){}})();`;
