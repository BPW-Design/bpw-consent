import type { ConsentChoices } from "./types";

declare global {
  interface Window {
    dataLayer?: unknown[];
    __bpwConsentModeReady?: boolean;
  }
}

/** Google Consent Mode v2 signals for a set of choices. */
export function consentModeSignals(c: ConsentChoices) {
  const g = (on: boolean) => (on ? "granted" : "denied");
  return {
    analytics_storage: g(c.analytics),
    ad_storage: g(c.marketing),
    ad_user_data: g(c.marketing),
    ad_personalization: g(c.marketing),
    functionality_storage: g(c.functional),
    personalization_storage: g(c.functional),
    security_storage: "granted",
  };
}

/** The standard gtag shim: GTM expects an Arguments object, not an array. */
export function gtag(..._args: unknown[]) {
  (window.dataLayer ||= []).push(arguments);
}

/**
 * Tell Google tags and GTM about a change. Only sends a consent update once the
 * GTM snippet has set the defaults, as an update before the defaults is ignored.
 * Always pushes a "bpw_consent_update" event so non-Google tags in GTM can use it
 * as a trigger, with the choices in the data layer as bpw_consent.analytics etc.
 */
export function pushConsentUpdate(c: ConsentChoices) {
  if (typeof window === "undefined") return;
  if (window.__bpwConsentModeReady) gtag("consent", "update", consentModeSignals(c));
  (window.dataLayer ||= []).push({ event: "bpw_consent_update", bpw_consent: { ...c } });
}

/** Inline snippet: Consent Mode defaults, the visitor's current choices, then GTM itself. */
export function gtmSnippet(id: string, c: ConsentChoices) {
  const denied = consentModeSignals({ analytics: false, marketing: false, functional: false });
  return [
    `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}`,
    `gtag('consent','default',${JSON.stringify({ ...denied, wait_for_update: 500 })});`,
    `gtag('consent','update',${JSON.stringify(consentModeSignals(c))});`,
    `window.__bpwConsentModeReady=true;`,
    `dataLayer.push({event:'bpw_consent_update',bpw_consent:${JSON.stringify(c)}});`,
    `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(id)});`,
  ].join("");
}
