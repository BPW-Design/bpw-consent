"use client";

import { useConsent } from "./ConsentProvider";

/**
 * Small cookie button shown in a corner once the visitor has chosen, so they can
 * always get back to their preferences. Rendered by the provider; turn it off
 * with `showIcon: false`.
 */
export function ConsentIcon() {
  const { ready, decided, preferencesOpen, showIcon, openPreferences, position, text } = useConsent();
  if (!ready || !decided || preferencesOpen || !showIcon) return null;

  return (
    <button
      type="button"
      className={`bpwc-icon bpwc-pos-${position}`}
      onClick={openPreferences}
      aria-label={text.iconLabel}
      title={text.iconLabel}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5Zm-3.5 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-1 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 1a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"
        />
      </svg>
    </button>
  );
}
