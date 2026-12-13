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

Run indexing in a queue with backoff and a dead-letter path. Show attempts, reasons and logs in admin, and expose Retry in Errors after a job has exhausted its attempts. Resolve the Errors item on success. Create one in-app notification per new product release. Admins with an existing notification centre see the notification there. Otherwise track unread releases per admin. Release notifications stay in the app.

Show releases newest first with product tabs, a Devices platform filter, search and a stable version link. Cards show the localized date with a zone label and UTC on hover, release status, summary and highlights. Technical details appear in a labeled left-to-right disclosure. Admins can edit English and Arabic copy with an audit record. The release page and its related settings link to each other.

## Web reload prompt

Each web deployment exposes a small no-store version response. Production uses its release tag. QA and stage use the commit. Check every five minutes while visible, on focus and visibility changes, and when a chunk or asset fails to load. If the deployed version differs, show the same accessible bar in each app.

Reload is explicit. Confirm in-app when there are unsaved changes. Later dismisses the current version for thirty minutes or until another version appears. Admins can open What's new from the card. Verify English and Arabic, phone and desktop, and Fanous dark and light modes.

## Stories

1. Videos release publication, Devices history, admin release notes and notifications, and the reload bar in Videos web and admin.
2. Auth, Profile and OpenAuth release notes and reload bar.
3. Public Site and CMS release notes and reload bar.

## Shared floating reload card

All seven web surfaces use the same copy, timing, placement and theme tokens. On desktop, place the card in the bottom-end corner, 16 px from both edges, with a maximum width of 420 px. On phone, leave 12 px on each side and place it above the bottom navigation and safe area. Keep the page's primary action accessible.

Use a solid raised surface, a 1 px border, a soft shadow and a 12 px radius. Show an accent refresh icon with the release message. The actions are Reload (accent primary), What's new (secondary outline, admin only) and Later (text), in that order. Let the actions wrap beneath the message. The card enters with a 150 ms fade and slide, disabled when reduced motion is requested. Use `role="status"` and `aria-live="polite"` without moving focus.

The Arabic release statuses are «منشور»، «تم التراجع عنه»، and «حلّ محله إصدار أحدث». Display each version as a separate left-to-right chip. Name job rows by product and version. Show a localized failure reason, attempt count and next retry time when applicable. Keep the raw English error and URL inside Logs. Give English rollback reasons their own left-to-right line labeled «السبب (بالإنجليزية)». Stack callout actions below their text on phone.

## Auth, Profile and OpenAuth

[AUN-927](https://linear.app/hamzalabs/issue/AUN-927/auth-profile-and-openauth-release-notes-and-reload-prompts) covers these three products. The Auth production release record groups sign-in, Accounts Admin and audit delivery under Auth and assigns Profile changes to Profile. Shared changes appear in both. OpenAuth attaches its own notes after verifying the stable package. A production Auth rollback annotates the release associated with each replaced Worker version.

Accounts Admin keeps release history, indexing jobs, editorial changes and per-admin unread state in D1. **Check now** queues indexing immediately. **Needs action** links to the exhausted jobs, where admins can read the failure log and retry. Older release records are backfilled with the original technical notes. Admins can write or revise the summary and highlights in both languages, and the edit history records the responsible admin.

The shared reload card runs in sign-in, Profile and Accounts Admin. It stays hidden during credential and code entry. Accounts Admin links to the release notes from the card.

Implementation: [Auth PR #615](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/615) and [OpenAuth PR #78](https://github.com/Al-Ummah-Now/openauth/pull/78).
