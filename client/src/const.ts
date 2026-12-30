export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const APP_TITLE = import.meta.env.VITE_APP_TITLE || "تشخيصي | Tashkheesy";

// Unified logo source — local public asset for reliability
export const APP_LOGO = "/favicon.svg";

// Sign-in is the in-app magic-link page.
export const getLoginUrl = () => "/login";
