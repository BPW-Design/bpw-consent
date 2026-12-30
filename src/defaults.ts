import type { ConsentCategory, ConsentConfig, ConsentText } from "./types";

export const DEFAULT_COOKIE_NAME = "bpw_consent";
export const DEFAULT_EXPIRY_DAYS = 180;

export const DEFAULT_TEXT: ConsentText = {
  bannerTitle: "Cookies on this site",
  bannerBody:
    "We use some essential cookies to make this site work. We'd also like to set optional cookies to understand how you use the site and improve it. We won't set optional cookies unless you allow them.",
  policyLinkLabel: "Read our cookie notice",
  acceptAll: "Accept all",
  rejectAll: "Reject all",
  accept: "Accept",
  reject: "Reject",
  manage: "Manage preferences",
  save: "Save preferences",
  preferencesTitle: "Cookie preferences",
  preferencesBody:
    "Choose which optional cookies you're happy for us to use. You can change your mind at any time using the cookie icon or the cookie settings link.",
  necessaryLabel: "Strictly necessary",
  necessaryDescription:
    "Needed for the site to work, for example to remember your cookie choices and keep forms secure. These can't be turned off.",
  alwaysOn: "Always on",
  close: "Close",
  compactBody: "We'd like to use {categories} cookies to understand how the site is used and improve it.",
  settings: "Settings",
  iconLabel: "Cookie settings",
  categories: {
    analytics: {
      label: "Analytics",
      description:
        "Help us understand how people find and use the site, such as which pages are visited, so we can improve it.",
    },
    marketing: {
      label: "Marketing",
      description:
        "Set by advertising partners such as Google, LinkedIn and Meta to measure campaigns and show relevant ads. Also covers embedded content like YouTube videos.",
    },
    functional: {
      label: "Functional",
      description: "Remember choices you make and turn on extra features, such as live chat or maps.",
    },
  },
};

/** Cookies removed when a category is withdrawn. Sites can add more through config. */
export const DEFAULT_COOKIES_TO_CLEAR: Record<ConsentCategory, (string | RegExp)[]> = {
  analytics: [/^_ga(_.*)?$/, "_gid", /^_gat/, /^_clck/, /^_clsk/, /^_hj/],
  marketing: [/^_gcl_/, "_fbp", "_fbc", "li_fat_id", "_uetsid", "_uetvid"],
  functional: [],
};

export function resolveText(config: ConsentConfig): ConsentText {
  const t = config.text ?? {};
  const categories = { ...DEFAULT_TEXT.categories };
  for (const key of Object.keys(categories) as ConsentCategory[]) {
    categories[key] = { ...categories[key], ...t.categories?.[key] };
  }
  return { ...DEFAULT_TEXT, ...t, categories };
}
