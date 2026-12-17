[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Error reporting and the admin Errors page

| | |
|---|---|
| **ID** | `CHAT-ERRORS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **shipped** |
| **Last updated** | 2026-12-17 |
| **Origin** | Chat only: no repo doc defines this epic |

> Merged 2026-11-10 (#588, #589, #607, #608). 2026-11-18: error context on the detail page and the read-only **Prod errors** workflow (below).

## Goal

Every server and client error reaches an admin Errors page with needs-action items (owner: "errors should flag admin for action").

## Decisions and constraints

- [O26](decisions.md#o26-always-async-with-admin-visible-errors): Always async, with admin-visible errors (decided)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Uploads and channel creation are invite-only through admin-assigned creator tiers until subscriptions exist ([O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Error context (2026-11-18)

Owner 2026-11-18: "errors in admin need more context". Every sample on the error detail page shows what an admin needs to act without Cloudflare access:

- request: method, route as reported and its template (`/api/videos/:id`), HTTP status, request (ray) id
- where: app, environment, Worker script, release, Worker version id
- who/what: the user id, the video id and channel id involved (linked to their admin pages). Ids only.
- the **failed call**: the dependency that answered 5xx or did not answer (host or binding, templated path, status)
- the **job** for background work: queue, message id, attempt
- **Steps before the error**: the last 12 breadcrumbs (every outgoing fetch with its status, and steps the code records)
- **Details**: the reporter's small `extra` fields

Captured at ingest (`error_events.context_json`, admin-api migration `0037`); ingest adds the Worker name and the route's ids for every app, Auth included. Server apps record the trail with `@al-ummah/shared-types/error-trail` (api-videos, processor, admin-api: requests and queue batches). Everything is scrubbed in the reporter and again on ingest (no emails, tokens, names or bodies). How to use it in code: `docs/features/error-reporting.md` → "Error context". PRs: [AlUmmahNow#1575](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1575) (ingest), [AlUmmahNow#1576](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1576) (detail page, held for the owner's screenshots), [AlUmmahNowAuth#435](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/435) (Auth reporter).

## Reading production errors without touching production (2026-11-18)

**Actions → Prod errors** (`.github/workflows/prod-errors.yml`, `scripts/ops/prod-errors.ts` in AlUmmahNow), environment `production` or `stage`, hours back (logs at most 72). It prints, as the job summary and a 7-day artifact:

Optional **paths** (comma-separated, each starting with `/`, e.g. `/passkeys,/api/callback`): also lists every request whose path contains one of them, per Worker, with the log lines of those requests (time, method, path without query, status, outcome, browser family; no query strings, headers, bodies or ids). The filter runs in the Observability query, so the event cap never hides a match (AlUmmahNow #1608).

- the Errors page groups seen in the window (app, kind, route, culprit, message, status, count, first/last seen and release) with the latest sample's method, status, release, Worker version, request id and top stack frames
- the open needs-action items
- warn/error log lines from Workers Observability for web, admin-web, api-videos, admin-api, media, processor, websocket, scheduler and Auth (auth, auth admin, profile), repeats collapsed with a count

Read-only: the reports D1 is read through the Cloudflare API with bounded SELECTs on indexed columns (no scans, no LIKE); the Observability query only reads; no app endpoint is called. Emails, tokens and URL query strings are scrubbed; at most user ids are printed. A pull request that changes it runs it against stage. It also prints the cost collector's failed runs (`collector_runs`, `cost_job_runs`). PRs: [AlUmmahNow#1574](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1574), [AlUmmahNow#1580](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1580).

## Expected production noise (2026-12-17)

The Prod errors report counts media and web runtime GET or HEAD lines containing only `Network connection lost.` as **dropped**, separately from errors, in both the sealed report and public summary. Requests with Worker-written logs and other methods still count as errors ([AlUmmahNow#2604](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2604)).

Ingest drops `Failed to fetch` and unexpected Server Action response reports only when their origin is a crawler (`bot`); other crawler errors and the same reports from people remain visible. The admin API's 5xx recorder skips expected 503 responses marked `X-Error-Expected`, including busy imports with `Retry-After`; other 5xx responses remain recorded ([AlUmmahNow#2605](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2605)). A Studio channel-list `account-mismatch` is also an expected answer, not an error report ([AlUmmahNow#2607](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2607)).

## Request origin (2026-11-19)

Each error sample records where its request came from: surface (web, admin, iPhone/iPad/Mac/Android/TV/desktop apps, embed, API, bot), app and version, device class, country, source with referrer host and campaign, and entry page. No IP, User-Agent or URL is kept. The Errors list filters by origin, and each group shows a per-origin breakdown. The model, the native `X-AUN-Client` header and the analytics side are in [Request origin](AUN-ORIGIN-request-origin.md).

## Needs action by cause (2026-12-01)

Owner rule (AlUmmahNow#2198): one notice per cause, with one Retry; items close by themselves when the cause is fixed or the work later succeeds; the current attempt shows inline, history behind a link. Production had 435 open items hiding a handful of causes, and nothing ever closed by itself.

- **Cause** = the item's group (reporting app, source, title) plus its normalised failure reason. The Needs action tab lists causes: count, first and last seen, the latest Retry result with a History link, **Retry all**, **Dismiss all**, and the newest items (each with its own Retry). The group page pages through every item of a cause.
- **Retry all** is a queued, idempotent job on the errors queue with backoff and a DLQ. It retries only the items it started with, each checked again against the permissions of the admin who started it; a run that gives up reopens its items and flags "Retry all did not finish" with its own Retry (child safety groups: only super admins see that flag).
- **Badges count causes, not items.** Needs action = open causes; All errors = new groups seen in the last 7 days; the nav badge = both, without counting a group twice.
- **Auto-close.** Resolving or ignoring a group closes its items. A caption job that succeeds closes older failed jobs of the same video and language. An hourly sweep closes only what it can verify: caption jobs done, cancelled or superseded; admin job dead letters whose job later succeeded or was cancelled; dead letters already replayed; transcodes that finished after the failure. The sweep is also the one-time cleanup of the old items: no hand-run backfill on production.
- **Quiet groups.** A group silent for 7 days, with no open items and a newer release of its app since, is resolved automatically; it reopens if it recurs in a newer release. A quiet group without a release (it could not reopen) gets a **Quiet** chip and leaves the badge.
- **In the reader's language.** Every known reporter title, reason and Retry result reads in English and Arabic. The stored English words stay under **Details** and in the activity. Only an unknown title (a crash message) is shown as stored.

PR: [AlUmmahNow#2215](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2215) (in review). How it works in code: `docs/features/error-reporting.md` → "Needs action: one notice per cause".

## Index rebuilds from the Errors page (2026-12-09)

The Errors page starts the index rebuild jobs. A **Rebuild** button queues an admin job on the admin-jobs queue, or returns the one already running. Failed steps get that queue's retries, backoff and DLQ, and show on this page.

There are two places to press it:

- **Index rebuilds** «إعادة بناء الفهارس», at the end of the Needs action tab, for super admins only ([AlUmmahNow#2458](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2458)). It lists **every** index, flagged or not, so every rebuild job always has a manual trigger (owner rule, 2026-12-09). Each row shows:
  - the index's name and what reads it;
  - its flag, if a check raised one ("Out of sync" «غير متزامن», or "Not filled yet" «لم يُملأ بعد» for the admin list counts);
  - its last run: status, when, who started it (an admin or the weekly maintenance), the result or why it failed, and **Open job** (Operations › Jobs filtered to that index's runs);
  - **Rebuild**, behind the in-app confirm.

  While a run goes, the row shows live progress ("Step 5 of 9: …" for the admin list counts, "N items checked in P pages so far" for the others) from the admin:jobs live events and a 3-second poll. When it ends, the page refreshes, so a flag it cleared goes away. The section reads admin-api `GET /api/processing/index-rebuilds` and starts runs with `POST /api/processing/index-rebuilds` `{kind}`. Both answer 403 to anyone but a super admin. The POST is the same handler as the flagged buttons' endpoint, audited the same way.
- **The flagged sections** below, for any admin who can manage errors. Each calls admin-api `POST /api/processing/index-rebuild` with a `kind`, audited under `processing:video:ownership-index` (action `rebuild_ownership_index`).

| Kind | Job | Flagged section |
|---|---|---|
| `video`, `channel`, `profile`, `playlist`, `stream` | `search.rebuild-ownership`: walks the bucket and rewrites the kind's ownership index rows | **Index out of sync**, only for a kind the ownership pass flagged as out of sync |
| `search:video`, `search:channel`, `search:playlist`, `search:post` | `search.reconcile`: the search table | **Search index out of sync**, only for a flagged table |
| `admin-lists` | `search.rebuild-admin-lists`: fills the admin list counts and indexes of migration `0154` | **Admin list counts not filled yet** «أعداد قوائم الإدارة لم تُملأ بعد», only until the job has filled them |

Every kind in the table is also on the **Index rebuilds** section, flagged or not.

- **Admin list counts not filled yet** lists what is still unfilled: the total videos on Operations › Indices, the Creators totals and tier counts, and the community Posts list. Until the job finishes, those lists keep their previous, slower path, and Operations › Indices shows the video total as "Not counted yet". The section and the note disappear once the job has run.
- **`search.rebuild-admin-lists` phases**, one bounded step per delivery, each queuing the next: `videos-count` (the visible-video counter, counted in rowid batches of 2,000), then users named by `profiles`, `channel-owners`, `video-owners`, `tiers` and `limit-hitters`, then every `existing-rows` row of `creator_totals` (batches of 100 users), then `posts` (one R2 page of 50 posts per step), then `finish`. `finish` sets the filled markers `admin-index:complete:creators` and `admin-index:complete:posts` in `search_meta`. Every step is idempotent, so a redelivered step never counts twice. Only an admin starts it. A brand-new database is marked filled by the migration.
- **An index that is in sync** (no flag) is rebuilt from **Index rebuilds**: for example the playlist ownership rebuild, **Playlists** › **Rebuild**. The weekly index maintenance (Sundays, UTC) still queues a full ownership pass of every kind as `system`, and its runs show on the same rows as "Weekly maintenance".
- **Runs:** QA ran both jobs on 2026-12-09, after the deploy of [AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431). The admin list counts job finished in 13 seconds (33 users, 2 posts, 8 visible videos), and the playlist ownership rebuild in 7 seconds (2 playlists). Stage and production run them once the release that contains it is deployed there.

## Status evidence

- 2026-12-09: [AlUmmahNow#2458](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2458) (Index rebuilds section: every index with Rebuild and live progress, in review)
- 2026-12-09: [AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431) (admin list counts rebuild, merged; run on QA)
- 2026-12-01: [AlUmmahNow#2215](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2215) (needs action by cause, in review)
- 2026-11-18: [AlUmmahNow#1574](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1574), [AlUmmahNow#1575](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1575), [AlUmmahNow#1576](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1576), [AlUmmahNowAuth#435](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/435)
- PRs [AlUmmahNow#588](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/588), [AlUmmahNow#589](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/589), [AlUmmahNow#607](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/607), [AlUmmahNow#608](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/608)

## Open questions

- None recorded in the sources.

## Sources

- [AlUmmahNow#589](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/589), [AlUmmahNow#607](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/607), [AlUmmahNow#608](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/608)
