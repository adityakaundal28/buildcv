export const THEME_KEY = "buildcv:theme";

/**
 * Runs in <head> before the page paints. The site is light unless the visitor
 * has switched to dark, so a saved choice never flashes the wrong theme.
 */
export const themeScript = `(function(){try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()`;
