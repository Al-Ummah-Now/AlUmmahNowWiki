[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Admin setting help: a "?" on every setting and an admin help guide

| | |
|---|---|
| **ID** | `AUN-ADMIN-HELP` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (videos admin, shared component and content format), [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) (Auth admin), [AlUmmahNowCMS](../repos/AlUmmahNowCMS.md) (CMS admin) |
| **Status** | **approved** by the owner on 2026-12-03 (Lawh page `open-specs`: the spec, [AH-D1](decisions.md#ah-d1-laws-and-store-rules-in-the-help), [AH-D2](decisions.md#ah-d2-who-edits-the-help-text)); the **full admin guide design** approved on 2026-12-09 with [AH-D3 to AH-D8](decisions.md#ah-d3-no-overrides-the-wiki-is-the-only-source). AH-1 (the "?" on Platform settings) shipped in AlUmmahNow [#1900](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1900). The guide is being built: [the full guide](#the-full-admin-guide-design-approved-2026-12-09) |
| **Last updated** | 2026-12-12 (Discovery coverage, help publication checks and sync) |
| **Related** | [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [AUN-WORKFLOWS](AUN-WORKFLOWS-approval-workflows.md), [AUN-ADMIN-NATIVE](AUN-ADMIN-NATIVE-native-admin-app.md), [E10 surfaces](E10-fanous-design-system.md) |

> Owner (chat, 2026-11-24): "for every admin setting a ? mark with tooltip and a link to help guide on admin to explain the setting and its option, not default tooltip, nope a custom full one, and the link for more is within the tooltip, every single setting, what it is, what changes, what laws or cautions or whatever its about".
>
> Owner, same day: "the tooltip should still be brief and full info on the full guide, each admin has its full guide within it".
>
> Owner (2026-12-09): "all cards should have ! in a circle showing tooltip and linking to admin help, all tags, icons, colors, progress bars, charts should have tooltips". How the videos admin meets it: [Every card and sign has help](../help/README.md#card-rule).

## Goal

Every setting an admin can change, in every admin app, has:

1. a **"?" button** next to its label. It opens a custom popover (never the browser's `title` tooltip) that is **brief**: one or two short sentences on what the setting does, a one-line caution only when there is a real risk, and a **Learn more** link to the guide, inside the popover;
2. a section in **that admin app's own full help guide**, hosted inside the app: one page per settings area, one anchor per setting, searchable with the standard live autocomplete. The guide holds everything: what the setting is, what changes (who, how fast), every option and the default, the cautions, and the laws, store and provider rules it touches.

Each admin app has its own guide inside it: the videos admin's in admin-web, the Auth admin's in the Auth admin, the CMS admin's in the CMS. A popover always links to its own app's guide.

Both read **one content entry per setting**, in English and Arabic, so the popover and the guide can never say different things. A CI check fails when a setting has no entry.

"Every single setting" is literal: the [inventory](#inventory) lists each one.

## The full admin guide (design approved 2026-12-09)

The owner approved the full design on 2026-12-09: one guide inside the admin that explains every page, card, badge, colour and job, says what to do when something fails, and links to the providers' own documentation. The rest of this page (the "?" on settings, the coverage check) still holds, except where this section changes it.

**Owner decisions, 2026-12-09:**

- [AH-D3](decisions.md#ah-d3-no-overrides-the-wiki-is-the-only-source): **the wiki is the only source.** Help text lives in this wiki's [`help/`](../help/README.md) folder. No overrides of any kind; AH-16 is dropped. A fix is a wiki pull request, linked from **Edit on GitHub** on every page.
- [AH-D4](decisions.md#ah-d4-a-merged-change-shows-within-15-minutes-everywhere): **a merged change shows within 15 minutes, everywhere.** The admin's Help sync job (scheduled, queued, retried, with a DLQ, Sync now and step progress) reads the public `help-dist` branch without a token.
- [AH-D5](decisions.md#ah-d5-every-admin-sees-every-help-page-tagged-by-role): **every admin sees every page**, tagged with the roles that can use it.
- [AH-D6](decisions.md#ah-d6-no-guided-tours-in-the-admin): **no guided tours.**
- [AH-D7](decisions.md#ah-d7-no-was-this-helpful-feedback): **no "Was this helpful?"** row.
- [AH-D8](decisions.md#ah-d8-pictures-on-every-page-article-and-task-guide): **pictures on every page article and task guide**, 8 versions each, captured from the real admin on the local stack with sample data, stored in the wiki and refreshed on each release.

**What the admin gets:**

- **Articles in the admin's own look** (the active site theme, light and dark, RTL): breadcrumbs, "Updated … in wiki #N", "Synced … from &lt;commit&gt;", **Edit on GitHub**, an *On this page* outline, a **Live on this admin** panel, Page info (area, roles, help id, wiki file), numbered References with each provider's badge, See also and What links here.
- **Help beside the page**: the header's help button, a card's "!" and a tooltip's **More in the admin guide** open a panel beside the page at the matching section, with its own search, back and **Open the full article**. The panel's state is in the URL (`?help=costs.overview#budget`). On a phone it is a bottom sheet, and **Help for this page** is the first item in the Menu.
- **A glossary** entry for every badge, state and colour.
- **A runbook for every scheduled job, pipeline and alert**, headed by the job's live panel: state, the reason for the last failure, the last runs, the next run, **Run now** behind an in-app confirmation with live step progress, the logs, and who can run it.
- **Search and ⌘K** over the guide, the glossary, settings and admin pages, in both languages, with Arabic letter folding (أ إ آ ا, diacritics).
- **A help home** that follows the admin's menu groups, and **Help status**: the wiki sync and the reference link check, each with its schedule, a manual button and step progress.

**How the text is written and reaches the admin:** [help/README.md](../help/README.md). Pages are Markdown with frontmatter (help id, kind, area, roles, tips, references, pictures), checked on every wiki pull request by `scripts/help/check.mjs` and built into `help-dist` on every push to main.

### Every setting in the search

The videos admin's search (the header box, ⌘K, the bottom bar on a phone) finds every setting, not only pages and sections: each switch, number, choice and text field (AUN-960, owner request 2026-12-29: "in admin add search so one can search a setting and jump to it").

- **What matches:** the setting's name, its page and section, its help text and related words, in English and Arabic, whichever language the admin uses. The order is name, place, description.
- **What a result does:** it opens the page and tab, opens the closed part or dialog that holds the setting, scrolls to it, puts the keyboard on its control and highlights it. The address is a link that can be copied.
- **Who sees what:** only the settings the admin's role can open. A setting's value is never in the results.
- **One list:** the settings registry of the related-settings links, extended with the controls of each section. A test fails when a setting has no search entry, when an entry is not on its page, when a text is missing in one language, or when access differs from the page's.

How to add a setting: [`docs/admin/SETTINGS_SEARCH.md`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/admin/SETTINGS_SEARCH.md).

### Discovery coverage and publication

Wiki [#399](https://github.com/Al-Ummah-Now/AlUmmahNowWiki/pull/399) added the 25 bilingual Discovery and Platform settings IDs required by the videos admin. When adding an admin help ID, merge the bilingual wiki entry and let the Admin help workflow publish it before merging the app change. The app release checks compare its generated inventory with the published manifest. The wiki check reads the admin inventory on main to protect IDs already in use.

The scheduled sync uses a conditional request to the public `help-dist` manifest. The manifest gives the wiki commit and the fingerprints for both languages and the pictures. If GitHub serves files from different builds during publication, the queued sync starts again from the manifest. The [Help sync runbook](../help/videos-admin/en/runbooks/help-sync.md) describes the job, the Errors item and its retry action.

**Build order** (one small pull request each):

| # | Story | Repo |
|---|---|---|
| AH-20 | The `help/` format, its check and build, help-dist, and the Platform settings entries moved from `packages/admin-help` | Wiki |
| AH-21 | Seed content: Costs (every tab and card), Operations › Jobs, Errors, Platform settings › Retention; runbooks for the cost collector and the retention purges; the glossary terms they use | Wiki |
| AH-22 | Help sync job and storage: the scheduled, queued job with retry and DLQ, Sync now with step progress, the synced copy in R2, the loader | AlUmmahNow |
| AH-23 | Articles and the help panel (drawer and phone sheet), the header button, the help home | AlUmmahNow |
| AH-24 | Search and ⌘K over the guide, with one Arabic letter-folding function | AlUmmahNow |
| AH-25 | Runbooks: the shared job panel with Run now and live progress | AlUmmahNow |
| AH-26 | Help status: wiki sync and the reference links check job | AlUmmahNow |
| AH-27 | Pictures: the capture run on the local stack, 8 versions, a wiki PR on each release | AlUmmahNow, Wiki |

## What exists today

- **No setting help.** Settings carry a one-line hint under some inputs (for example `platformSettings.downloadRateLimitPerDayHint`). There is no "?" and no admin help guide. The only popover-like help is the failed-rung tooltip on a video's Processing card ([`components/content/processing.tsx`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/52b235a78/apps/admin-web/src/components/content/processing.tsx)), which opens on hover and focus only.
- **The user help guide** is on the videos site at `/help` (`apps/web`, [#1154](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1154), [#1157](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1157)). It is for viewers and creators, not admins.
- **Shared pieces we reuse, never rebuild:**
  - `packages/fanous-tokens/surfaces/aun-surfaces.css`: the frosted-glass card, panel and menu, flat Material buttons, `.aun-actions` footer row;
  - `packages/fanous-tokens/nav/menu-fit.js`: `fitToViewport`, which keeps a popup on screen (shifts sideways, narrows, flips up, caps height to the visual viewport). Auth and the CMS carry the same function in their own scripts;
  - `apps/admin-web/src/components/search/Autocomplete.tsx`: the one admin autocomplete, which takes its own `source`;
  - `fillTemplate` in `packages/shared-types/src/locale-format.ts`: `{#123}` numbers come out in ٠–٩ in Arabic.
- **No shared UI package across repos.** Shared CSS and small scripts live in the monorepo's `packages/fanous-tokens` and are vendored byte for byte into AlUmmahNowUI, Auth and the CMS. This epic follows the same model.

## Inventory

The full list, with each setting's file, key, options and default, is in [AUN-ADMIN-HELP-inventory.md](AUN-ADMIN-HELP-inventory.md). It is regenerated from the code with each area PR. Summary:

| App | Settings | Page settings | Form fields | Action choices |
|---|---|---|---|---|
| Videos admin (apps/admin-web) | 677 | 311 | 279 | 87 |
| Auth admin (apps/admin) | 407 | 3 | 395 | 9 |
| CMS admin (src/admin) | 168 | 15 | 145 | 8 |
| **All** | **1252** | **329** | **819** | **104** |

The biggest areas are the Auth theme builder (364 fields: every color role in light and dark, every component and page-section slot), the videos admin's moderation (122, of which 92 are the 23 AI moderation categories' on, mode, threshold and action) and site theme (116), and the CMS page blocks (77).

Found while collecting, and filed as issues:

- the videos admin's **Features page** (`/features`, [O39](decisions.md#o39-one-features-page-server-enforced)) shipped on 2026-11-24 (AlUmmahNow `6b379820a`), the day this list was read, so it is no longer a gap; the registry has grown from 39 to 42 switches since, and AH-2 refreshes that area;
- the videos admin's pages were regrouped by subject on 2026-12-01 ([AlUmmahNow #2217](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2217): Media pipeline, Analytics, Operations, with every old link redirecting in one hop). Page paths in the inventory are from before that; each area PR re-reads its own paths;
- the backfill "One channel" field takes a raw channel id instead of a search picker;
- Auth admin: the create-user dialog says an email is sent but the action passes `sendInvite: false`; three client scopes can only be set by migrations; the edit-user role select replaces only the first role.

What counts as a setting:

- persistent configuration an admin edits (switches, choices, numbers, text, colors, lists, schedules) on a settings page or inside a form that defines behavior (a tier, a workflow rule, a category, a media provider, a theme, an Auth client, a role);
- every row of a list rendered from data (each feature switch, each workflow rule) is its own setting;
- the choices inside an admin action dialog that change the outcome (a moderation action, a strike, a ban length, the email language).

List filters, sort controls, search boxes and pagination are not settings.

## Content model

One JSON file per settings area, per app, in the repo that owns the setting:

| App | Content folder |
|---|---|
| Videos admin | `AlUmmahNow/packages/admin-help/content/videos-admin/<area>.json` |
| Auth admin | `AlUmmahNowAuth/apps/admin/help/<area>.json` |
| CMS admin | `AlUmmahNowCMS/src/admin/help/<area>.json` |

The format is the same everywhere and is defined by `packages/admin-help/schema.json` (vendored into Auth and the CMS with the component):

```jsonc
{
  "area": "platform-settings",             // the help page slug: /help/platform-settings
  "title":   { "en": "Platform settings", "ar": "إعدادات المنصة" },
  "intro":   { "en": "…", "ar": "…" },
  "settings": [{
    "id": "platform.downloads.perDay",     // stable, used by the "?" button and the coverage check
    "anchor": "downloads-per-day",         // /help/platform-settings#downloads-per-day
    "label":   { "en": "Downloads per day", "ar": "…" },
    "summary": { "en": "One or two short sentences.", "ar": "…" },  // the popover's text
    "tipCaution": { "en": "One line.", "ar": "…" },          // optional: in the popover only when there is a real risk
    "what":    { "en": "What it is.", "ar": "…" },
    "changes": { "en": "What happens, to whom, how fast.", "ar": "…" },
    "options": [{ "value": "seen", "label": {…}, "text": {…}, "default": true }],
    "default": { "en": "{#100} a day", "ar": "…" },          // free inputs; options mark their own
    "range":   { "en": "{#1}–{#10000}", "ar": "…" },
    "cautions": [{ "en": "…", "ar": "…" }],
    "rules":    [{ "en": "…", "ar": "…", "source": "https://…" }],  // laws, store and provider rules
    "approval": false,                     // true when an AUN-WORKFLOWS rule can hold the change
    "sources": ["apps/admin-web/src/app/(protected)/platform-settings/DownloadRateLimitSetting.tsx"]
  }]
}
```

Rules for the text:

- **Plain, factual, short.** The popover shows only `summary` (at most two short sentences, about 200 characters), `tipCaution` when there is one (one line, about 120 characters), and Learn more; the check enforces the lengths. The guide shows every field, including `summary`, so the popover never says anything the guide does not.
- **Numbers as `{#n}`** so Arabic shows ٠–٩ through the shared formatter. A literal value the admin types (a version such as `1.4.0`, a key, a JSON value) goes in backticks and is shown as code, left to right, exactly as typed. Arabic uses «مرئي/مرئيات» and «،».
- **Costs in unit terms only**: "each caption track is one Workers AI call, about $0.01 per hour of audio", never a budget or cap.
- **Laws and policies** are stated as facts with a `source` link to the official text, never as legal advice. The guide footer says "This guide describes how the setting works. It is not legal advice." in both languages.
- **No secret values** (keys, tokens) and no internal hostnames beyond what the admin already sees.

**One source, two views.** The popover and the guide render the same entry, so they cannot drift. Native admin apps ([AUN-ADMIN-NATIVE](AUN-ADMIN-NATIVE-native-admin-app.md)) read the same files: they vendor `packages/admin-help/content` at build time, the way they vendor the Fanous tokens, so the help works offline and ships with the app version it describes. Overrides (below) apply on the web admins; a native app shows the repo text it bundled.

**Admin overrides ([AH-D2](decisions.md#ah-d2-who-edits-the-help-text), decided 2026-12-03; dropped on 2026-12-09 by [AH-D3](decisions.md#ah-d3-no-overrides-the-wiki-is-the-only-source): the wiki is the only source and nothing below is built).** The default text ships in code, as above. An admin may override any entry's text (summary, tip caution, what, changes, option texts, cautions, rules) in English and Arabic from the admin, and the override is stored outside the repo the way the translation store keeps its overrides ([Glossary](../guides/glossary.md)): one object per app and area in the environment's `global_settings` bucket (`admin-help/<app>/<area>.json`) with an `overrides` list of the entry ids and fields an admin changed. Only overridden fields beat the repo text; every other field still comes from the repo, so a release that improves the default reaches every entry an admin has not touched. Saving a value equal to the default removes it from `overrides` and returns the field to the repo. Ids, anchors, option values and `sources` can never be overridden: the admin edits text, not structure. Every save is an admin audit entry (who, when, area, entry, language) and uses the same conditional write as the translation store, so two admins saving at once never overwrite each other silently. The same loader serves the popover, the guide and the `GET` the native apps read, so the three cannot drift.

## The "?" component

Built once per framework, from one framework-free core:

| Piece | Where | Used by |
|---|---|---|
| `aun-help.css`: the button and the popover on `.aun-glass-panel` | `packages/fanous-tokens/help/` (vendored) | all three admins |
| `aun-help.js`: open, close, hover preview, Esc, focus, `fitToViewport` | `packages/fanous-tokens/help/` (vendored) | CMS admin (vanilla client) |
| `<HelpTip id=…/>` React component | `apps/admin-web/src/components/help/` and `AlUmmahNowAuth/apps/admin/app/components/help/` | videos admin, Auth admin |

Behavior:

- **A button** (`role="button"`, focusable, Enter and Space), 22 px visible and 44 px hit area on touch, labeled "Help: <setting>" / «مساعدة: <الإعداد>». It is not a `<button>` element because settings forms disable their fieldset for admins who may only read, which disables every `<button>` inside it, and those admins still need the help. It sits next to the label, **outside** the `<label>` element, so it never takes the label from the input or toggles it.
- **Opens on click, tap, Enter or Space.** On a desktop with a fine pointer, hovering for 400 ms opens a preview; moving away closes the preview unless it was opened by click.
- **The popover** is a non-modal `role="dialog"` named by the setting's label. Opening by click or keyboard moves focus to it, so screen readers read the title and summary; Tab moves through its content and the Learn more link; **Esc** closes it and returns focus to the "?"; clicking outside closes it. `aria-expanded` and `aria-controls` on the button.
- **Brief**: the setting's label as the title, the summary, the optional one-line caution with a warning icon, then Learn more. No option lists, no legal detail.
- **Frosted glass**: `.aun-glass-panel` with the golden edge and glow, in light and dark, from the theme tokens. About 20 rem wide; it still scrolls inside if a large text size makes it taller than the screen.
- **Never off-screen**: `fitToViewport` places it after it opens and re-fits on resize, on the on-screen keyboard and when content changes. On a phone it is the full width minus the 8 px gutters.
- **RTL**: logical properties only; it opens toward the inline end of the label and mirrors in Arabic.
- **Learn more** is the last line inside the popover: "Learn more in the admin guide" → `/help/<area>#<anchor>` in the same app, same tab.

## The admin help guide

- **Each admin hosts its own guide**, rendered from its own content files:
  - videos admin: `/help` (index) and `/help/<area>` in `apps/admin-web`, in the admin nav and the command palette;
  - Auth admin: `/help` and `/help/<area>` in `apps/admin`;
  - CMS admin: a Help screen with the same layout.
- **Index**: every area as a frosted-glass card with its intro and setting count; at the top a live autocomplete (the shared `Autocomplete` with a local `source`) over every setting's label, summary and area, in the current language. Choosing a result opens `/help/<area>#<anchor>`.
- **Area page**: one frosted-glass card per setting at its anchor, with the full entry: what it is, what changes, each option (the default marked), the range and default for free inputs, cautions, and the laws and policies with their source links; a "Go to the setting" button in the card footer at the end edge (owner rule: info-page cards in frosted glass with a golden glow, buttons in the footer, aligned to the end).
- **Every admin role** can read the guide; nothing in it is secret.

## Coverage check (CI)

`pnpm check:admin-help` (videos admin; same script vendored into Auth and the CMS), run by the existing lint job:

1. **Schema**: every content file is valid, every entry has `en` and `ar` for every text field, ids and anchors are unique, Arabic text has no 0–9 outside `{#…}`, code spans, Latin names and URLs.
2. **Every control is covered**: in the covered folders, every JSX form control (`input` other than `hidden`, `select`, `textarea`, `NumberField`, `Select`, switches) carries `data-help="<id>"` naming an existing entry, or `data-help-exempt="<reason>"` (a search box, a filter, a file picker). A control with neither fails the build with its file and line.
3. **Every entry is used**: each id is rendered by a `<HelpTip id=…>` somewhere, so stale entries fail too.
4. **The covered folders** start with Platform settings and grow with each area PR; the last PR covers all of `apps/admin-web/src`, and the list is removed.
5. **Overrides change text only**: an override whose entry id or field is not in the repo content is reported on the overrides page and ignored, so a removed setting never leaves a live override behind.

## Stories

One PR per area per repo. Each area PR adds the content, the "?" on every setting in that area, its guide page and its folder to the coverage check, with viewport frames.

| # | Story | Repo |
|---|---|---|
| AH-0 | This spec and the inventory | Wiki |
| AH-1 | Content format, loader and coverage check; `HelpTip`, `aun-help.css`; help guide index and area page; **Platform settings** area (design review) | AlUmmahNow |
| AH-2 | Features page (every switch) | AlUmmahNow |
| AH-3 | Tiers and tier requests | AlUmmahNow |
| AH-4 | Moderation, abuse, review alerts, comments, community | AlUmmahNow |
| AH-5 | Approval workflows and approvals | AlUmmahNow |
| AH-6 | Costs and operations | AlUmmahNow |
| AH-7 | Media providers, delivery, video formats, processing, live | AlUmmahNow |
| AH-8 | Captions and translations | AlUmmahNow |
| AH-9 | Email settings, newsletter, contact | AlUmmahNow |
| AH-10 | Site theme, sites, social, mobile apps, app config | AlUmmahNow |
| AH-11 | Users, creators, channels, videos, playlists, categories (entity settings and action options) | AlUmmahNow |
| AH-12 | Everything left; coverage over all of admin-web | AlUmmahNow |
| ~~AH-16~~ | **Dropped 2026-12-09 ([AH-D3](decisions.md#ah-d3-no-overrides-the-wiki-is-the-only-source)).** Help text overrides: in each admin, an "Admin help text" screen under Settings that lists every entry of an area, shows the repo text beside the override, edits English and Arabic per field, offers "Reset to default", and writes the override object with an audit entry; the loader applies overrides to the popover, the guide and the native `GET` | AlUmmahNow, AlUmmahNowAuth, AlUmmahNowCMS |
| AH-13 | Auth admin: vendored component, guide, all areas | AlUmmahNowAuth |
| AH-14 | CMS admin: vendored component, guide, all areas | AlUmmahNowCMS |
| AH-15 | Native admin apps show the same "?" from the bundled JSON when their settings screens ship | Apple, Android, Desktop |

## Platforms

- **Videos admin (web)**: everything above.
- **Auth admin, CMS admin**: the vendored CSS and script, their own content and guide.
- **Native admin apps** ([AUN-ADMIN-NATIVE](AUN-ADMIN-NATIVE-native-admin-app.md)): no settings screens yet; when they ship, each setting row gets the same "?" as a sheet (iOS), bottom sheet (Android) or flyout (Windows), reading the bundled JSON. Nothing to build now.
- **Videos site, apps for viewers**: none; this is admin only.

## Feature switch and tiers

None. This is admin-only help text with no user-facing behavior, so it ships on, without a switch (the switch rule is for user-facing features). It is not tier-dependent; where a setting is per tier, its entry says so.

## Tests

- Unit: the content loader, the coverage check (a fixture with an uncovered control fails), the Arabic digit rule, and the override loader (only overridden fields win; a value equal to the default is dropped; an override for an unknown id or field is ignored and listed).
- Component: `HelpTip` opens on click, Enter and Space; Esc closes and returns focus; hover preview on a fine pointer only; `aria-expanded`; axe clean in en and ar, light and dark.
- E2E on the local stack: open a "?" on a phone viewport and check the popover's box is inside the viewport; follow Learn more to the anchor; search the guide.

## Costs

Static text bundled with each admin: no database reads, no AI calls, no new services. Per area page about 10–40 KB of JSON per language, served from the CDN cache. No per-video or per-view cost.

## Legal and safety

- Help text states what laws and store rules say, with a link to the official source; it never tells an admin what is legal for them. A fixed footer says it is not legal advice ([AH-D1](decisions.md#ah-d1-laws-and-store-rules-in-the-help), decided 2026-12-03).
- Each `rules` entry is checked by the cross-provider reviewer against its source; the entry records the source URL.
- No personal data, no secrets in content.

## Owner decisions

1. **AH-D1: Legal and policy notes in the help. Decided 2026-12-03 (Lawh `open-specs`): (a).** The guide states the rule as a fact, links the official text, and every page shows a "not legal advice" footer in English and Arabic. The reviewer on each PR checks every note against its source; counsel can review the whole set later without changing the design. [Decision log](decisions.md#ah-d1-laws-and-store-rules-in-the-help).
2. **AH-D2 (superseded on 2026-12-09 by AH-D3: no overrides): Who edits the help text. Decided 2026-12-03 (Lawh `open-specs`), with the owner's note "in a db?": the default text lives in code, and admins may override any entry from the admin.** The defaults ship in code through reviewed PRs, English and Arabic together, and the build check that every setting has help stays. On top of that, an admin may change any entry's text from the admin (AH-16); the override is stored outside the repo with the translation store's override pattern: only overridden fields beat the repo text, a value set back to the default returns to the repo, and every save is audited. [Decision log](decisions.md#ah-d2-who-edits-the-help-text).

3. **AH-D3 to AH-D8, decided 2026-12-09** on the full admin guide design: no overrides (the wiki is the only source), a merged change within 15 minutes everywhere, every page for every admin tagged by role, no tours, no "Was this helpful?", pictures on every page article and task guide. See [the full guide](#the-full-admin-guide-design-approved-2026-12-09).

Routine choices decided by the orchestrator: every admin role reads the guide; hover preview on desktop; no feature switch; the content format above.
