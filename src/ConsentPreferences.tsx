"use client";

import { useEffect, useRef, useState } from "react";
import { useConsent } from "./ConsentProvider";
import type { ConsentChoices } from "./types";

/** Preferences panel. A native modal <dialog>, so focus trapping and Escape come for free. */
export function ConsentPreferences() {
  const { preferencesOpen, closePreferences, choices, categories, save, acceptAll, rejectAll, policyUrl, text } =
    useConsent();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<ConsentChoices>(choices);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (preferencesOpen && !dialog.open) {
      setDraft(choices);
      dialog.showModal();
    } else if (!preferencesOpen && dialog.open) {
      dialog.close();
    }
  }, [preferencesOpen, choices]);

  return (
    <dialog
      ref={ref}
      className="bpwc-dialog"
      aria-labelledby="bpwc-prefs-title"
      onClose={closePreferences}
      data-lenis-prevent
    >
      <form
        method="dialog"
        className="bpwc-dialog__inner"
        onSubmit={(e) => {
          e.preventDefault();
          save(draft);
        }}
      >
        <div className="bpwc-dialog__head">
          <h2 id="bpwc-prefs-title" className="bpwc-title">
            {text.preferencesTitle}
          </h2>
          <button type="button" className="bpwc-close" onClick={closePreferences} aria-label={text.close}>
            ×
          </button>
        </div>
        <p className="bpwc-body">
          {text.preferencesBody}{" "}
          <a href={policyUrl} className="bpwc-link">
            {text.policyLinkLabel}
          </a>
          .
        </p>

        <ul className="bpwc-list">
          <li className="bpwc-item">
            <div>
              <p className="bpwc-item__label">{text.necessaryLabel}</p>
              <p className="bpwc-item__desc">{text.necessaryDescription}</p>
            </div>
            <span className="bpwc-always">{text.alwaysOn}</span>
          </li>
          {categories.map((k) => (
            <li key={k} className="bpwc-item">
              <label htmlFor={`bpwc-${k}`}>
                <span className="bpwc-item__label">{text.categories[k].label}</span>
                <span className="bpwc-item__desc">{text.categories[k].description}</span>
              </label>
              <input
                id={`bpwc-${k}`}
                type="checkbox"
                role="switch"
                className="bpwc-switch"
                checked={draft[k]}
                onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.checked }))}
              />
            </li>
          ))}
        </ul>

        <div className="bpwc-actions">
          <button type="submit" className="bpwc-btn bpwc-btn--primary">
            {text.save}
          </button>
          <button type="button" className="bpwc-btn bpwc-btn--ghost" onClick={acceptAll}>
            {text.acceptAll}
          </button>
          <button type="button" className="bpwc-btn bpwc-btn--ghost" onClick={rejectAll}>
            {text.rejectAll}
          </button>
        </div>
      </form>
    </dialog>
  );
}
