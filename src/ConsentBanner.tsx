"use client";

import { useConsent } from "./ConsentProvider";

/**
 * Non-blocking banner shown until the visitor chooses. "Accept all" and
 * "Reject all" have equal weight, as the ICO expects.
 */
export function ConsentBanner() {
  const { ready, decided, preferencesOpen, acceptAll, rejectAll, openPreferences, policyUrl, text } = useConsent();
  if (!ready || decided || preferencesOpen) return null;

  return (
    <section className="bpwc-banner" role="region" aria-labelledby="bpwc-banner-title" data-lenis-prevent>
      <div className="bpwc-banner__copy">
        <h2 id="bpwc-banner-title" className="bpwc-title">
          {text.bannerTitle}
        </h2>
        <p className="bpwc-body">
          {text.bannerBody}{" "}
          <a href={policyUrl} className="bpwc-link">
            {text.policyLinkLabel}
          </a>
          .
        </p>
      </div>
      <div className="bpwc-actions">
        <button type="button" className="bpwc-btn bpwc-btn--primary" onClick={acceptAll}>
          {text.acceptAll}
        </button>
        <button type="button" className="bpwc-btn bpwc-btn--primary" onClick={rejectAll}>
          {text.rejectAll}
        </button>
        <button type="button" className="bpwc-btn bpwc-btn--ghost" onClick={openPreferences}>
          {text.manage}
        </button>
      </div>
    </section>
  );
}
