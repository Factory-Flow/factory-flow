import ReactGA from "react-ga4";

const GA_MEASUREMENT_ID = "G-MBRSNLKTMD";
const CONSENT_KEY = "factory-flow-cookie-consent";

export type ConsentState = "accepted" | "declined" | null;

let initialized = false;

export function readConsent(): ConsentState {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
}

export function storeConsent(value: "accepted" | "declined") {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage unavailable: the choice applies to this page load only.
  }
  // gtag.js honours this window flag, so a later decline stops GA even after it has loaded.
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = value === "declined";
  if (value === "declined") deleteAnalyticsCookies();
}

/** Removes GA's first-party cookies (_ga, _ga_<id>) when consent is withdrawn. */
function deleteAnalyticsCookies() {
  const names = document.cookie
    .split(";")
    .map((part) => part.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  // GA sets its cookies on the top-most registrable domain, so clear every parent domain too.
  const labels = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < labels.length - 1; i++) domains.push(`;domain=.${labels.slice(i).join(".")}`);
  for (const name of names) {
    for (const domain of domains) document.cookie = `${name}=;path=/;max-age=0${domain}`;
  }
}

export const COOKIE_SETTINGS_OPEN_EVENT = "factory-flow:cookie-settings-open";

/** Re-opens the cookie banner so the visitor can change an earlier choice. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_OPEN_EVENT));
}

/** Loads GA only in production and only after the visitor has accepted cookies. */
export function initAnalytics(): boolean {
  if (initialized) return true;
  if (!import.meta.env.PROD || readConsent() !== "accepted") return false;
  ReactGA.initialize(GA_MEASUREMENT_ID);
  initialized = true;
  return true;
}

export function trackPageview(page: string) {
  if (!initialized || readConsent() !== "accepted") return;
  ReactGA.send({ hitType: "pageview", page });
}

/** Where on the site a sign-up button lives, reported as the `location` event parameter. */
export type SignupLocation =
  | "navbar"
  | "navbar_mobile"
  | "hero"
  | "promo_banner"
  | "pricing_basic"
  | "pricing_pro"
  | "pricing_enterprise"
  | "final_cta"
  | "compare"
  | "about_page";

export function trackSignupClick(location: SignupLocation) {
  if (!initialized || readConsent() !== "accepted") return;
  ReactGA.event("sign_up_click", { location, transport_type: "beacon" });
}
