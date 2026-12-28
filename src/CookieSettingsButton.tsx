"use client";

import type { ReactNode } from "react";
import { useConsent } from "./ConsentProvider";

/** Reopens the preferences panel. Put it in the footer so people can change their mind. */
export function CookieSettingsButton({ className, children = "Cookie settings" }: { className?: string; children?: ReactNode }) {
  const { openPreferences } = useConsent();
  return (
    <button type="button" className={className} onClick={openPreferences}>
      {children}
    </button>
  );
}
