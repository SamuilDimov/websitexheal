export const THEME_STORAGE_KEY = "xheal-theme";

/**
 * The site is light unless the visitor chooses dark. The choice lives on
 * <html data-surface>, so every token resolves from one place; this head
 * script applies a saved choice before first paint to avoid a light flash.
 */
export const themeScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.dataset.surface="dark"}catch(e){}`;
