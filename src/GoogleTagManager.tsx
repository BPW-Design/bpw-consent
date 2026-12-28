"use client";

import Script from "next/script";
import { useConsent } from "./ConsentProvider";
import { gtmSnippet } from "./gtm";

/**
 * Google Tag Manager with Google Consent Mode v2.
 *
 * mode "basic" (default, and the safe choice under UK PECR): GTM isn't loaded at
 * all until the visitor allows analytics or marketing.
 *
 * mode "advanced": GTM loads straight away with everything denied, so Google tags
 * send cookieless pings. The ICO treats those as still needing consent in many
 * cases, so only use it if you've decided that's acceptable for the site.
 *
 * Either way, in GTM give each tag the right consent requirement
 * (analytics_storage / ad_storage) or trigger it on the "bpw_consent_update" event.
 */
export function GoogleTagManager({ id, mode = "basic" }: { id: string | undefined; mode?: "basic" | "advanced" }) {
  const { ready, choices } = useConsent();
  if (!id || !ready) return null;
  if (mode === "basic" && !choices.analytics && !choices.marketing) return null;
  // Rendered once: later changes go through Consent Mode updates from the provider.
  return (
    <Script id="bpw-gtm" strategy="afterInteractive">
      {gtmSnippet(id, choices)}
    </Script>
  );
}
