"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useConsent } from "./ConsentProvider";
import type { ConsentCategory } from "./types";

/**
 * Click-to-load wrapper for third-party embeds that set cookies (YouTube, Vimeo,
 * Google Maps, Instagram...). Shows a placeholder until the visitor loads it once
 * or allows the category.
 *
 *   <ConsentEmbed provider="YouTube" className="aspect-video">
 *     <iframe src="https://www.youtube-nocookie.com/embed/ID" ... />
 *   </ConsentEmbed>
 */
export function ConsentEmbed({
  provider,
  category = "marketing",
  className,
  children,
  placeholder,
}: {
  /** Shown to the visitor, e.g. "YouTube". */
  provider: string;
  category?: ConsentCategory;
  className?: string;
  children: ReactNode;
  /** Shown behind the message, e.g. a video poster image. */
  placeholder?: ReactNode;
}) {
  const { ready, has, grant, policyUrl, text } = useConsent();
  const [loadedOnce, setLoadedOnce] = useState(false);

  if (ready && (has(category) || loadedOnce)) return <div className={className}>{children}</div>;

  return (
    <div className={`bpwc-embed ${className ?? ""}`}>
      {placeholder}
      <div className="bpwc-embed__panel">
        <p className="bpwc-body">
          This content is hosted by {provider}, which may set cookies on your device.{" "}
          <a href={policyUrl} className="bpwc-link">
            {text.policyLinkLabel}
          </a>
          .
        </p>
        <div className="bpwc-actions">
          <button type="button" className="bpwc-btn bpwc-btn--primary" onClick={() => setLoadedOnce(true)}>
            Load {provider} content
          </button>
          <button type="button" className="bpwc-btn bpwc-btn--ghost" onClick={() => grant(category)}>
            Always allow {text.categories[category].label.toLowerCase()} cookies
          </button>
        </div>
      </div>
    </div>
  );
}
