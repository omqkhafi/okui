// SPDX-License-Identifier: Apache-2.0
export type Theme = "light" | "dark";
export const THEME_KEY = "ok-theme";

// Runs in <head> before first paint: the stored choice, else the system preference.
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}`;
