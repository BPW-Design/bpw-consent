"use client";

import Script from "next/script";
import type { ComponentProps } from "react";
import { useConsent } from "./ConsentProvider";
import type { ConsentCategory } from "./types";

type ScriptProps = ComponentProps<typeof Script>;

/**
 * next/script that only loads once the visitor has allowed `category`.
 * Use for anything outside GTM: Meta pixel, Hotjar, chat widgets and so on.
 *
 *   <ConsentScript category="analytics" src="https://example.com/tag.js" />
 */
export function ConsentScript({
  category,
  ...props
}: Omit<ScriptProps, "strategy"> & { category: ConsentCategory; strategy?: "afterInteractive" | "lazyOnload" }) {
  const { has } = useConsent();
  if (!has(category)) return null;
  return <Script {...props} />;
}
