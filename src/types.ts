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
  /** Used instead of acceptAll / rejectAll when the site has only one category. */
  accept: string;
  reject: string;
  manage: string;
  save: string;
  preferencesTitle: string;
  preferencesBody: string;
  necessaryLabel: string;
  necessaryDescription: string;
  alwaysOn: string;
  close: string;
  /**
   * The compact banner's one line. "{categories}" becomes the site's categories,
   * e.g. "analytics" or "analytics and marketing".
   */
  compactBody: string;
  /** The compact banner's link to the preferences panel. */
  settings: string;
  /** Accessible name of the cookie icon button. */
  iconLabel: string;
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
  /**
   * "compact" (default): a small corner card with one line and equal Accept / Reject
   * buttons. "card": a larger banner with a title and fuller explanation.
   */
  layout?: "compact" | "card";
  /** Which bottom corner the compact banner and cookie icon sit in. Default "left". */
  position?: "left" | "right";
  /**
   * Once a choice is made, show a small cookie icon that reopens the preferences.
   * Default true. Turn it off only if the site has another obvious way back in,
   * such as a <CookieSettingsButton> in the footer.
   */
  showIcon?: boolean;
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
