# @bpw/consent

Cookie consent for BPW Design's Next.js builds, written for UK PECR and UK GDPR:

- a small corner banner by default, where "Reject" is as easy as "Accept" (or a larger card with `layout: "card"`)
- after the visitor chooses, a small cookie icon that reopens the preferences
- a preferences panel with a toggle for each category
- Google Tag Manager that only loads once there's consent, with Google Consent Mode v2 signals
- `ConsentScript` for other third-party scripts and `ConsentEmbed` for YouTube, Vimeo and Maps embeds
- withdrawn categories have their cookies cleared (GA, Google Ads, Meta, LinkedIn, Clarity and Hotjar by default)

The choice is kept in a first-party `bpw_consent` cookie on each site's own domain. Nothing loads from another server.

The package ships TypeScript source and Next.js compiles it, so there's no build step.

## Install

```bash
npm install github:BPW-Design/bpw-consent#v0.1.0
```

In `next.config.ts`:

```ts
const nextConfig: NextConfig = {
  transpilePackages: ["@bpw/consent"],
};
```

## Use

`app/layout.tsx`:

```tsx
import { ConsentProvider, GoogleTagManager } from "@bpw/consent";
import "@bpw/consent/styles.css";

const consent = {
  categories: ["analytics", "marketing"],   // only the ones the site uses
  policyUrl: "/cookie-notice",
} satisfies ConsentConfig;

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB">
      <body>
        <ConsentProvider config={consent}>
          {children}
          <GoogleTagManager id={process.env.NEXT_PUBLIC_GTM_ID} />
        </ConsentProvider>
      </body>
    </html>
  );
}
```

The provider renders the banner, the cookie icon and the preferences panel itself. A footer link is a good second way back in:

```tsx
import { CookieSettingsButton } from "@bpw/consent";

<CookieSettingsButton className="hover:underline" />
```

### Other scripts

```tsx
<ConsentScript category="marketing" id="meta-pixel">{`!function(f,b,e,v,n,t,s){...}`}</ConsentScript>
<ConsentScript category="analytics" src="https://example.com/heatmap.js" />
```

### Embeds

```tsx
<ConsentEmbed provider="YouTube" className="aspect-video">
  <iframe src="https://www.youtube-nocookie.com/embed/VIDEO_ID" className="size-full" allowFullScreen />
</ConsentEmbed>
```

### In your own components

```tsx
const { has, choices, openPreferences } = useConsent();
if (has("functional")) { /* … */ }
```

On the server, `parseConsent(cookieValue, version)` reads the same cookie.

## Config

| Option | Default | |
| --- | --- | --- |
| `categories` | (required) | Any of `"analytics"`, `"marketing"`, `"functional"` |
| `policyUrl` | (required) | The site's cookie notice |
| `layout` | `"compact"` | `"compact"` corner card, or `"card"` for a larger banner with a title |
| `position` | `"left"` | Bottom corner for the compact banner and cookie icon |
| `showIcon` | `true` | The cookie icon shown once someone has chosen |
| `version` | `1` | Bump it when the site adds new kinds of cookies, so everyone is asked again |
| `expiryDays` | `180` | When to ask again |
| `cookieName` | `bpw_consent` | |
| `cookiesToClear` | | Extra cookie names or patterns to delete per category on withdrawal |
| `text` | | Override any wording, including category labels and descriptions |

## Theming

Override the CSS variables in the site's CSS. The styles are unlayered single-class rules, so Tailwind's reset can't strip them and a site can still override any rule.

```css
:root {
  --bpwc-bg: #0e0021;
  --bpwc-fg: #fff;
  --bpwc-muted: rgb(255 255 255 / 0.7);
  --bpwc-border: rgb(255 255 255 / 0.15);
  --bpwc-accent: #7cf5c8;
  --bpwc-accent-fg: #0e0021;
  --bpwc-font: var(--font-outfit);
}
```

### Stacking

The banner and icon use `--bpwc-z` (default `1000`). If the site has a custom cursor or its own overlays, set it between them, e.g. `--bpwc-z: 85` on bpw.design, which puts it above the logo brief (81) and below the cursor (90). The preferences panel is a native modal `<dialog>`, so it always sits on top of everything.

## GTM setup for each container

GTM only loads after the visitor accepts analytics or marketing (Consent Mode "basic"). Then:

1. In the container, open **Admin → Container settings** and turn on **Enable consent overview**.
2. Set each tag's consent requirement: GA4 needs `analytics_storage`. Google Ads and Floodlight need `ad_storage`, `ad_user_data` and `ad_personalization`.
3. For tags that aren't from Google (LinkedIn, Meta and so on), add **Require additional consent** with `ad_storage`, or fire them on the `bpw_consent_update` custom event with a condition on `bpw_consent.marketing`.

`<GoogleTagManager mode="advanced" />` loads GTM before consent, so Google can send cookieless pings. Under UK rules that's a judgement call, so don't use it by default.

## Per-site checklist

- [ ] Only list the categories the site really uses
- [ ] The cookie notice lists every cookie, including `bpw_consent` (strictly necessary, 180 days)
- [ ] There's a cookie settings link in the footer
- [ ] YouTube, Vimeo and Maps embeds are wrapped in `ConsentEmbed`
- [ ] Tags in GTM have consent requirements set
- [ ] With everything rejected, DevTools → Application → Cookies shows no `_ga` or other non-essential cookies
