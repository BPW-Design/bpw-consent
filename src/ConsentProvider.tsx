"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { DEFAULT_COOKIE_NAME, DEFAULT_COOKIES_TO_CLEAR, DEFAULT_EXPIRY_DAYS, resolveText } from "./defaults";
import { pushConsentUpdate } from "./gtm";
import { clearCookies, NONE, parseConsent, withdrawn, writeConsentCookie } from "./storage";
import type { ConsentCategory, ConsentChoices, ConsentConfig, ConsentText } from "./types";
import { ConsentBanner } from "./ConsentBanner";
import { ConsentPreferences } from "./ConsentPreferences";
import { ConsentIcon } from "./ConsentIcon";

export interface ConsentContextValue {
  /** False during server render and before the cookie has been read. */
  ready: boolean;
  /** True once the visitor has accepted, rejected or saved preferences. */
  decided: boolean;
  choices: ConsentChoices;
  has: (category: ConsentCategory) => boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  save: (choices: Partial<ConsentChoices>) => void;
  /** Turn one category on, e.g. from an embed's "always allow" button. */
  grant: (category: ConsentCategory) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  preferencesOpen: boolean;
  categories: ConsentCategory[];
  policyUrl: string;
  text: ConsentText;
  layout: "compact" | "card";
  position: "left" | "right";
  showIcon: boolean;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent must be used inside <ConsentProvider>");
  return ctx;
}

// A tiny store over document.cookie, so every component sees the same choice
// without hydration mismatches (the server snapshot is "not read yet").
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const notify = () => listeners.forEach((fn) => fn());

export function ConsentProvider({ config, children }: { config: ConsentConfig; children: ReactNode }) {
  const name = config.cookieName ?? DEFAULT_COOKIE_NAME;
  const version = config.version ?? 1;
  const expiryDays = config.expiryDays ?? DEFAULT_EXPIRY_DAYS;
  const { categories, policyUrl } = config;
  const layout = config.layout ?? "compact";
  const position = config.position ?? "left";
  const showIcon = config.showIcon ?? true;

  const raw = useSyncExternalStore(
    subscribe,
    () => document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? "",
    () => null,
  );
  const ready = raw !== null;
  const stored = useMemo(() => parseConsent(raw, version), [raw, version]);
  const choices = stored?.choices ?? NONE;

  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const text = useMemo(() => resolveText(config), [config]);

  // Keep the config in a ref so the callbacks stay stable across renders.
  const configRef = useRef(config);
  configRef.current = config;

  const save = useCallback(
    (next: Partial<ConsentChoices>) => {
      const before = parseConsent(
        document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1),
        version,
      )?.choices ?? null;
      // Only categories this site actually uses can be switched on.
      const allowed = configRef.current.categories;
      const merged: ConsentChoices = { ...NONE };
      for (const k of allowed) merged[k] = Boolean(next[k] ?? before?.[k]);

      writeConsentCookie(name, { v: version, at: new Date().toISOString(), choices: merged }, expiryDays);
      for (const k of withdrawn(before, merged)) {
        clearCookies([...DEFAULT_COOKIES_TO_CLEAR[k], ...(configRef.current.cookiesToClear?.[k] ?? [])]);
      }
      setPreferencesOpen(false);
      notify();
    },
    [name, version, expiryDays],
  );

  const acceptAll = useCallback(
    () => save(Object.fromEntries(configRef.current.categories.map((k) => [k, true]))),
    [save],
  );
  const rejectAll = useCallback(() => save({ ...NONE }), [save]);
  const grant = useCallback((k: ConsentCategory) => save({ ...choices, [k]: true }), [save, choices]);

  // Tell GTM and Google tags whenever the choice changes.
  useEffect(() => {
    if (stored) pushConsentUpdate(stored.choices);
  }, [stored]);

  const value = useMemo<ConsentContextValue>(
    () => ({
      ready,
      decided: stored !== null,
      choices,
      has: (k) => choices[k],
      acceptAll,
      rejectAll,
      save,
      grant,
      openPreferences: () => setPreferencesOpen(true),
      closePreferences: () => setPreferencesOpen(false),
      preferencesOpen,
      categories,
      policyUrl,
      text,
      layout,
      position,
      showIcon,
    }),
    [ready, stored, choices, acceptAll, rejectAll, save, grant, preferencesOpen, categories, policyUrl, text, layout, position, showIcon],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
      <ConsentBanner />
      <ConsentIcon />
      <ConsentPreferences />
    </ConsentContext.Provider>
  );
}
