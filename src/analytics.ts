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
  if (!initialized) return;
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
  | "compare";

export function trackSignupClick(location: SignupLocation) {
  if (!initialized) return;
  ReactGA.event("sign_up_click", { location, transport_type: "beacon" });
}
