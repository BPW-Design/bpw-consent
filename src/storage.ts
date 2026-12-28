import type { ConsentCategory, ConsentChoices, StoredConsent } from "./types";

export const NONE: ConsentChoices = { analytics: false, marketing: false, functional: false };

/**
 * Parse the consent cookie's value. Works on the server too, e.g. with
 * `parseConsent((await cookies()).get("bpw_consent")?.value, 1)`.
 * Returns null when there's no valid choice for this version.
 */
export function parseConsent(raw: string | undefined | null, version = 1): StoredConsent | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(decodeURIComponent(raw)) as StoredConsent;
    if (data?.v !== version || typeof data.choices !== "object") return null;
    return { v: data.v, at: data.at, choices: { ...NONE, ...data.choices } };
  } catch {
    return null;
  }
}

export function readConsentCookie(name: string, version: number): StoredConsent | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  return parseConsent(match?.slice(name.length + 1), version);
}

export function writeConsentCookie(name: string, value: StoredConsent, expiryDays: number) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${expiryDays * 86400}; Path=/; SameSite=Lax${secure}`;
}

/**
 * Delete cookies matching the patterns. Analytics tools often set cookies on the
 * root domain (".example.co.uk"), so each candidate parent domain is tried.
 */
export function clearCookies(patterns: (string | RegExp)[]) {
  if (!patterns.length || typeof document === "undefined") return;
  const names = document.cookie
    .split("; ")
    .map((c) => c.split("=")[0])
    .filter((n) => patterns.some((p) => (typeof p === "string" ? p === n : p.test(n))));
  if (!names.length) return;

  const parts = location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; Domain=.${parts.slice(i).join(".")}`);

  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
    }
  }
}

export function withdrawn(before: ConsentChoices | null, after: ConsentChoices): ConsentCategory[] {
  return (Object.keys(after) as ConsentCategory[]).filter((k) => before?.[k] !== false && !after[k]);
}
