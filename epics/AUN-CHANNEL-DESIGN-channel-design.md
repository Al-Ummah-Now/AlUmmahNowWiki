[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Channel design: a channel's own theme, colour, layout and fonts

| | |
|---|---|
| **ID** | `AUN-CHANNEL-DESIGN` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (data, api-videos, Studio, the channel page, embeds, share cards, videos admin), [AlUmmahNowUI](../repos/AlUmmahNowUI.md) (scholar sites), [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md), [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md) (channel screens) |
| **Status** | **planned**: spec 2026-12-05 |
| **Last updated** | 2026-12-05 |
| **Origin** | Owner in chat, 2026-12-05 |
| **Linear** | [AUN-893](https://linear.app/hamzalabs/issue/AUN-893) (stories AUN-894 to AUN-904) |

> **Request (2026-12-05):** *"a new idea which could be a feature for higher tiers, full control of channel page design… like its own theme color"*. After the proposal: *"spec, design, implement"*.
>
> **Decisions (2026-12-05, later the same day), which replace parts of the first proposal:**
> - *"unlimited gets it"*. The entitlement is on by default for the **Unlimited** tier only. Super admins hold a stored Unlimited tier, so they have it. Every other tier, the scholar-sites tier included, is off by default, and an admin can turn it on per tier.
> - *"the channel theme should be available in both light or dark or only one and is the prevailing theme"*. The creator chooses the channel's modes (Light and dark, Light only, Dark only), and the channel's theme **prevails** on its pages over the viewer's site theme. The first proposal's viewer setting "Show channels in my own theme" is dropped.

Builds on [AUN-CHANNEL-SECTIONS](AUN-CHANNEL-SECTIONS-channel-sections.md) (the Home tab), [AUN-THEMES](AUN-THEMES-themes.md) (theme packages), [AUN-CMS-PAGE-BUILDER](AUN-CMS-PAGE-BUILDER-cms-page-builder.md) (typed blocks), [AUN-SCHOLAR-SITES](AUN-SCHOLAR-SITES-scholar-sites.md) (white-label sites), [CHAT-CREATOR-TIERS](CHAT-CREATOR-TIERS-creator-tiers.md) and [AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md) (tiers), the Studio brand kit (AlUmmahNow #2302) and the in-place channel header (AlUmmahNow #441, #2282).

## Goal

A channel on a tier with **Channel design** can make its pages its own, without any HTML or CSS:

1. **Theme colour.** One brand colour, from the brand kit or typed in. It paints the channel page's tabs, links, buttons, highlights and banner edge, in every theme and mode, and it can never be unreadable.
2. **Channel theme.** One of the installed theme packages (Fawanees, Lantern, Nahas, Zujaj and any package admins publish). It is a full per-component design, not a recolour.
3. **Modes.** Light and dark, Light only, or Dark only. The channel's theme and modes prevail on its pages.
4. **Layout.** The Home tab becomes a page of typed blocks: hero, about, links, featured video, featured playlist, community, and every existing section type.
5. **Fonts.** A short list of self-hosted pairs with proper Arabic.

The creator designs once. The same design reaches the web channel page, embeds, share cards, the creator's scholar site, the public API and the Apple, Android and Desktop apps.

## 1. Research

We looked at how creator platforms let people brand a page (December 2026):

| Product | What a creator controls | What we took |
|---|---|---|
| **YouTube** | Banner, picture, watermark, a featured video for subscribers and for new visitors, up to 12 shelves. No colours or fonts. | Shelves stay. A featured video and the order of sections are the minimum; colour is what is missing. |
| **Patreon** (2023 page redesign) | A cover, one brand colour applied to buttons and accents, a featured post, an about section, ordered sections. | **One colour, applied for you** to every accent, instead of a palette to fill. |
| **Substack** | Accent and background colours, heading and body fonts from a short list, a header style and a homepage layout from presets. | A **short curated font list**, never an upload. Layout from presets and typed blocks. |
| **Ko-fi** | A theme colour and a background; more customisation on the paid plan (Gold). | Design is a **tier feature**. |
| **Squarespace** | Site styles: a palette generated from a few colours, colour themes per section that keep text readable, font packs, sections and blocks. | **Generated, accessible variants** from one colour, sections built from blocks, and per-section tones from the theme. |

What we did **not** take: free colour palettes (every colour is a chance to break contrast), custom CSS (Substack and Squarespace allow it on some plans; we never do, [O34](decisions.md#o34-pages-are-built-from-typed-blocks-never-html)), uploaded fonts (licensing and Arabic quality) and free x/y placement (breaks RTL and phones).

## 2. Decisions

| ID | Decision |
|---|---|
| **CD-D1** | **Entitlement** `channelDesign` per tier in videos admin › Tiers, stored like the other tier capabilities. On by default for **Unlimited only** (owner, 2026-12-05). Super admins hold Unlimited. Every other tier, the scholar-sites tier included, is off until an admin turns it on. The channel **owner's** tier decides, as for uploads and live. |
| **CD-D2** | **Who edits:** the channel owner and channel admins (new channel capability `channel.design`). Channel roles live in videos, never in Auth RBAC. |
| **CD-D3** | **Theme colour** is one hex. The server derives every accent token per theme and mode and **clamps** each one to WCAG AA: 4.5:1 for text, 3:1 for UI parts and focus. An unreadable result cannot be stored, served or shown. |
| **CD-D4** | **Channel theme:** any installed (published) theme package, pinned to a version like a scholar site's `themeRef`. |
| **CD-D5** | **Modes:** `both`, `light` or `dark` (owner, 2026-12-05). The channel's theme and modes **prevail** over the viewer's site theme. With `both`, the viewer's light/dark choice picks the variant. With one mode, that mode is used whatever the viewer chose. |
| **CD-D6** | **The only exception is accessibility:** `forced-colors: active`, `prefers-contrast: more` and `prefers-reduced-motion` always apply on a channel page. They are accessibility needs, not theme preferences. |
| **CD-D7** | **What stays the platform's** (UNIFY): the header, account menu, language and theme controls and the logo are the same components everywhere. On a channel page they render in the channel's theme and mode, so the page is never half light and half dark. The theme colour is never applied to them. |
| **CD-D8** | **No viewer opt-out.** "Show channels in my own theme" is dropped (owner, 2026-12-05). |
| **CD-D9** | **Layout** is typed blocks from the page-builder model. No raw HTML or CSS. The existing sections migrate into blocks losslessly, and reading the old sections keeps working. |
| **CD-D10** | **Fonts:** a short curated list of self-hosted pairs with proper Arabic. No uploads. |
| **CD-D11** | **Draft, Publish, Undo.** A design is versioned. Publish is a queued, idempotent job with retry and a dead-letter queue; failures show on the videos admin Errors page with Retry ([O26](decisions.md#o26-always-async-with-admin-visible-errors)). |
| **CD-D12** | **Without the entitlement** Studio shows the Design area in the upgrade state that follows the Upgrade page's mode (Pay, Request, Closed), and the public page renders the platform default. A design saved while entitled is kept, not deleted, and returns if the tier gets the entitlement again. |
| **CD-D13** | **One design, everywhere:** web channel page, embeds, share cards (OG accent), the creator's scholar site, the public API (as tokens), Apple, Android and Desktop channel screens. |

## 3. Entitlement

- `creator_tiers.channel_design` (search D1, `INTEGER NOT NULL DEFAULT 0`). The migration sets it to 1 for `unlimited`. `unlimited: true` implies it, like every other capability.
- `CreatorTier.channelDesign?: boolean` (absent = off). The tier editor gets a **Channel design** switch with help text: "Owners on this tier can give their channel its own theme, colour, layout and fonts." / «يستطيع أصحاب القنوات في هذه الفئة أن يمنحوا قناتهم سمة ولونًا وتخطيطًا وخطوطًا خاصة بها.» Changes are audited through admin-api as `creator-tier`.
- The Upgrade page's tier cards gain a "Channel design" row, so tiers compare line by line.
- **Enforcement** in api-videos: `PUT /draft` and `POST /publish` answer 403 `channel_design_not_in_tier`. The public read serves the platform default (`design: null`) while the owner's tier lacks it. The stored design stays.
- `GET /api/channels/:id/design/draft` (Studio) carries `entitled` and `upgrade: 'pay' | 'request' | 'closed'`, so Studio shows the right state without another read.

## 4. Data

A channel's design lives with the channel, in the channel module's existing storage. There is no new bucket and no new database.

| What | Where | Notes |
|---|---|---|
| Draft | R2 `channel_sections`: `design/{channelId}/draft.json` | Written by Studio on every change (debounced), with `etag` checks (409 on a stale write) |
| History | R2 `channel_sections`: `design/{channelId}/v/{n}.json` | Every published version, kept (the last 20; older ones are deleted by the publish job) |
| Published copy | The channel record (R2 `channels`), field `design` | The compiled, clamped tokens. The channel page already reads this record, so a published design costs **no extra read** |
| Publish jobs | the videos admin jobs (`admin_jobs`, `ADMIN_JOBS_QUEUE`) | One job per publish, kind `channel.design-publish`, target the channel, with the draft etag and the version in its params; the jobs system keeps status, attempts and the error |

```ts
interface ChannelDesignInput {          // what Studio edits (the draft)
  v: 1;
  themeRef: string | null;              // 'nahas@1.0.0'; null = the platform's theme
  modes: 'both' | 'light' | 'dark';
  accent: string | null;                // '#rrggbb'; null = the theme's own
  font: 'theme' | 'kufi' | 'naskh';
  layout: ChannelLayoutBlock[] | null;  // null = the sections as they are (§7)
}
interface PublishedChannelDesign extends ChannelDesignInput {
  version: number;                      // increments per publish
  publishedAt: string; publishedBy: string;
  derivedFor: string;                   // the theme the colours were derived against ('nahas@1.0.0')
  vars: ByMode<Record<string, string>>;     // custom properties for the channel's content (§5)
  varsMore: ByMode<Record<string, string>>; // the same for prefers-contrast: more
  tokens: ByMode<ChannelDesignTokens>;      // primary, onPrimary, link, indicator, focusRing, accent
  checks: ByMode<{ fg: string; bg: string; ratio: number; min: number }[]>;
  clamped: ('light' | 'dark')[];        // modes whose colours were moved for readability
}
```

**The platform's theme.** With `themeRef: null` the colours are derived against the site's theme at publish time, recorded as `derivedFor`. A surface applies them only while that theme is the one shown; after the site theme changes, the channel shows the theme's own colours until the owner publishes again. A colour is never shown on a theme it was not checked against.

**Undo.** Studio keeps an undo stack for the draft in the session (Ctrl+Z / ⌘Z, and the Undo button). After a publish, the toast offers **Undo publish** for 10 seconds, and History lists every version with **Restore**: after a confirm it publishes that version again as a new version, through the same publish job (`POST /api/channels/:id/design/restore`), and the draft is left as it was. Undo publish is a Restore of the version before.

**Erasure and moves.** The design objects are under the channel's prefix, so channel deletion removes them and a channel move carries them (they belong to the channel, not the account).

## 5. Theme colour: derived, clamped tokens

`deriveChannelAccent(themePackage, accentHex, modes)` in `packages/theme-packages/src/channel-accent.ts`, beside the theme compiler and the contrast gate it reuses. The draft types and their validation are in `packages/shared-types/src/channel-design.ts`. Studio, api-videos, the scholar sites and the tests share both.

1. For each enabled mode, read the theme's resolved colours: `background`, `surface`, `surfaceRaised`, and the colours of the primary family.
2. **Derive** the accent family from the one colour, in OKLCH (hue and chroma kept, lightness moved):
   - `primary` (button fill) and its `onPrimary` (dark or light text, whichever passes);
   - `primaryHover`, `primaryPressed` (±6% and −10% lightness);
   - `primaryEdge`, `focusRing` (UI: 3:1 against background and surface);
   - `link`, `accent` text, tab `activeText` (text: 4.5:1 against background, surface and surface-raised);
   - `indicator` (tab underline, banner edge; UI: 3:1).
3. **Clamp.** A token that fails its minimum has its OKLCH lightness moved, in whichever direction needs the smaller change, by binary search until it passes. Hue is kept; chroma is lowered only to stay inside sRGB. Every token is checked against every surface it is painted on. Pure black or white is the last stop.
4. **The theme gate.** The repainted package then goes through the theme builder's own contrast gate (`contrastIssues`: every text role on every surface, every component pair, primary-button text at 7:1 as for the built-in themes). Any issue the repainting introduced is clamped the same way. If a mode can't be made to pass, that mode keeps the theme's own colours. So a channel can never be less readable than its theme.
5. **Per component, not a recolour.** The theme package's component colours that are painted with the theme's primary family (by reference, or by the same hex) are repainted with the derived value. Everything else in the package (surfaces, materials, glass, the street, radii, elevation, borders) stays the theme's own. The header, drawer and menu sections are skipped (CD-D7).
6. The result is stored on publish and served as tokens. Studio runs the same function for the live preview, so the preview and the page always agree.

The contrast preview in Studio shows each token on each surface with its ratio and a ✓, and says "Adjusted for readability" when a token was clamped. There is no warning to ignore: what is shown is what ships.

## 6. Theme and modes: the channel prevails

- **Hard load.** Middleware marks channel routes (`/{locale}/@{handle}`, `/{locale}/channels/{id}`, every tab) with a request header. The root layout reads the channel through the same cached loader the page uses (no extra read), and the first HTML already has the channel's `data-theme` and `data-site-theme` (the site's, for the way out). With one mode, an inline script placed after next-themes' own forces that mode before first paint and records the viewer's in `data-viewer-mode`. The accent and font styles render with the page. There is nothing to swap after paint.
- **Where the colours go.** The accent tokens are set on `html[data-channel-accent]`, an attribute present only while a channel page with colours is shown, not on the channel's content. The app's colours are mapped from the theme tokens on `html` (bridge and materials CSS), and a custom property that names another resolves where it is declared, so tokens set lower down would reach almost nothing. Fonts are scoped to the channel's content (`[data-channel-design]`), so the header keeps the theme's fonts.
- **Modes.** With `light` or `dark`, the page is forced to that mode on channel pages. The theme provider is not forced (that would persist across soft navigation): the channel scope watches the `html` class and puts the channel's mode back whenever next-themes applies the viewer's. The viewer's stored choice is not changed. The sun/moon control stays in the header and says "This channel is shown in light only" / «تُعرض هذه القناة بالوضع الفاتح فقط» (and the dark wording) instead of toggling. With `both`, the control works as everywhere.
- **Soft navigation** (a link from a site page to a channel, and back). The channel scope applies the theme, mode and accent in a layout effect, before the new page's first paint, so the old theme is never painted with the new content. The background, surface and text colours cross-fade in 160 ms (`color-scheme` switches at the same moment, so form controls and scrollbars follow). With `prefers-reduced-motion: reduce` the swap is instant. Leaving the channel restores the viewer's theme and mode the same way.
- **The lantern street and backdrops** follow the channel's theme (Fawanees' street only on a Fawanees channel).
- **Accessibility first (CD-D6).** `forced-colors: active` drops the accent and theme colours (the system colours win). `prefers-contrast: more` serves a second token set clamped to 7:1 for text, or as close as the theme's surfaces allow, and never below 4.5:1. Reduced motion stops the cross-fade.
- **Header (CD-D7).** It is the same component, with the same controls and logo, and it takes the channel theme's header tokens, as it would if that theme were the site's. The theme builder already requires a dark header in every theme and mode, so the header looks alike across channels.

## 7. Layout: the Home tab as blocks

The Home tab is a list of entries. An entry is either a typed block from the page-builder model ([AUN-CMS-PAGE-BUILDER](AUN-CMS-PAGE-BUILDER-cms-page-builder.md)), with the same shapes, field rules, limits and styles (align, width, tone, spacing), or one of the channel's existing sections.

| Entry | What it is |
|---|---|
| Hero | page-builder `hero` (title, eyebrow, subtitle, up to 2 buttons; gradient or plain) |
| About | page-builder `markdown` (the markdown subset), prefilled from the channel's About |
| Links | page-builder `cardgrid` or `cta`; links follow the page builder's URL rules |
| Featured video, featured playlist | page-builder `video` (`kind: video` or `playlist`) |
| Quote, FAQ, highlights, divider | page-builder `quote`, `faq`, `stats`, `divider` |
| Community, and every other section | **`{ kind: 'section', sectionId }`**: one existing channel section by id (Spotlight, Videos, Shorts, Live, Playlists, Single playlist, Featured channels, Community posts, Subscriptions, Liked, and the rest), rendered by the existing shelf components, so it looks and behaves exactly as it does today |

- A section is a layout entry kind, not a new page-builder type: the page-builder module that the CMS and www vendor byte for byte doesn't change.
- Blocks that need the CMS media library (image, gallery, image columns, an image hero) and CMS posts are not offered, because a channel has no CMS library.
- **Migration is lossless.** A channel with no `layout` renders its sections in their stored order, as today. The first time the owner opens Layout, Studio shows that order as section entries; nothing is rewritten until they publish. Each section keeps its id, type, settings, privacy opt-in and order. `GET /sections` and `/sections/populated` keep answering, so native apps and older clients are unaffected.
- Up to 24 entries per Home tab (the 12-section limit stays for sections).
- **A section the layout doesn't name** (one added in Sections after the layout was published) is shown after the layout's entries, in its stored order, so a new section is never invisible. In the layout editor a section moves but isn't removed: its content and removal stay in Sections.
- Links in channel blocks are https only (a site path would mean another site's page). A featured video or playlist takes a pasted link from this site; one that is no longer public is left out.
- The block picker, cards, reordering (drag and Alt+↑/↓), duplicate and remove with Undo, and the `aria-live` announcements are the page builder's. Blocks are drawn by the shared renderer and stylesheet (`renderPageBlocks`, `page-blocks.css`), so they take the channel's theme and accent tokens by themselves.

## 8. Fonts

| Value | Latin | Arabic |
|---|---|---|
| `theme` | the theme's own pair | |
| `kufi` | Inter | Noto Kufi Arabic |
| `naskh` | Source Serif 4 | Amiri |

All are already self-hosted woff2 under the apps' `/fonts/` (the files the themes use), so the list adds no font download to a site that doesn't use it. More pairs are added to the list only with a self-hosted Arabic face. They load with `font-display: swap`, only on a channel that uses them. Arabic sizes keep the theme's type scale; Amiri gets the theme's Arabic line height (≥ 1.7). The font applies to the channel's content area, never to the header (CD-D7).

## 9. Studio › Customisation › Design

A new area next to Profile and Layout. Only people with `channel.design` see it.

- **Left: the controls**, in four groups. Each group has a short title and one line of help.
  - **Theme**: cards for each installed theme with a two-mode thumbnail (header, tabs, a card, a button), its name in the page language, and "Current". Then **Modes**: a segmented control, "Light and dark" / "Light only" / "Dark only".
  - **Colour**: "Theme's own" or a swatch from the brand kit (primary, secondary), or **Custom** (a colour field with hex). Below it the contrast preview (§5): a row per token, with both modes when both are on.
  - **Layout**: the block list and picker (§7).
  - **Fonts**: three cards, each showing "Al Ummah Now" and «الأمة الآن» in that pair.
- **Right: the live preview.** The real channel page (header, banner, tabs, Home blocks) drawn by the web's own components in a sandboxed frame, with Desktop / Phone (390 px), English / العربية, and a Light / Dark switch showing each **enabled** mode.
- **Footer bar**: "Draft saved" status, **Undo**, **Discard draft**, **Publish**. Publish shows "Publishing…" and then "Published" with **Undo publish**; a failed job shows "Couldn't publish, we're retrying" with the job's state.
- **Without the entitlement**: the area shows the four groups as a static preview of what they do, and one call to action that follows the Upgrade page's mode: **Upgrade** (pay), **Request tier** (request), or a plain note "Channel design isn't available on your tier" (closed). There is no pill elsewhere ([AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md) "features a tier lacks are hidden" applies to entry points; this area is the feature's own page).

## 10. Public render

- **Web channel page**: theme, mode, accent and font from the published design (§6). The banner gets a 3 px edge in the derived `indicator`. Tabs, links, buttons, chips, the subscribe button, focus rings and highlights take the accent through the component tokens.
- **Embeds** of the channel's videos (`/embed/v/{id}`): the frame renders in the channel's theme, accent and font from the server HTML, and in the channel's mode when it has one only (with both, the embed's own default). The design is read anonymously, like the rest of the frame.
- **Share cards** (the channel's OG image): the card's page colour is the channel theme's page background, dark unless the channel is light only. Built-in themes only, since the card maker doesn't know an installed theme's colours. The colour is part of the stored card's key, so a new design makes a new card. Video cards are the video's thumbnail and don't change.
- **Without a published design, or without the entitlement**: the platform default, exactly as today.

## 11. Scholar sites

A channel's scholar site uses the channel's published design: the theme, modes, accent and fonts. The creator designs once. The site's own "Theme & brand" page shows "Uses your channel design" with a link to Studio › Design, and keeps the site's own logo, name and favicon. A site whose channel has no published design keeps its own pinned theme as before. The sites Worker reads the design from `GET /api/sites/by-host/:host`, which now carries it as `channelDesign` (AlUmmahNow #2371).

As built (AlUmmahNowUI, `apps/sites/src/lib/channel-design.ts`):

- **Theme:** the design's built-in theme prevails over the site's own. An installed theme the Worker can't render yet leaves the site in its own theme, and then the colours don't show (CD-D3).
- **Mode:** Light only or Dark only sets `data-mode` and `data-mode-lock` on `<html>`. The mode script then doesn't apply the viewer's stored choice (it is kept for other sites), and the header has no Light/Dark toggle. `color-scheme` and `theme-color` follow the single mode. With both modes, the viewer picks, as before.
- **Colours:** the design's variables apply on `<html>` per mode, normal and `prefers-contrast: more`, never under forced colours. The header's nav tokens are not in the set, so the header stays platform-standard. The sites CSP allows no inline styles, so the Worker answers them at `/_aun/channel-design.css?v=<tag>`, linked in `<head>` before first paint. The linked version is cached immutable and any other for 60 s.
- **Fonts:** Kufi or Naskh sets the page text's `--font` and `--font-ar`, with the faces the header already vendors. The header keeps its own.
- **Home:** the site keeps its own Home (Studio › Site › Pages). The channel's Home layout is the channel page's Home tab: its sections are channel shelves a site doesn't have, and a site page has its own block set.
- **Cache:** the HTML cache key adds the design tag (version, theme, mode, whether colours apply).

## 12. Public API

`GET /api/channels/:id/design` (public, `Cache-Control: public, max-age=60`) answers `{ design, themeCss, summary }`: the full published design, the stylesheet URL when the theme is an installed package (built-ins ship with every app), and the short form. Its `design` looks like:

```json
{ "version": 7, "themeRef": "nahas@1.0.0", "modes": "both", "font": "kufi",
  "accent": "#1f8a70",
  "tokens": { "light": { "primary": "#1a7a63", "onPrimary": "#ffffff", "link": "#155f4d", "...": "..." },
              "dark":  { "primary": "#3fbf9b", "onPrimary": "#09151e", "link": "#6fd6b8", "...": "..." } } }
```

`design: null` when the channel has none or its owner's tier lacks the entitlement. The channel object in `GET /api/channels/:id` carries a short `design` summary (`version`, `accent`, `modes`, `font`, `themeId`) so the apps need no second read.

## 13. Native apps

- **Apple** (iOS, iPadOS, macOS, tvOS where there is a channel view), **Android**, **Desktop** (Windows and Linux, which have a channel view): the channel screen applies the served tokens for the channel's modes (`primary`, `onPrimary`, `link`, `indicator`, `focusRing`) to its tabs, buttons, links and highlights, and the font pair (bundled in each app). The app's own header and navigation stay the platform's.
- Modes follow §6: a light-only channel shows its screen in light even when the app is dark; system accessibility settings (Increase Contrast, high-contrast text, Reduce Motion) win.
- The apps read only the served tokens; they never derive colours themselves.

## 14. Publishing and operations

1. **Publish** (`POST /api/channels/:id/design/publish` with the draft's `etag` and an idempotency key): checks the entitlement and the permission, checks the stored draft is still at that `etag` (409 if not), validates it, and creates an admin job with the validated draft as its params of kind `channel.design-publish` (the same jobs system as `card.publish`: `admin_jobs` and `ADMIN_JOBS_QUEUE`). The idempotency key is the job's dedupe key, so a repeated click returns the same job. It answers 202 with the job.
2. **The job** (idempotent on `jobId`): checks the snapshot again (a theme or a section may have gone meanwhile), derives and clamps the tokens (§5), writes `v/{n}.json` create-only, records `n` on the job, then writes `design` on the channel record (with an `onlyIf` etag, retrying on a race) and moves its `dateModified`, so cached channel views refresh. A replay finds its version already written and only finishes the channel write; an older version never replaces a newer one. The public design read is cached for 60 s, and the scholar site reads the same record (§11).
3. **Retries** use the jobs queue's backoff and attempts. After the last, the message goes to the jobs DLQ, the job is `failed`, and the videos admin **Errors** page shows "Channel design publish failed" with the channel and **Retry**, which calls the jobs system's retry and re-queues the same job. No separate queue or table is added.
4. **Admin** (videos admin › Channels › a channel › **Design**): shows the published design (theme, modes, colour, font, readability checks per mode), its versions, the last publish job and the last reset. **Reset to the site design** (`channels:manage`, as for suspending) removes the published design and keeps the draft and history. It needs a reason of 10 to 500 characters, is audited as `channel-design:reset` with the version it removed, and the owner gets an in-app notice (`channelDesignResetByTeam`) with the reason. The reset is kept on the channel record, and a publish job asked for before it is skipped when it runs, so a pending or replayed job never brings the design back. The owner may publish again. A failed publish job is retried from the Jobs card on the same page.

## 15. Copy

- English and Arabic for every string. Arabic uses «مرئي» / «مرئيات», never «فيديو»; numbers follow the house formatter.
- Names: "Design" / «التصميم», "Theme colour" / «لون السمة», "Channel theme" / «سمة القناة», "Modes" / «الأوضاع», "Light and dark" / «فاتح وداكن», "Light only" / «فاتح فقط», "Dark only" / «داكن فقط», "Fonts" / «الخطوط», "Publish" / «انشر», "Adjusted for readability" / «عُدّل ليسهل قراءته».

## 16. Tests

- **Unit**: derivation and clamping for every built-in theme × mode × a sweep of hues and lightness (every token passes its minimum); the draft validator; the migration of sections into blocks (round trip, nothing lost); the entitlement (Unlimited on, others off, owner's tier decides); the job (idempotent replay, race on the channel record).
- **E2E** (local stack): the Studio editor (theme, modes, colour, layout, fonts, preview, Undo, Publish); the public page after publish in en and ar, RTL, desktop and 390 px; a light-only channel visited from a dark site page and back (no frame painted in the wrong mode); the entitlement-off state in Studio and on the page; axe on the editor and the page.
- **Visual review**: each PR's shots in `review-shots/CHANNEL-DESIGN/<date>/head-<sha>/`, en and ar, dark Fawanees by default plus each theme for the design pages, desktop and 390 px, signed in, with long names and long handles.

## 17. Stories

| Story | What |
|---|---|
| CD-1 ([AUN-894](https://linear.app/hamzalabs/issue/AUN-894)) | Shared module: types, derivation and clamping, validation (shared-types) |
| CD-2 ([AUN-895](https://linear.app/hamzalabs/issue/AUN-895)) | Data and API: draft, publish job, history, public read (api-videos, processor) |
| CD-3 ([AUN-896](https://linear.app/hamzalabs/issue/AUN-896)) | Entitlement: tier column, admin switch, enforcement, Upgrade row |
| CD-4 ([AUN-897](https://linear.app/hamzalabs/issue/AUN-897)) | Studio Design area: theme, modes, colour, fonts, preview, Draft/Publish/Undo |
| CD-5 ([AUN-898](https://linear.app/hamzalabs/issue/AUN-898)) | Public render: the channel prevails (hard load and soft navigation), accent, fonts, embeds, share cards |
| CD-6 ([AUN-899](https://linear.app/hamzalabs/issue/AUN-899)) | Layout: section entries, migration, Studio layout editor, Home renderer |
| CD-7 ([AUN-900](https://linear.app/hamzalabs/issue/AUN-900)) | Videos admin: Design panel, reset (audited), Errors page entry with Retry |
| CD-8 ([AUN-901](https://linear.app/hamzalabs/issue/AUN-901)) | Scholar sites carry the design: the API (AlUmmahNow #2371) and the sites Worker (AlUmmahNowUI) |
| CD-9 ([AUN-902](https://linear.app/hamzalabs/issue/AUN-902)) | Apple channel screens |
| CD-10 ([AUN-903](https://linear.app/hamzalabs/issue/AUN-903)) | Android channel screens |
| CD-11 ([AUN-904](https://linear.app/hamzalabs/issue/AUN-904)) | Desktop channel screens |

## Decisions and constraints

- CD-D1 to CD-D13 above; logged in [decisions.md](decisions.md#channel-design-aun-channel-design).
- Pages are typed blocks, never HTML ([O34](decisions.md#o34-pages-are-built-from-typed-blocks-never-html)).
- Always async with admin-visible errors ([O26](decisions.md#o26-always-async-with-admin-visible-errors)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)).
- Cost-conscious design ([O1](decisions.md#o1-cost-conscious-design)): the published design rides on the channel record the page already reads.
- UI is bilingual en/ar with RTL.

## Conflicts between sources

- [AUN-SCHOLAR-SITES](AUN-SCHOLAR-SITES-scholar-sites.md) §5.3 says sites have "no banners, colour overrides, fonts". For a channel with a published design this epic replaces that rule: the site uses the channel's colour and fonts. Sites without one are unchanged.
- [AUN-THEMES](AUN-THEMES-themes.md) says light and dark "stay per viewer". On a channel whose design offers one mode, the channel's mode wins (CD-D5, owner 2026-12-05).

## Status evidence

- CD-1 tokens: AlUmmahNow #2343 (merged).
- CD-2 entitlement: AlUmmahNow #2345.
- CD-3 data and API: AlUmmahNow #2347.
- CD-4 Studio editor: AlUmmahNow #2350.
- CD-5 public render: AlUmmahNow #2354.
- CD-6 layout (Home renderer and Studio layout editor): AlUmmahNow #2370 (review shots review-shots/CHANNEL-DESIGN/2026-12-06/head-273cbbd3e, head-5d70512c2).
- CD-7 admin panel and reset: AlUmmahNow #2368 (review shots review-shots/CHANNEL-DESIGN/2026-12-06/head-f44e05e09).

## Sources

- Owner in chat, 2026-12-05 (the request and the two decisions quoted at the top).
