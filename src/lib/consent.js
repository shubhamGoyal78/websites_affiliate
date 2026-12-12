const KEY = "pickwise-consent";
const EVENT = "pickwise-consent-change";
const OPEN_EVENT = "pickwise-consent-open";

export const CONSENT_LABELS = {
  granted: { analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" },
  denied: { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" },
};

export function readConsent() {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(KEY);
  return value === "granted" || value === "denied" ? value : null;
}

export function pushConsent(state) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  const gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };
  gtag("consent", "update", CONSENT_LABELS[state]);
}

export function saveConsent(state) {
  window.localStorage.setItem(KEY, state);
  pushConsent(state);
  window.dispatchEvent(new Event(EVENT));
}

export function onConsentChange(handler) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

export function openConsentBanner() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onConsentOpen(handler) {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}