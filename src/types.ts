/** Optional cookie categories. Strictly necessary cookies need no consent, so they aren't a category. */
export type ConsentCategory = "analytics" | "marketing" | "functional";

export type ConsentChoices = Record<ConsentCategory, boolean>;

/** What gets stored in the consent cookie. */
export interface StoredConsent {
  /** Matches ConsentConfig.version. A different version means the visitor is asked again. */
  v: number;
  /** When the choice was made (ISO string). */
  at: string;
  choices: ConsentChoices;
}

export interface CategoryText {
  label: string;
  description: string;
}

export interface ConsentText {
  bannerTitle: string;
  bannerBody: string;
  policyLinkLabel: string;
  acceptAll: string;
  rejectAll: string;
  manage: string;
  save: string;
  preferencesTitle: string;
  preferencesBody: string;
  necessaryLabel: string;
  necessaryDescription: string;
  alwaysOn: string;
  close: string;
  categories: Record<ConsentCategory, CategoryText>;
}

export interface ConsentConfig {
  /** The optional categories this site uses. Only these are shown to visitors. */
  categories: ConsentCategory[];
  /** Link to the site's cookie notice or policy. */
  policyUrl: string;
  /**
   * Bump this when the site starts using new kinds of cookies.
   * Visitors who chose under an older version are asked again.
   */
  version?: number;
  /** Cookie that stores the choice. Default "bpw_consent". */
  cookieName?: string;
  /** How long a choice lasts before the visitor is asked again. Default 180 days. */
  expiryDays?: number;
  /**
   * Cookies to delete when a category is turned off, as exact names or patterns.
   * Merged with sensible defaults (Google Analytics, Google Ads, Meta).
   */
  cookiesToClear?: Partial<Record<ConsentCategory, (string | RegExp)[]>>;
  /** Override any of the wording. */
  text?: Partial<Omit<ConsentText, "categories">> & {
    categories?: Partial<Record<ConsentCategory, Partial<CategoryText>>>;
  };
}
