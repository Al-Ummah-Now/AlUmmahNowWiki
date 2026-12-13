# Release notes and web reload prompts

Epic [AUN-925](https://linear.app/al-ummah-now/issue/AUN-925). Status: in development.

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

Reload is explicit. Confirm in-app when there are unsaved changes. Later dismisses the current version for thirty minutes or until another version appears. Admins can open What's new from the bar. Verify English and Arabic, phone and desktop, and Fanous dark and light modes.

## Stories

1. Videos release publication, Devices history, admin release notes and notifications, and the reload bar in Videos web and admin.
2. Auth, Profile and OpenAuth release notes and reload bar.
3. Public Site and CMS release notes and reload bar.
