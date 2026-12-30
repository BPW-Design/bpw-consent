"use client";

import { useConsent } from "./ConsentProvider";

/** "analytics", "analytics and marketing", "analytics, marketing and functional" */
function listCategories(labels: string[]) {
  const l = labels.map((s) => s.toLowerCase());
  return l.length < 2 ? (l[0] ?? "optional") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
}

/**
 * Non-blocking banner shown until the visitor chooses. "Accept all" and
 * "Reject all" always have equal weight, as the ICO expects.
 */
export function ConsentBanner() {
  const {
    ready,
    decided,
    preferencesOpen,
    acceptAll,
    rejectAll,
    openPreferences,
    policyUrl,
    text,
    categories,
    layout,
    position,
  } = useConsent();
  if (!ready || decided || preferencesOpen) return null;

  if (layout === "compact") {
    const body = text.compactBody.replace(
      "{categories}",
      listCategories(categories.map((k) => text.categories[k].label)),
    );
    return (
      <section
        className={`bpwc-banner bpwc-banner--compact bpwc-pos-${position}`}
        role="region"
        aria-label={text.bannerTitle}
        data-lenis-prevent
      >
        <p className="bpwc-body bpwc-body--compact">
          {body}{" "}
          <a href={policyUrl} className="bpwc-link">
            {text.policyLinkLabel}
          </a>
        </p>
        <div className="bpwc-actions">
          <button type="button" className="bpwc-btn bpwc-btn--sm bpwc-btn--primary" onClick={acceptAll}>
            {categories.length > 1 ? text.acceptAll : text.accept}
          </button>
          <button type="button" className="bpwc-btn bpwc-btn--sm bpwc-btn--primary" onClick={rejectAll}>
            {categories.length > 1 ? text.rejectAll : text.reject}
          </button>
          <button type="button" className="bpwc-textbtn" onClick={openPreferences}>
            {text.settings}
          </button>
        </div>
      </section>
    );
  }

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
