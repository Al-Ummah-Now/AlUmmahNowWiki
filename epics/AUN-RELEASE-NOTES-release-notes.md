# Release notes and web reload prompts

Epic [AUN-925](https://linear.app/hamzalabs/issue/AUN-925/aun-release-notes-release-notes-in-every-admin-new-version-reload). Status: in development.

## Product coverage

| Admin | Products |
| --- | --- |
| Videos | Site (public Videos web and its workers), Admin (admin web and API), and Devices (the apps in the signed app-release index) |
| Auth | Auth and sign-in pages, Profile, and OpenAuth |
| CMS | Public Site and CMS. Include UI releases when they ship to the public site. |

## Release publication

After the production deployment succeeds, release CI attaches schema-version-one `release-notes.json` to the GitHub release and renders the same content in its body. The asset identifies the repository, tag, publication date, previous production tag and compare link, and contains one entry per product. A Videos tag publishes Site and Admin entries together. Changes that touch both appear in both.

Each entry has a short English and Arabic summary and translated highlights classified as new, improved, fixed or security. Prefer the PR's release note, then draft from its title and affected area. Use plain language. Disclose security fixes without vulnerability details. Keep PR links, areas, migrations, deployed versions and any rollback reference in technical details. A production rollback marks the affected release and links to the rollback run.

## Indexing and administration

Index public release feeds and assets every five to ten minutes and on demand. Store the full history by repository, tag and product. Retain verified device notes from [the app-release index](AUN-APP-UPDATES-app-updates.md), with technical details from the device GitHub release. Backfill older releases and show “Summary not written” when they lack bilingual copy.

Read GitHub only through public `github.com` pages: the releases feed (older pages with `?after=<tag>`), release files and compare patches. Do not use the REST API: it allows 60 anonymous requests an hour per IP address, which Workers share with other Cloudflare customers. The feed also lists bare tags, so a Videos release counts as published when it has `release-notes.json`, and a device release when the app-release index has verified it or it has `SHA256SUMS.txt`.

Run indexing in a queue with backoff and a dead-letter path. When GitHub refuses a request (HTTP 403 or 429), wait as long as it asks, and at least 15 minutes, 30 minutes, then an hour. Try a failed release again by itself after six hours. Show attempts, reasons and logs in admin, and expose Retry in Errors after a job has exhausted its attempts. Resolve the Errors item on success. Create one in-app notification per new product release. Admins with an existing notification centre see the notification there. Otherwise track unread releases per admin. Release notifications stay in the app.

Show releases newest first with product tabs, a Devices platform filter, search and a stable version link. Cards show the localized date with a zone label and UTC on hover, release status, summary and highlights. Technical details appear in a labeled left-to-right disclosure. Admins can edit English and Arabic copy with an audit record. The release page and its related settings link to each other.

## Web reload prompt

Each web deployment exposes a small no-store version response. Production uses its release tag. QA and stage use the commit. Check every five minutes while visible, on focus and visibility changes, and when a chunk or asset fails to load. If the deployed version differs, show the same accessible bar in each app.

Reload is explicit. Confirm in-app when there are unsaved changes. Later dismisses the current version for thirty minutes or until another version appears. Admins can open What's new from the card. Verify English and Arabic, phone and desktop, and Fanous dark and light modes.

## Stories

1. Videos release publication, Devices history, admin release notes and notifications, and the reload bar in Videos web and admin.
2. Auth, Profile and OpenAuth release notes and reload bar.
3. Public Site and CMS release notes and reload bar (`AlUmmahNowCMS#177`, `AlUmmahNowUI#180`).

## Shared floating reload card

All seven web surfaces use the same copy, timing, placement and theme tokens. On desktop, place the card in the bottom-end corner, 16 px from both edges, with a maximum width of 420 px. On phone, leave 12 px on each side and place it above the bottom navigation and safe area. Keep the page's primary action accessible.

Use a solid raised surface, a 1 px border, a soft shadow and a 12 px radius. Show an accent refresh icon with the release message. The actions are Reload (accent primary), What's new (secondary outline, admin only) and Later (text), in that order. Let the actions wrap beneath the message. The card enters with a 150 ms fade and slide, disabled when reduced motion is requested. Use `role="status"` and `aria-live="polite"` without moving focus.

The Arabic release statuses are «منشور»، «تم التراجع عنه»، and «حلّ محله إصدار أحدث». Display each version as a separate left-to-right chip. Name job rows by product and version. Show a localized failure reason, attempt count and next retry time when applicable. Keep the raw English error and URL inside Logs. Give English rollback reasons their own left-to-right line labeled «السبب (بالإنجليزية)». Stack callout actions below their text on phone.

## Auth, Profile and OpenAuth

[AUN-927](https://linear.app/hamzalabs/issue/AUN-927/auth-profile-and-openauth-release-notes-and-reload-prompts) covers these three products. The Auth production release record groups sign-in, Accounts Admin and audit delivery under Auth and assigns Profile changes to Profile. Shared changes appear in both. OpenAuth attaches its own notes after verifying the stable package. A production Auth rollback annotates the release associated with each replaced Worker version.

Accounts Admin keeps release history, indexing jobs, editorial changes and per-admin unread state in D1. **Check now** queues indexing immediately. **Needs action** links to the exhausted jobs, where admins can read the failure log and retry. Older release records are backfilled with the original technical notes. Admins can write or revise the summary and highlights in both languages, and the edit history records the responsible admin.

The shared reload card runs in sign-in, Profile and Accounts Admin. It stays hidden during credential and code entry. Accounts Admin links to the release notes from the card.

Implementation: [Auth PR #615](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/615) and [OpenAuth PR #78](https://github.com/Al-Ummah-Now/openauth/pull/78).


## Story 3: CMS and public site (`www`)

`AlUmmahNowUI` (`apps/www`, `al-ummah-now-www`) serves `www.alummahnow.net`, while `AlUmmahNowCMS` (`al-ummah-now-cms`) serves `cms.alummahnow.net` and the public read API, draft preview, home timeline feed, search and image variants that power `www`.

- **Release CI & rollback (`AlUmmahNowCMS#177`, `AlUmmahNowUI#180`)**:
  - After production succeeds on a `vYYYY.MM.DD[.N]` tag, `AlUmmahNowCMS` runs `scripts/release/publish-release-notes.ts publish`, splitting merged PRs by area into `"cms"` and `"www"` (shared schema/migrations/feed/blocks/search changes appear in both), and `AlUmmahNowUI` runs `apps/www/scripts/release/publish-release-notes.ts publish` for product `"www"`.
  - Both attach schema-v1 `release-notes.json` and readable markdown to the tag's GitHub release, redact security fixes to plain copy (`Security fix` / «إصلاح أمني»), and enforce the platform's Arabic copy rules. Production rollbacks mark the release and asset `rolled-back` with the rollback run link.
- **CMS indexer & storage (`migrations/0030_release_notes.sql`, `src/lib/release-notes/*`)**:
  - Polls public GitHub Atom feeds (`releases.atom`, plus `tags.atom` on backfill) and public `release-notes.json` assets for both `AlUmmahNowCMS` and `AlUmmahNowUI` with no GitHub API token.
  - Queued in D1 (`release_index_jobs`) on a 5-minute poll schedule inside the minute cron, with exponential backoff, dead-letter state (`dead`), Overview + `/releases` error banners with Retry, per-job structured logs, and automatic resolution on later success.
  - Backfills older releases without `release-notes.json` as "Summary not written" (`summary_missing = 1`). Admin summary/highlight edits require both English and Arabic and are audited in `release_note_edits`; technical details stay read-only.
- **Admin screen & unread badge (`/releases`)**:
  - Linked from the left nav under **Site → Release notes** with bidirectional links to **Site settings** (`/site`).
  - Tracks unread releases per staff user in `release_notes_seen` and displays a formatted unread count badge on the nav item until `/releases` is opened.
  - Supports **All / Site / CMS** tabs, search, `#vYYYY.MM.DD` deep links, **Live / Rolled back / Superseded** status badges, local timestamps with UTC on hover, and LTR-isolated Technical details disclosures.
- **Web reload card (`CMS` and `www`)**:
  - Both apps embed build-time `APP_VERSION` (`<meta name="app-version">`) and expose `GET /version.json` (CMS: zero-D1 `no-store`; `www`: zero-KV/CMS `Cache-Control: no-cache`, `Cloudflare-CDN-Cache-Control: public, max-age=60`, `ETag` / `304`).
  - Clients check every 5 minutes while visible, on focus/`visibilitychange`, and immediately on script/CSS asset load failure, showing the unified `role="status"` bar. Reload confirms in-app when unsaved changes exist. `www` omits **What's new** for public visitors.
