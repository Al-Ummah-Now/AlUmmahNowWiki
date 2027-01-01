[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Videos admin: platform content management

| | |
|---|---|
| **ID** | `CHAT-ADMIN-CONTENT` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **shipped** |
| **Last updated** | 2026-12-31 |
| **Origin** | Chat only: no repo doc defines this epic |

> API (#576) and UI (#627) merged 2026-11-10. ADM-1 completeness (2026-11-14): purge completeness merged (#1370 and, for revoked invites, #1413; needs release); audit log page and names instead of ids (#1403), channel transfer with the shared autocomplete (#1405) and the remote config editor (#1410) are held for owner screenshots.

## Goal

Channels, videos, users and jobs managed inside the videos admin, with no links to the auth admin (owner reversed the first brief).

## Decisions and constraints

- [O14](decisions.md#o14-auth-is-a-separable-sso-provider): Auth is a separable SSO provider (decided)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- ADM-1: [AlUmmahNow#1370](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1370), [AlUmmahNow#1413](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1413), [AlUmmahNow#1403](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1403), [AlUmmahNow#1405](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1405), [AlUmmahNow#1410](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1410)
- Account emails: [AlUmmahNow#1864](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1864), [AlUmmahNow#1866](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1866), [AlUmmahNow#1868](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1868), [AlUmmahNow#1870](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1870), [AlUmmahNow#1871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1871)
- PRs [AlUmmahNow#576](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/576), [AlUmmahNow#627](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/627), [AlUmmahNow#636](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/636), [AlUmmahNow#645](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/645), [AlUmmahNow#649](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/649)

## Admin completeness (ADM-1, 2026-11-14)

- **Purge completeness** (#699, #700, #702, #814): a purge erases every copy of a video (its Bunny Storage thumbnails folder, caption jobs and their files, its place in its channel's sections and playlists, subtitles) and a post's images, and notifications of deleted content are hidden. [AlUmmahNow#1370](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1370), merged.
- **Revoked invite data** (#716): when a revoked, never-accepted invite reaches its purge and auth has removed the account, the hourly cleanup first gives any channel the invite moved from someone else back to its previous owner, then erases the provisioned profile, the channels made for the invite (freeing their @handles) and its creator tier, and only then drops the invite. A failure flags the admin on the Errors page with an Erase now retry. [AlUmmahNow#1413](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1413), merged.
- **Audit log page** (#711, #745): `/audit` in the videos admin lists every admin action, filtered by admin and item (autocomplete), area, action and dates, and every history card shows names instead of ids. [AlUmmahNow#1403](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1403).
- **Channel transfer** (#710, #713): the new owner is picked with the shared autocomplete (search by name, @handle or email; team members first; banned accounts can't be picked). [AlUmmahNow#1405](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1405). Since 2026-11-24 it shows the user id and is confirmed with the @handle or that id ([AlUmmahNow#1868](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1868)).
- **Remote config editor** (#413, #415): see [E09](E09-native-platform-foundations.md) 9.5. [AlUmmahNow#1410](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1410).

## Account emails (2026-11-24)

- **Source.** A person's email is their sign-in account's, read from Auth by user id (`AUTH_DB`, read only, by primary key or the email index). The profile holds a copy, set from the signed-in token; an `email` a client sends is ignored. Channels carry no copy. [AlUmmahNow#1864](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1864), [#1866](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1866), [#1870](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1870).
- **Mail.** Account mail (warnings, rejections, tiers, workflow notices) goes to the account's address. No account means no mail. While accounts cannot be read, the queued email retries and the in-app notice still goes out.
- **Admin.** The user page says when there is no account, when the email could not be read, and when the profile shows another email. CSAM report facts carry the email's source, and name an account that was deleted but is not purged yet. An invite is decided by the account; a profile that shows the email is a warning.
- **Channel move.** The picker shows the user id beside the account email. The dialog is confirmed with the channel's @handle or the new owner's user id. [AlUmmahNow#1868](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1868).
- **Profile emails page** (super admins, **People › Profile emails**): a queued check compares profiles and their channels with the accounts and changes nothing. A repair, offered for 24 hours after a check, writes the account email on profiles that differ and removes it from channels that do. Emails are only in the job's private report. Records are deleted daily after 30 days, and with the account. A user's data export leaves them out: they are short-lived internal records of a stored email and the account's. The export holds the current profile, and the account's email is exported from the account settings. CSAM cases are compared separately, and each read is logged. [AlUmmahNow#1871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1871).

## Long pages as tabs (2026-11-30)

Owner, 2026-11-30: "pages like delivery should be split to tabs if not more pages". [AlUmmahNow#2183](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2183), merged 2026-11-30 (not yet released). Regrouped the next day: see the next section.

- **Split.** Four long, multi-section pages became areas with one tab bar and a route per tab: **Delivery** (Overview, Live now, Transcodes, Troubleshooting, HDR check), **Operations** (Overview, then one tab per resource kind), **Costs** (Overview, Cloudflare, Trend and drivers, Fixed costs, Databases, Alerts and connections; Databases later moved to Operations › D1, and Alerts and connections became two tabs on 2026-12-09, see below) and **Newsletter** (Issues, Subscribers). Each tab loads only its own data. A failed read shows its error in that tab and the other tabs still open.
- **One component.** `components/PageTabs.tsx` builds on PriorityTabs (#1669): one row, the tabs that don't fit go under More, never wraps, and the phone page never scrolls sideways. It is a nav of links with `aria-current="page"`, works by keyboard and mirrors in Arabic. The tab list lives in `nav-model.ts` `SUB_PAGES`, which also feeds the breadcrumb (it names the tab) and ⌘K (it jumps to a tab as "Area › Tab"). The sidebar keeps one entry per area. Tabs a role cannot use are hidden, by the same rules as the sidebar: moderators see Delivery's Live now and HDR check, not the manager tabs.
- **Old links keep working.** `/delivery?video=` goes to Troubleshooting and `?status=` to Transcodes. `/operations?tab=<kind>` goes to `/operations/<kind>`, keeping env and range. `/newsletter?tab=subscribers` goes to Subscribers. Old Costs anchors (`/costs#connections`, `#thresholds`, `#databases`, `#trend` and the rest) go to the tab that now holds them.
- **Left as one page.** Web vitals is one report from one query. The error, video and channel detail pages show one record, and triage needs its sections together. Settings is a single list. Live streaming is one control panel whose sections share one settings state with Undo. Platform and caption settings are forms.

## Admin regrouped by subject (2026-12-01)

Owner, 2026-12-01: "why processing is not made into 2 tab or even better why its video list not with delivery, or the delivery live metrics are not in processing, i think you have serious issues with pages and analytics". [AlUmmahNow#2217](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2217), merged 2026-12-01 (not yet released). Linear [AUN-846](https://linear.app/hamzalabs/issue/AUN-846).

- **One sidebar entry per subject.** The sidebar groups are Overview (Dashboard, Analytics), Media (Media pipeline, Live streaming) and Operations (Operations, Costs, Errors, Status, Audit).
  - A role sees an area when it may open any of its tabs. The entry opens the first such tab: a moderator's Operations opens Jobs, and their Media pipeline opens its Overview.
  - No two entries or tabs are called "Videos". The catalogue stays Content › Videos.
- **Media pipeline** (`/media`) has these tabs:
  - Overview: the live transcodes, plus what the background check flagged, each item linking into Processing.
  - Processing «المعالجة»: one list. Each video shows its upload state next to its R2 transcode (state, reason, a link to its logs). One select filters by upload state or by R2 transcode. It replaces the old Processing page and Delivery › Transcodes, which listed the same videos twice. admin-api `/api/media/jobs` takes `ids=` (at most 100) to read the transcodes of the listed videos.
  - Troubleshooting, Delivery (speed and cost), Providers, Thumbnails, HDR check, Formats, Stale uploads and R2 backfill.
- **Analytics** (`/analytics`) has these tabs: Site visits, Web vitals, and Playback quality (moved here from Delivery: live playback plus the daily table).
- **Operations** gains three tabs: Bot protection, Jobs and Indices.
  - Operations › D1 also holds database capacity and its warning levels, which moved here from Costs › Databases.
  - The capacity row stays on the Operations overview and on the admin Status page ([AUN-D1-SCALING](AUN-D1-SCALING-d1-capacity-and-scaling.md)).
- **Each tab is its own route.** It reads only its own data and shows its own error. Every tab page checks its own tab with the same rule the sidebar, the tab bar and ⌘K use.
- **Old links.** `middleware.ts` answers every old URL with a 307 to its new tab, in one hop, keeping the query string (`src/lib/legacy-routes.ts`). The old URLs are:
  - `/processing`, `/delivery`, `/delivery/*` and `/media-providers`;
  - `/backfill`, `/stale-uploads` and `/video-formats`;
  - `/site-visits` and `/web-vitals`;
  - `/abuse`, `/jobs`, `/indices` and `/costs/databases`.

  Special cases:
  - `/delivery?video=` opens Troubleshooting.
  - `/delivery?status=` opens Processing's transcode filter.
  - `/costs#databases` opens Operations › D1.

  Needs-action items, cost and capacity e-mails, and Errors page links now point at the new URLs.
- **Retry all failed** (owner, 2026-12-01: "provide retry all button at top of jobs failed tab"). Operations › Jobs › Failed has a **Job kind** filter and a «أعد محاولة كل المهام الفاشلة» button. An item's jobs panel links to "All jobs of this item", which filters the list by that item.
  - The confirm dialog shows how many failed jobs match the filters, across every page.
  - Confirming queues one `jobs.retry-failed` admin job, whose id comes from the dialog's request id, so a double click starts one run. That job retries each failed job through the per-job Retry, 50 per step and at most 1,000 per run.
  - It retries only the kinds this admin's own Retry may rerun. Child-safety jobs are retried only for super admins.
  - The page shows progress (queued again, done, failed again) and refreshes the list.
  - It is separate from the Errors page "Retry all".

## Costs: Alerts and Connections (2026-12-09)

Owner, 2026-12-09: "Why are alerts and connections one tab?" The 2026-11-30 split put four unrelated sections in one Costs tab: My alerts, Thresholds, Vendor and Cloudflare rates, and Connections. [AlUmmahNow#2450](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2450) (open, held for the owner).

- **Two tabs.** The Costs tabs are now Overview, Cloudflare, Trend and drivers, Fixed costs, Alerts and Connections.
  - **Alerts** (`/costs/alerts`, «التنبيهات»): every admin's own alert emails (My alerts). Super admins also see the budget and thresholds.
  - **Connections** (`/costs/connections`, «الاتصالات»): vendor setup. It shows the collector's keys first, then the vendor and Cloudflare rates that every estimate uses.
- **Who sees what.** The permissions are unchanged: Thresholds, Rates and Connections need ops:manage (super admins), and only super admins can edit rates.
  - Connections holds only super-admin sections, so the tab is hidden from every other admin.
  - If another admin opens a link to Connections, they land on their first Costs tab. They never see an empty page.
- **Old links.**
  - `middleware.ts` answers `/costs/settings` with a 307 to `/costs/alerts`. A link with `?focus=connection…` or `?focus=rates` goes to `/costs/connections` instead.
  - The browser keeps the hash, and Alerts forwards `#connections`, `#rates` and `#connection-<provider>` to Connections. It skips this for an admin who can't open Connections, so they stay on Alerts.
  - The old one-page anchors move too: `/costs#connections` and `#rates` go to Connections, and `#thresholds` to Alerts.
  - Every link to the old tab now points at the new tab:
    - the banners;
    - Delivery's budget link;
    - the ledger's "No access" fixes;
    - the settings-relations registry.
  - The copy names the new tab.

## Creators and Posts lists read indexes (2026-12-09)

[AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431), merged 2026-12-09 (not yet released; fixes #191, #689). The admin lists no longer read whole tables or buckets on each request.

- **Posts** (community posts) come from `admin_posts`, one row per post that is not deleted, drafts and scheduled posts included. Every post write keeps it current: the API bucket wrapper, the processor and the repair job.
  - Newest first, with a keyset cursor (`pk:`). The channel and owner filters read their own indexes.
  - Search matches words and word prefixes, as site search does (`buildIndexText` / `buildFtsQuery`). Arabic letter forms are folded, so «الفقه» and «فقه» find each other. The exact post id also matches. A fragment from the middle of a word no longer matches. A search reads the newest 2,000 matches.
  - A post marked deleted leaves the list and comes back when restored. A real delete leaves a tombstone, so a late, older write can't bring it back.
- **Creators** come from `creator_totals`, one row per videos user, kept by triggers: profile flag, channel and video counts, tier, last limit hit, and the name, @handle and email search keys. A row with nothing left is deleted.
  - Order: needs a tier first, then the most videos and channels. "Hit a limit in 7 days" is a filter (`filter=limited`, newest hit first) and a per-row badge, no longer a sort.
  - Search: a prefix of the name, @handle or email, or the exact user id (it used to be a substring match).
  - Each page is one keyset seek (cursor `ct:`). Old `?page=` links work up to 10,000 rows.
  - Totals and notices come from maintained counters. A tier filter combined with a status filter answers the total as -1 ("not known").
  - No admin-web screen calls this list now (the Creators page redirects to Users, whose search is unchanged). Only the admin-api pass-through `/api/content/creators` reaches it.
- **Operations › Indices**: the video total is one counter row (`search_videos:visible`), kept by triggers, instead of a `COUNT(*)` over every video.
- **Filling them once.** Existing data is counted by the `search.rebuild-admin-lists` job, started with **Rebuild** in Errors › **Admin list counts not filled yet**, or at any time by a super admin in Errors › **Index rebuilds** › **Admin list counts** ([CHAT-ERRORS](CHAT-ERRORS-error-reporting.md#index-rebuilds-from-the-errors-page-2026-12-09)). Until it finishes, the Creators list, the Posts list and the video total keep their previous paths. QA ran it on 2026-12-09.

## Table rows per page, and tables that fit (2026-12-20)

Owner, 2026-12-20: "no horizontal scroll". [AlUmmahNow#2634](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2634), open.

- **Rows per page.** Admin tables share one pager (`components/list/TablePager.tsx`): 10, 25, 50 or 100 rows, 10 by default. The size is in the URL (`?pageSize=`) and is remembered per table and per signed-in admin on that device. Changing it keeps the row that was first on screen. The list endpoints accept up to 100 and answer 400 above it. The duplicates board and the live jobs feed keep "Load more".
- **Fit.** From tablet width up, a table is never wider than its box. Tables with fixed columns give each short column a width (`components/list/columns.ts`), and the title or name takes what is left. A `min-width` does nothing in them. On a phone, rows stack.
- **Cells.** A cell shows a short value, and hover or focus shows the full one (dates: local time and UTC). Only ids, emails, URLs, keys, versions and error text have a copy button. It sits after the value and never covers it. Use `components/list/Cell.tsx`; don't write a page's own variant.

## Translations page: lists (2026-12-31)

[AlUmmahNow#3070](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3070). Some site texts are lists: the community guidelines' points, two lists in the YouTube import, and the sections of each Help topic. The page showed a list as one comma-joined text, and saving it stored text where pages expect a list.

Acceptance criteria:

- **Editing.** Each text in a list has its own row. Saving one sends the whole list as a list, with the other entries as they are in the store at that moment, including what another admin changed. If the store can't be read, nothing is saved and the edit stays on screen. Codes inside Help sections (ids, block types, feature names) have no row.
- **Saving.** `PUT /api/i18n/translations/:locale` answers 400, names the key and writes nothing when a value is of another kind than the built-in text: text for a list, a list for text, or a list entry unlike the built-in entries. A list may have any number of entries.
- **Reading.** A stored value of another kind never reaches a page: the videos API and the website use the built-in value, and every other edit still applies.
- **Deploy sync.** Such a value is replaced by the built-in one and no longer counts as an admin edit.
- **Not included.** Entries can't be added or removed on the page.

The native apps don't read this store. Details: [translation-store.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/features/translation-store.md).

## Community guidelines: hide a section (2026-12-31)

[AlUmmahNow#3071](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3071). Owner, 2026-12-31: be able to hide a section of the public Community Guidelines page.

Acceptance criteria:

- **Switches.** On the Translations page, while the `communityGuidelines` section is open, each of the page's 7 sections has one switch for English and Arabic together. It acts at once, offers Undo, and the settings search finds it.
- **Who.** Only super admins change one, and the admin API enforces it. Other admins and moderators see the state. Every change is in the audit log.
- **Page.** A hidden section is not in the page the server sends: no empty box and no flash while loading. Its text is kept, and switching it on brings it back. A change shows within about a minute.
- **Default.** Every section is shown. When the setting can't be read, a website server keeps the last answer it had; it shows every section only if it has never had one. An outage doesn't make every visitor wait.

The native apps open this web page for the full guidelines, so they follow it. Setting: `site_settings` `community-guidelines:<section>`; public read: admin API `GET /public/community-guidelines`.

## Open questions

- None recorded in the sources.

## Conflicts between sources

- The first brief linked the Users section to the auth admin; the owner reversed that minutes later. Docs written from the first brief would be wrong.

## Sources

- [AlUmmahNow#576](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/576), [AlUmmahNow#627](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/627)
