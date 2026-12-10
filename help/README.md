[← Home](../README.md) · [Epic AUN-ADMIN-HELP](../epics/AUN-ADMIN-HELP-admin-setting-help.md)

# Writing the admin help

Everything an admin reads in an admin's **Admin guide** comes from this folder: every article, every "!" and "?" tooltip, the glossary, the runbooks and the task guides. This folder is the only source (owner decision, 2026-12-09). Nobody can edit help text from inside an admin. To fix a page, open a pull request here. **Edit on GitHub** on every page in the admin opens the file.

A merged change shows in the admin within 15 minutes in every environment (QA, stage and production), with no release. Each admin checks [help-dist](#how-a-change-reaches-the-admin) every 5 minutes, and **Sync now** on its Help status page fetches it at once.

The wiki is public, so the help is public too. Never write keys, tokens, private hostnames or production figures. A runbook names the setting to change, never its value.

This README is not shown in the admin.

## Layout

```text
help/
  README.md                     this guide (not shown in the admin)
  _meta/areas.yml               the admin's menu groups, in menu order: id, en/ar title, icon, routes
  _meta/providers.yml           where references point: Cloudflare docs, Bunny docs, Resend…
  _meta/roles.yml               each admin's roles, for the "For:" line
  videos-admin/
    en/costs/overview.md        an article; the admin shows it at /help/costs/overview
    ar/costs/overview.md        the same page in Arabic, at the same path
    en/glossary/estimate.md     a glossary entry
    en/runbooks/cost-collector.md
    en/tasks/set-monthly-budget.md
    _pictures/<id>.<en|ar>.<desktop|phone>.<dark|light>.webp   made by the capture run, never by hand
scripts/help/                   the check, the build and their tests
.github/workflows/help.yml      check on every pull request; build and publish on main
```

Every page exists in English and Arabic at the same path. The admin's URL is the path without `.md`. Only pages in `help/<app>/` ever reach an admin.

## A page

```markdown
---
id: costs.overview              # stable help id: never changes once published
kind: page                      # page | task | runbook | glossary | guide | whats-new
area: operations                # an id from _meta/areas.yml
route: /costs                   # page and task: the admin page it explains
roles: [admin, super_admin]     # who can use what the page describes ("For: Admins, super admins")
feature: null                   # a feature switch id: the page is hidden while it is off
title: "Costs: Overview"
short: Overview                 # optional: the last breadcrumb and the outline
summary: "One or two sentences: search results, the panel and link previews show it."
tips:                           # the tooltips the admin shows for this page (at most 220 characters each)
  costs.overview.budget: { anchor: budget, kind: card, text: "Month to date against the monthly budget." }
references:
  - { id: cf-pricing, provider: cloudflare, title: "Workers pricing",
      url: "https://developers.cloudflare.com/workers/platform/pricing/",
      why: "What included usage means for the Budget card." }
screenshots:
  - { id: costs-overview, route: /costs, caption: "The Overview tab" }
see_also: [term.estimate, job.costs.collector, task.costs.set-budget]
---

The Overview tab of [Costs](overview.md) answers three questions…

## Budget {#budget}

The Budget card compares the month so far with the [monthly budget](../tasks/set-monthly-budget.md).
Spent so far counts Cloudflare as billed after the included usage[^cf-pricing].
```

The Arabic page has the same `id`, `title`, `summary`, the same `tips` (text only), the same `references` (title and why only) and the same `screenshots` (id and caption only). Everything else (kind, area, route, roles, feature, job, links between pages) comes from the English page, so the two can never disagree about structure:

```markdown
---
id: costs.overview
title: "التكاليف: نظرة عامة"
summary: "…"
tips:
  costs.overview.budget: { text: "ما أُنفق حتى الآن هذا الشهر مقابل الميزانية الشهرية." }
references:
  - { id: cf-pricing, title: "أسعار Workers", why: "…" }
screenshots:
  - { id: costs-overview, caption: "تبويب نظرة عامة" }
---
```

### Kinds and ids

| Kind | What it is | Id | Example path |
|---|---|---|---|
| `page` | One admin page or tab. One section per card, each card's "!" opens its section | `costs.overview` | `costs/overview.md` |
| `task` | How do I…: numbered steps | `task.costs.set-budget` | `tasks/set-monthly-budget.md` |
| `runbook` | One per scheduled job, pipeline and alert. The admin shows the job's live panel above it | `job.costs.collector` (`job:` names the admin's job) | `runbooks/cost-collector.md` |
| `glossary` | One term, badge, state or colour | `term.estimate` (`badges:` lists the badge ids that open it) | `glossary/estimate.md` |
| `guide` | Anything else: keyboard shortcuts, how the help works | `guide.shortcuts` | `shortcuts.md` |
| `whats-new` | One page per month | `whats-new.2026-12` | `whats-new/2026-12.md` |

- **Help ids never change.** A renamed page keeps its old id under `aliases:`. The check refuses a pull request that removes an id the admin uses on main (the admin publishes the list as `packages/admin-help/used-ids.json`).
- **Tips** are what the admin's tooltips say: the "!" on a card (`kind: card`), a badge, chart or progress bar (`badge`, `chart`, `progress`), a setting's "?" (`setting`, with an optional one-line `caution`). Each points at the section of the page that says more, and **More in the admin guide** opens that section beside the page. A glossary page's `summary` is the tooltip of every badge listed in its `badges`.
- **Pictures.** Every `page` and `task` lists at least one picture under `screenshots` (owner decision, 2026-12-09). `route` is the admin page to capture, `anchor` the section the picture belongs to, and `focus` the help id of a card to outline. The capture run makes 8 versions of each (English and Arabic, dark and light, desktop and phone) from the real admin on the local stack, with sample data only. It runs for every videos release and opens a pull request here with the new pictures. Never add or edit pictures by hand.

### Text

- **Headings** are `##` and `###` only, each with an anchor written out: `## Budget {#budget}` in English and `## الميزانية {#budget}` in Arabic, so a link works in both. The title is in the frontmatter, never `#`. The admin adds References, See also and What links here itself.
- **Links** are ordinary relative links to other help pages (`[Estimate](../glossary/estimate.md)`, with `#anchor` for a section), so they also work on GitHub. Links to a glossary page show as terms (a dotted underline and a tooltip). `admin:/costs` links to an admin page: one leading `/`, no spaces or backslashes (`admin://host` is refused). `https://` links open in a new tab and must name a real host, with no user name or password; no other kind of link is allowed.
- **References** to providers' documentation go in the frontmatter, and are cited in the text as `[^cf-pricing]`. The admin numbers them in list order and shows each with its provider's badge. Prefer the provider's official documentation. Every reference must be cited at least once; one that is never cited fails the check.
- **Badges** in the text: `[Estimate](badge:warning)`, written without backticks (in backticks it is code, and the check refuses it). Tones: `neutral`, `info`, `success`, `warning`, `danger`.
- **Callouts**: `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`.
- Also allowed: paragraphs, **bold**, *italic*, `code`, lists (one nested level), tables and fenced code. Not allowed: raw HTML, images, footnote definitions and horizontal rules.
- "Updated 8 Dec 2026 in wiki #418" comes from git when the help is built. Never type dates by hand.

### English and Arabic

- Every English page has an Arabic page with the same sections in the same order, the same tips, references and pictures.
- Arabic writes the digits ٠–٩ directly and never groups numbers: «١٤١٢», never «١٬٤١٢» or «1,412». Latin names keep their own spelling (R2, AES-256, `costs.collector`).
- Arabic separates values with «،», never «,» or «·».
- The Arabic word for video is «مرئي / مرئيات», never «فيديو».
- English is US English, plain and short. Follow the [copy tone guide](../guides/copy-tone.md).
- The help states what a law or a store rule says, with the official source as a reference. It is not legal advice, and every page in the admin says so.

## Every card and sign has help {#card-rule}

> Owner (2026-12-09): "all cards should have ! in a circle showing tooltip and linking to admin help, all tags, icons, colors, progress bars, charts should have tooltips".

The videos admin does this on every page ([#2456](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2456), [#2459](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2459), [#2460](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2460), [#2461](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2461), [#2462](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2462)):

- **A card** has a "!" in a circle in the same corner on every card (the end side, so it moves in Arabic). It opens on hover, keyboard focus or a tap. Escape closes it and leaves focus on the "!"; nothing traps focus. It shows one or two sentences and **More in the admin guide**. Its name is in English and Arabic, and it works in light and dark, every theme and right to left.
- **A tag, icon, colour, progress bar or chart mark** has the same shared tooltip, never the browser's `title`. A chart mark shows its value with its unit and the date in the reader's language, with ٠–٩ in Arabic; the arrow keys move between marks.
- **An icon button or a link** that needs a tooltip is its own trigger, because a tooltip cannot sit inside a control.

### Help ids {#card-rule-ids}

- One registry holds every id: `apps/admin-web/src/lib/help/ids.ts` in AlUmmahNow. An id is `<area>.<name>` in lower-case words, such as `costs.budget` or `status.uptime`, with a kind: `card`, `badge`, `icon`, `colour`, `bar` or `chart`.
- **More in the admin guide** resolves through the registry to the area's guide at the id's section: `/help/<area>#<name>`.
- The tooltip is the short version of that section: at most 220 characters, plain language, what it shows and what its colours mean.
- For now the text is in the admin's messages, `apps/admin-web/src/i18n/messages/help/<area>.{en,ar}.ts` (label, tooltip and section). It moves to this folder with the help build, and the ids become `tips:` keys in the frontmatter. That is why an id never changes once it is used.
- To settle when the text moves here: the check's tip kinds are `card`, `setting`, `badge`, `chart`, `progress` and `field`, so `icon`, `colour` and `bar` need a kind here (or `bar` becomes `progress`). The admin's ids have two parts, while the tips here are keyed by page id (`costs.overview.budget`), so each admin id needs its page.

### The check {#card-rule-check}

`apps/admin-web/test/card-help.test.ts` in AlUmmahNow scans all of admin-web's `src` on every pull request. It fails when:

- a card has no "!", or a tag, icon, colour, bar or chart has no tooltip;
- a tooltip is a `title=` attribute, or sits inside a link, button, summary or label;
- an id has no label, tooltip or section in English or Arabic, or no page uses it.

Something that is not a card or a sign on purpose says why, on the element: `data-help-exempt="<reason>"`, or `data-help-exempt-within="<reason>"` on a control for the tags inside it. A plain icon next to its own text is the usual case.

## Checks

`node scripts/help/check.mjs` runs on every pull request that touches `help/` (`.github/workflows/help.yml`). It fails when:

- a page has no Arabic or English twin, or the two differ in id, sections, tips, references or pictures;
- the frontmatter has an unknown field or a missing one, a tip is longer than 220 characters, or an area, role or provider is not in `_meta`;
- a link, a citation or an anchor does not resolve, `see_also` or `parent` names something that is not a page, or a reference is never cited;
- two things share one help id (a page, an alias, a tip or a badge), or a page lists the same picture twice;
- Arabic text breaks a rule above;
- an id the videos admin uses on main is gone. If the admin's list cannot be read (other than not existing yet), the check fails; `--offline` skips it on purpose.

Run it locally with `node scripts/help/check.mjs --offline` and the tests with `node --test scripts/help/*.test.mjs`. Neither needs an install.

Whether providers' pages still exist is not checked on pull requests. A daily check in the admin is planned with Help status.

## How a change reaches the admin

1. A pull request here passes the check and merges.
2. `help.yml` builds **help-dist**: per app and language one JSON bundle of every page (links resolved, references numbered, backlinks, last update), the pictures, and a `manifest.json` naming the wiki commit and each file's SHA-256. It publishes it to the public `help-dist` branch: `https://raw.githubusercontent.com/Al-Ummah-Now/AlUmmahNowWiki/help-dist/videos-admin/manifest.json`.
3. Every 5 minutes each admin's **Help sync** job reads the manifest without a token (an unchanged copy costs one small request). When the commit is new it downloads the bundles, checks them (hashes, schema, both languages, every id its code uses), stores them in that environment's storage and switches over in one step. If a check fails, the admin keeps the copy it has and Help status and Errors say why.
4. Each page in the admin shows which wiki change it comes from and which copy is showing.
