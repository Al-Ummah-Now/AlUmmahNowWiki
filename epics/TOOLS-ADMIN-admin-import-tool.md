[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Al Ummah Now Tools: the admin import app

| | |
|---|---|
| **ID** | `TOOLS-ADMIN` |
| **Owning repos** | [AlUmmahNowTools](../repos/AlUmmahNowTools.md) (the desktop app), [AlUmmahNow](../repos/AlUmmahNow.md) (admin-api import surface, api-videos, processor, admin-web Imports page), [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) (the app's OAuth client) |
| **Status** | **building**: spec merged 2026-11-21 |
| **Last updated** | 2026-12-31 |
| **Origin** | Owner, 2026-11-21: AlUmmahNowTools is an **admin** tool, not Studio |
| **Replaces** | [TOOLS-IMPORTER](TOOLS-IMPORTER-tools-visual-importer-roadmap.md) (superseded) and the "AlUmmahNowTools retirement plan" in [Epic 19.2](E19-studio-desktop.md) (withdrawn) |

## What the owner asked for (2026-11-21)

AlUmmahNowTools is an admin tool, not Studio. It must:

- be an app like all our apps: sign in through Auth, with access to the videos admin API, gated by admin permissions in admin-api;
- create channels and upload content;
- import content from public social media and post it to scholar pages, on demand and as scheduled sync jobs;
- **main part:** bulk import of videos into channels, through the normal APIs but with **no limits for this admin client** (no tier quotas, no upload rate limits; still signed in, permission-checked and audited). The server applies all its normal settings (processing, transcode ladder, review and moderation, captions, categories, tier rules other than limits) exactly as for any upload;
- run on Windows, macOS and Linux, desktop only;
- translation: start server transcription and translation, or transcode locally with ffmpeg before upload, and pick up sidecar files next to each video (`.srt`/`.vtt` captions, chapters, thumbnails, metadata JSON/CSV) and attach them;
- use transcripts to suggest tags and classification, confirmed by the admin;
- **local first** (later the same day): the heavy work (transcoding, transcription, suggestions) runs on the admin's computer, not the server, to save platform cost; the server verifies instead of re-encoding;
- the site's edit pages (Studio and videos admin) offer the same suggestions, made on the server.

Studio batch upload ([Epic 19.2](E19-studio-desktop.md)) is for creators. Admin bulk import is this app. Neither replaces the other.

The folder scan looks for custom thumbnails beside each video first. For `lesson.mp4`, it accepts `lesson.jpg`, `lesson.thumbnail.jpg`, `lesson.thumb.jpg`, and `lesson.cover.jpg`, with JPG, JPEG, PNG, or WebP extensions. If there is no matching image beside the video, it looks in that folder's `.thumbs` subfolder using the same case-insensitive names. The scan skips links and unreadable thumbnail folders. Even with subfolder scanning enabled, `.thumbs` is only used for thumbnail lookup.

For metadata, the scan merges the folder's CSV row, yt-dlp's `lesson.info.json` beside the video, then `lesson.json`. Each source overrides the fields it supplies. From yt-dlp it reads the title, description, tags, language, and publish date: the exact time when the file has it (`timestamp`), else its upload date at midnight UTC. A past date is the video's [original publish date](#original-publish-dates-owner-2026-12-29). If there is no `lesson.chapters.txt` or `lesson.chapters.json`, the scan also uses the chapters in `lesson.info.json`. yt-dlp's language-suffixed VTT files and WebP thumbnails follow the usual sidecar rules.

Rules for titles and descriptions, the same in Tools and in Studio for Windows and Linux (owner, 2026-12-26):

- **A text given without its language goes into the field of the language it is written in.** This is yt-dlp's title and description, and a plain `title` or `description` in `lesson.json` or the CSV. More Arabic letters than others is Arabic; the rest is English. Links and email addresses are not counted. The metadata's `language` decides only a tie or a text without letters. Title and description are decided separately.
- **A text given with its language stays as written:** `titleEn`, `titleAr`, `title_en`, `title_ar`, `title: { en, ar }`, and the same for descriptions.
- **Other languages** (Urdu, Persian, French, Turkish and so on) go into the English field, as they always did: the site has only an Arabic and an English one. Urdu and Persian are told from Arabic by their own letters.
- **Two files, two languages:** both are kept, each in its field, and the stronger file's is the video's main title. A placeholder such as "video 12" is dropped when another file has a real title in the other language. A pair in one file stays a pair, with English as the main title.
- **`lesson.description`** (yt-dlp's plain text file) is read only when no other file has a description. It must be UTF-8 and at most 5,000 characters, the site's limit. One that can't be read or is longer is left out with a note, and the scan goes on.

A video already in the queue keeps the title and description it was queued with. Files scanned but not yet queued take the new rules at the next scan.

Videos imported before this with an Arabic title in the English field can be corrected in web Studio: select them in the channel's videos, open the bulk edit, and choose **Swap the fields**. It finds the ones in the wrong field, shows them before saving and can be undone. It needs permission to edit that channel's videos.

**New channel** belongs to the signed-in admin unless they choose another owner. The owner field searches people by name, email or @handle (a channel's @handle finds its owner), shows each one's name, picture and email, and marks invited people who have not signed in yet; they can own a channel already. Banned people are listed but can't be chosen. The dialog says who will own the channel before it is made, and the page says it afterwards. The field needs `channels:manage`, `users:manage` and `channels:transfer` (the search asks for the last one), so today only super admins see it; for other admins the channel is their own, as before. Tools sends `ownerId` to `POST /api/admin/import/channels` only for another person.

Running the folder again checks the video's SHA-256 in the selected channel. When the video is already uploaded, Tools checks its thumbnail and each caption language without sending the video again. A thumbnail can fill an empty slot or replace one the server recorded as generated. Hand-set images and older images of unknown origin are kept. Captions fill missing languages. Where the site only has automatic captions in that language, the file is added as a caption version and viewers keep the automatic ones until the creator publishes it. Where the creator's own captions differ from the file, theirs stay and the file waits in Studio for them to choose; the row says so ([caption versions](AUN-CAPTIONS-transcription-translation.md#caption-versions-owner-2026-12-28)). The queue reports additions or “nothing new” and counts these videos separately from new uploads. Each thumbnail or caption language can be retried independently from its row.

## Architecture decision

**Keep the Uno app in AlUmmahNowTools. Replace its direct Bunny and database access with Auth sign-in and the videos admin API.**

| Choice | Decision | Why |
|---|---|---|
| UI stack | **Uno Platform (C#, the `net9.0-desktop` Skia head: Win32 on Windows, AppKit on macOS, X11 on Linux; today `Program.cs` only enables X11)**, the existing `AlUmmahNow.VisualImporterUno` app, renamed in the UI to **Al Ummah Now Tools** | One codebase for all three desktops, already built and tested (~258 tests). Desktop Studio uses WinUI 3 on Windows and GTK 4 on Linux, two heads per feature; an internal admin tool does not need native chrome. |
| Sign-in | **Auth, public native client "Admin Tools (Desktop)"** (PKCE S256, no secret), one id for QA and one for stage/prod, added by an Auth migration like Admin (Windows) ([AlUmmahNowAuth#365](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/365)). System browser; the redirect is `http://127.0.0.1/auth/callback` on a port the OS picks (RFC 8252 §7.3; Auth's registry already lets loopback ports vary, as for Desktop Studio), so it works the same on all three systems with no URL scheme to register. Staff only: the client joins Auth's `ADMIN_NATIVE_CLIENT_IDS`, so a refresh is refused once the user holds no staff role. admin-api accepts it as a new first-party audience `adminTools` (`shared-types/token-audience.ts`). | Same SSO as every app. No operator keys on the computer. |
| API | **admin-api only** (`/api/admin/import/*` plus the existing admin routes). admin-api checks the permission on every call, writes the audit row, and calls api-videos through its service binding with the acting admin. The app never calls Bunny, R2 or D1. | Permissions live in admin-api ([videos users ≠ Auth users](../guides/roles.md)); one place to audit. |
| Core | **aun-core through its .NET bindings** (NuGet `AlUmmahNow.Core`, net8.0, native libraries for win-x64/arm64, linux-x64/arm64 and universal macOS), pinned and fetched by checksum like Desktop (`scripts/fetch-core.sh`): `AuthManager` (PKCE, loopback redirect, refresh rotation, RFC 7009 sign-out), `UploadEngine` (TUS, persistent parallel queue, restart recovery, SHA-256 before upload, folder watch) and `aun-media` (the server's HLS ladder and packaging for local encoding). Token storage is the app's `SecureStorage`: DPAPI on Windows and libsecret on Linux (both as in Desktop), and a new Keychain store on macOS. | The same sign-in, upload and encoding code as Desktop Studio, tested once in Core. |
| Where the work runs | **Local first.** Transcoding, transcription and suggestions run on the admin's computer; the server receives finished renditions, caption drafts and suggestions and **checks** them. It encodes or transcribes itself only when the admin picks "Let the server do it" or the local step fails. | Owner, 2026-11-21: keep server transcoding and transcription costs low. |
| Admin API client | A small C# client in the app (`AlUmmahNow.Tools.AdminApi`) for `/api/admin/import/*`, like Desktop Admin's `AdminApiReviewService`. | Core has no admin-api client, and one internal tool doesn't justify adding one. |
| Limits | admin-api calls new api-videos routes under `/internal/admin/import/*` (service binding, internal key, `X-Admin-Actor`). They initiate an upload **for the channel** (not as a channel member) and skip only the creator-tier gate (`uploads_by_invitation`), the per-tier hourly/daily/concurrent counters (`upload-limits.ts`), the edge initiate limiter and the max-channels check. The initiate is the same `initiateOnce` claim, so a retried item reuses its video, and the bytes go through the same Bunny or R2 ingest. After completion the video takes the normal path: processing loop, transcode ladder, review gate and scan, category rules, moderation text scan, captions. | "No limits for this admin client", while processing, review, captions and categories stay exactly as for any upload. |
| Background work | Sidecar attachment, caption and translation requests and social syncs are **admin jobs** (`SEARCH_DB.admin_jobs`, queue `al-ummah-now-admin-jobs`, backoff 10 s × 2ⁿ up to 300 s, 5 retries, then `failed` and the DLQ), with new kinds `import.attach`, `import.captions` and `import.source-sync`. They are idempotent and step-based like `playlist.add-videos`. A failure shows on the item as *Failed — Retry*, on the **Errors** page with Retry (`reportNeedsAction`, allowlisted retry path), and on the admin **Jobs** page. New: per-job log lines (`admin_job_logs`), shown on the job's page with attempts n/max and the next retry, and an **Imports** view of batches and their items. | [Always async, failures flag admin](decisions.md#o26-always-async-with-admin-visible-errors); troubleshooting from admin, never from Cloudflare. |
| Header controls | The app uses the shared header (logo lockup, language button, sun/moon button, account control, environment badge) in the same order and sizes as every app; en and ar with RTL; light and dark (no System option). | [Unify shared controls](../guides/theming.md). |

### What is removed

`AlUmmahNow.BunnyBulkUploader` (direct Bunny Stream writes), the DataImporter's database writes and the app's Bunny/R2 settings. The FileScanService keeps the folder watch and approvals, but an approved file is uploaded through admin-api like any other. Once the owner has run the first import through the new path, the operator Bunny and R2 keys the old tools used are revoked.

## Permissions

| Permission (admin-api `lib/roles.ts`) | Roles | Allows |
|---|---|---|
| `imports:manage` (new) | super admin, admin | Use the app; create import batches; upload into any channel; attach sidecars; request captions and translations; see and retry import jobs |
| `channels:manage` (exists) | super admin, admin | Create a channel for a videos user from the app (the existing `createChannelFor`, no tier or max-channel check) |
| `import_sources:manage` (new) | super admin | Add, change and remove social import sources and their schedules, and record an owner's permission |

Moderators can sign in to Auth but the app shows "This app is for Al Ummah Now admins" and admin-api refuses every import call. Every write is audited (`site_settings_log`, new content kind `import`) with the acting admin and the app's client id.

## Stories

| # | Story | Repo | Acceptance notes |
|---|---|---|---|
| TA-1 | Spec, wiki, registry, Linear | Wiki | This page; E19.2 and TOOLS-IMPORTER corrected; registry entry; Linear epic and stories. |
| TA-2 | Auth client "Admin Tools (Desktop)" | AlUmmahNowAuth | Public PKCE client per environment (QA and prod/stage ids), loopback redirect, staff-only refresh (admin-native set), tests. |
| TA-3 | admin-api import surface: permissions, me, batches | AlUmmahNow | `imports:manage`, `import_sources:manage` in the role map; accepts the app's client id; `GET /api/admin/import/me`; import batches and items tables; audit on every write. Unit tests. |
| TA-4 | Admin channel creation | AlUmmahNow | `POST /api/admin/import/channels` (`channels:manage`): creates a channel owned by a chosen videos user (or the acting admin) through the existing `createChannelFor`; no tier or max-channels check; same validation as today (duplicate name 409, handle claim); audited. |
| TA-5 | Unlimited admin uploads | AlUmmahNow | `POST /api/admin/import/batches/:id/items` returns a resumable upload for a channel; api-videos initiate with the admin-import grant skips the tier gate and upload counters only; idempotent per batch item (same file hash → same video); processing, transcode, review, captions and categories exactly as any upload. Unit + local E2E. |
| TA-6 | Sidecars | AlUmmahNow | Captions (`.vtt`, `.srt` converted to WebVTT, language from `name.<lang>.srt`), chapters (`.chapters.txt`/JSON), custom thumbnail (shape check as uploads), metadata (`.json` per video, or one CSV per folder: title/description en and ar, tags, category, visibility, publish date, playlist). Attached by a queued job once the video exists; failures retry and flag admin. |
| TA-7 | Captions: local transcripts, server translation | AlUmmahNow | Local transcripts arrive through the existing on-device transcript route (`POST /api/videos/:videoId/captions/drafts/:language/transcript`, D10), called by admin-api for the channel: the same Quran layer, no caption minutes. Sidecar captions win when present. Translation is a server caption job (`captions/translations`); server transcription only when the admin asks for it or the local run failed. The channel owner's caption minutes are not charged or checked (admin import, audited per request); the platform caption budget still applies, so a job may wait in `waiting_budget`. Quran: verse keys only, per [Quran Foundation terms](#quran-foundation-terms-binding-2026-11-21). |
| TA-8 | Imports in videos admin | AlUmmahNow | An Imports view (batches → items: file, channel, video, state, sidecars, captions) and, on the existing Jobs page, each job's attempts n/max, next retry, last error in plain words and log lines; Retry and Cancel; Errors page items link here. en/ar, light/dark, desktop/phone. **Merged** (AlUmmahNow PR #1738): `/imports` lists batches (channel filter) and `/imports/:id` pages a batch's files with the video and its state, the sidecars that came and which are on the video, the attach job (attempts n/max, next try, error in plain words, Retry, Cancel) and each caption language (working, published, draft, failed). Admin jobs keep a log (`admin_job_log`, newest 50 lines: queued, started, waiting, failed attempt, failed, succeeded, cancelled) shown under each job on the Jobs page and in item panels, with the raw message under Technical details; Cancel stops an unfinished job (in-app confirm, audited `job-cancel`) and a retry starts a new run, so a delivery left from the cancelled run is dropped. Data erasures cannot be cancelled. Admin Tools reports on the Errors page link to the file (`/imports?video=`). Times show the admin's zone with UTC on hover. |
| TA-9 | Social import sources and scheduled sync | AlUmmahNow | Sources per channel, only for a channel whose owner authorized them (below); on-demand "Sync now" and a schedule (hourly, daily, weekly); queued idempotent sync jobs (dedupe on source + item id); every item becomes a community post on the channel through the normal post code and moderation, videos through the TA-5 upload path and a `video` post; source link and original time kept. **Merged** (AlUmmahNow PR #1741): api-videos keeps the sources and their items (`import_sources`, `import_source_items`, search migration `0081_import_sources.sql`) and runs one `import.source-sync` admin job per source at a time (fetch, then 10 posts a step; retry, DLQ, Errors page "Try again"); scheduled syncs are queued by api-videos' hourly cron, Telegram channel posts arrive through the SOC-1 bot webhook (an album is one item). Sources are added in admin-api `/api/admin/import/sources` (super admins, audited): *connected* when the owner connected that account (Telegram only this way), otherwise *recorded* with who gave permission and how. Items our own auto-post sent are never imported back, and an imported post is never announced back to its account. Posts go through the shared writer (`lib/community/writePost.ts`, also used by Studio); images are copied to the media host; videos go through the upload path into R2 and Bunny. The web shows "Originally on {network}" beside the post's time (the full date as its tooltip, linking the original) and on imported videos' watch pages, worded like the YouTube import's line. **Follow-up merged** (AlUmmahNow PR #1752): **Cancel** a source's sync (`POST /api/admin/import/sources/:id/cancel`, idempotent; the job stops between items and ends `cancelled`, logged with the admin's name, never a failure: no DLQ, no Errors item, the schedule carries on; Retry or Sync now starts a new run) and **YouTube Takeout matching**: the app lists the export's videos, the queued job `import.takeout-match` matches each to a record waiting for its file (export video id, else an id in the file name, else title + duration), an admin picks the record of an ambiguous file, the app uploads each matched file through its record's own resumable upload, and the same job posts the video (retry, DLQ, Errors page with Retry; search migration `0082_import_takeout.sql`). |
| TA-10 | App: sign-in and shell | AlUmmahNowTools | Auth sign-in (PKCE, loopback), token store per OS, environment picker (QA, stage, production), "This app is for Al Ummah Now staff" for non-staff, shared header controls, en/ar with RTL (#43), owner's staff icon (#44). |
| TA-11 | App: bulk import and the work queue | AlUmmahNowTools | Pick or create a channel; scan a folder; sidecar pickup per video; metadata CSV/JSON; review table; SHA-256 dedupe. **One local work queue** for every step (hash, transcode, transcribe, suggest, upload, attach): per-file and per-step state saved to disk, survives restarts, a parallelism setting (per step: encodes, transcriptions, uploads), pause and resume per item and for all, automatic retry with backoff then *Failed — Retry*, a log per item the admin can open and copy. Resumable TUS uploads on the session admin-api opens: aun-core's `UploadEngine` (0.4.0-rc.3) opens its own uploads through the user's initiate, with tier quotas and limits, so the app speaks TUS itself and resumes from the server's offset. An interrupted TUS create is reconciled with admin-api before another create. Upload contention uses bounded queue retries with backoff and respects server retry hints. When the server has lost the bytes, the queue records one restart from zero in the item log in English or Arabic. Further data loss sends the item to Failed with a reason and Retry. Every client error is reported to the server (Errors page, app `tools`, `POST /api/admin/import/errors`) with the reference the item's log shows. **In review:** the engine in ToolsCore (scan, sidecars, metadata, hashing, TUS, attach, the queue, error reports; Tools PR #50) and the error-report route (AlUmmahNow PR #1733); the Import page is its own visual PR (Tools PR #51): channel search and create, folder scan with a caption-language choice, the review list, and the queue with per-file state, reasons in en/ar, Pause/Resume/Try again/Remove, the log under each row with Copy, and the parallelism setting. Unhandled app errors also go to the Errors page through the import reporter. Destructive actions confirm in an in-app dialog (#46). |
| TA-12 | App: local transcode | AlUmmahNow, AlUmmahNowTools | **Default on.** The app reads the server's ladder and encode settings from admin-api (`GET /api/admin/import/encoding`: rungs, max rates, audio rates, segment and GOP lengths, codecs, the same values the media container uses in `ladder.mjs`), encodes the rungs with ffmpeg and packages HLS with aun-core's `hls_ladder`/`hls_package_mp4`, uploads the original and the finished rungs through the local-encoding contract (`POST /api/videos/:videoId/renditions` … `complete`, Epic 19.3). The server checks them (ladder, codecs, segments, every segment decoded, picture and sound matched against the source at random points) and serves them; on any mismatch it encodes itself and the item shows why. Applies when the channel's delivery target is R2; for a Bunny target, Bunny encodes as today. "Let the server encode" per batch. **In review:** the server side (AlUmmahNow PR #1736): admin-api import routes stage, put (Content-Length required, streamed through, capped at the declared size), complete and cancel the item's renditions, audited, plus `GET /api/admin/import/items/:id/delivery` (target, staging, transcode state and the verdict) and `/encoding?channelId=`. The app (Tools PR #52, visual): Encode and Check steps in the queue; one ffmpeg decode to one MP4 per rung (libx264 first, then the platform's hardware encoder, then OpenH264), packaged by aun-core `HlsPackageMp4`; rung names checked before they name files; sent before the original, resending what the server reports missing; the Check step waits for the transcode without holding a slot and records the verdict (used, or encoded again with its reason and rung, or the transcode failed). A local failure never fails the file: the server encodes it, the item log says why and the Errors page gets a report. Import page (en/ar): "Let the server encode these videos", a note when ffmpeg or an H.264 encoder is missing, an Encodes picker (1–4), the verdict on each row. |
| TA-13 | App: local transcription, translation requests, social sources | AlUmmahNowTools | Speech to text **on the computer** with whisper.cpp through aun-core (already in the desktop builds, D10): Arabic and English, the model downloaded once on first use with a checksum (default `large-v3-turbo`, smaller models selectable), GPU when present (Metal on macOS; Vulkan on Windows and Linux, which covers NVIDIA, AMD and Intel GPUs without shipping a vendor runtime), the CPU automatically otherwise: no GPU, no Vulkan driver, or the GPU unable to load the model or finish a transcript (too little video memory). The app shows which device ran (aun-core `transcription_device()`). The transcript goes up as a caption draft (TA-7). Translation is requested from the server: no local model is good enough for Arabic↔English with a licence we can ship (NLLB is non-commercial). Social sources: list, add and run them (super admin), with sync jobs and their errors. Quran: verse keys only, per [Quran Foundation terms](#quran-foundation-terms-binding-2026-11-21). |
| TA-14 | App: folder watch and approvals on the API | AlUmmahNowTools | FileScanService watch + approvals upload through admin-api; Bunny uploader and DB writes removed; old keys revoked after the first import. **Watching and approvals continue in [TOOLS-FOLDERS](TOOLS-FOLDERS-folder-channel-pairs.md), without the FileScanService and without approvals.** |
| TA-15 | Release flow | AlUmmahNowTools | **Built** ([Tools#56](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/56), [docs/RELEASE.md](https://github.com/Al-Ummah-Now/AlUmmahNowTools/blob/master/docs/RELEASE.md)). A tag `vYYYY.MM.DD` on master (`vYYYY.MM.DD.N`, N ≥ 2, for later releases that day; the US Eastern date, America/New_York, as the videos releases) runs the tests, builds the `net9.0-desktop` app for Windows (per-machine `.msi` + portable `.zip`, win-x64), macOS (`.dmg`, arm64 and x64) and Linux (`.deb` + `.tar.gz`, x64), installs and launches each (demo mode, `TOOLS_SCREENSHOT`) and publishes a GitHub release with `SHA256SUMS.txt`, the third-party licences zip and notes: install table, signing warnings, which server release each page needs (`packaging/SERVER-REQUIREMENTS.md`, updated by every Tools PR that needs a new server route) and the PRs merged since the previous tag. One build serves every environment (the app's picker chooses QA, stage or production). Signing reuses Desktop's `WINDOWS_CERT_*` and Apple's `DEVELOPER_ID_P12`/`ASC_*` secrets and is skipped with a notice while they are missing (none set yet). Published on GitHub Releases like the other native downloads (the source is public; the app is useless without a staff account), not the private channel Admin for Windows uses. **How to release:** see [Release process](../guides/release-process.md#alummahnowtools). |
| TA-16 | Security and repo hygiene | AlUmmahNowTools | SECURITY.md and SHA-pinned actions ([#29](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/29)); CI on .NET 9 with all projects. |
| TA-17 | Suggestions in the importer (local) and one stored format | AlUmmahNow, AlUmmahNowTools | The app makes suggestions **on the computer** from each transcript (sidecar first, else its local transcript): keyword and phrase matching against the server's vocabulary, fetched from admin-api (categories with en/ar names and keywords, tags, scholar names). No local AI model. Where the local match is unsure the admin can ask the server's Suggest (TA-18) for that item, within its cap. The review step shows each suggestion with Accept, Edit and Reject, plus Accept for the batch; nothing is applied until the admin confirms. Suggestions are uploaded and stored with the video in the **shared format** (below), so Studio and admin show them too. Quran: verse keys only, per [Quran Foundation terms](#quran-foundation-terms-binding-2026-11-21). |
| TA-18 | Suggest on the site (Studio and videos admin) | AlUmmahNow | A **Suggest** action on Studio's video edit page (web) and the videos admin's video edit page. Server side: the transcript from the captions pipeline (or uploaded captions), the free vocabulary match first, then Cloudflare Workers AI for what the match can't settle and for title/description in en and ar. A queued job (`video.suggest`, retry/backoff, DLQ, Errors page with Retry, state shown on the page). Results in the shared format; Accept, Edit and Reject per field, never applied by itself. Limits: per user per day by tier (an admin setting), and a **monthly cost cap** (admin setting, default $10) with a usage meter on the admin cost page; at the cap Suggest says it's paused until next month. AI mocked in tests. Visual (Studio and admin UI): held for owner screenshots. Quran: verse keys only, per [Quran Foundation terms](#quran-foundation-terms-binding-2026-11-21). |
| TA-19 | Packaging ffmpeg and speech to text | AlUmmahNowTools | The installers carry an **LGPL** ffmpeg build (no GPL parts, no libx264/x265): H.264 through the system's hardware encoders (VideoToolbox on macOS; Media Foundation, NVENC, QSV or AMF on Windows; VAAPI or NVENC on Linux) and Cisco's OpenH264 (BSD; its binary downloaded on first use, as Cisco's patent licence requires) as the software fallback. whisper.cpp comes inside aun-core (MIT); Whisper models are MIT and downloaded on first use. A licences page in the app lists each with its source. |
| TA-20 | Transcript translation into caption tracks | AlUmmahNow, AlUmmahNowTools | Every transcript is translated into the other site language (ar↔en), and later into any language in the captions pipeline's language list, and stored as a **caption track per language** the viewer picks in the player. Importer: the server's translation caption job (no shippable local model, see TA-13); site edit: the same job from Studio or admin. Each translated track is a **draft until a person publishes it** (review and edit in the caption editor), and published tracks are labelled "Machine translated" / «ترجمة آلية» in the player's caption menu until someone edits them. Quran verses follow AUN-CAPTIONS: verse text is never machine-translated; the verse-synced translation from the channel's Quran Foundation edition is used. **Source (2026-11-22):** the importer uploads a video's sidecar captions (`.ar.srt` …) as the creator's own **published** track, then asks `POST /api/admin/import/items/:id/translations` for the other language; with no draft in that language the server translates the published track (a draft still wins) and each result says `source: "published"` or `"draft"`; `source_missing` only when the language has neither ([AlUmmahNow#1751](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1751), AUN-CAPTIONS TA20-PUBLISHED). Quran: verse keys only, per [Quran Foundation terms](#quran-foundation-terms-binding-2026-11-21). |
| TA-21 | SEO keywords in both languages and search that finds them | AlUmmahNow, AlUmmahNowTools | **Every video gets keywords in Arabic and in English, whatever the spoken language** (owner). From the transcript in its language and from its translation (TA-20), plus title and description, plus the proper English renderings of Islamic terms and names from a shared glossary (below). Suggested with the tags (TA-17/TA-18), stored per language once accepted, then used on that language's page: `<meta name="keywords">`, the watch page's `VideoObject` (`keywords`, `inLanguage`, `transcript`/caption references), the en and ar watch URLs that AUN-SEO already pairs with hreflang, and the search index, so a search in either language finds the video. Search matching uses the existing Arabic normalization (`normalizeArabic`: harakat, alef and hamza forms, taa marbuta, yaa/alef maqsura) plus the glossary's transliteration variants. Quran: verse keys only, per [Quran Foundation terms](#quran-foundation-terms-binding-2026-11-21). |
| TA-22 | In-app update check | AlUmmahNowTools | The app has no update feed yet. On start and daily it reads the repo's latest GitHub release, compares the tag with its own version and shows a quiet "A new version is ready" link (en/ar) to this system's download and the release's server-requirements table; offline or rate-limited shows nothing; can be turned off. Silent self-update only after the packages are signed. [Tools#57](https://github.com/Al-Ummah-Now/AlUmmahNowTools/issues/57). |
| TA-23 | Bilingual title suggestions from captions | AlUmmahNow, AlUmmahNowTools | Tools detects placeholder titles in import metadata and queues suggestions from a short caption excerpt, preferring Arabic, then English. Staff can edit and accept suggestions individually or in bulk. For an imported file matched by channel and SHA-256, saving an accepted update checks that the live title still matches the reviewed placeholder. Studio upload and edit show when caption drafts or tracks are ready and let channel owners and editors request a suggestion within their creator tier and AI limits. Both interfaces require acceptance. [API and Studio PR](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2161), [Tools PR](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/138). |

## Large originals and competing caption files

The importer keeps large videos selected and resumes from the byte offset the server confirms.
With **Encode on this computer** enabled, the app checks the actual packaged rendition sizes
after encoding. The original uploads separately, so the server can verify that the staged
renditions match it. The desktop rendition path applies to R2 delivery. Bunny handles encoding
for channels that deliver through Bunny alone.

R2 ingest stores one object per upload chunk and records a manifest at completion. The media
container reads kept originals over bounded ranges when they are 5 GiB or larger, leaving
scratch disk for renditions and review files. The container has 20 GB of disk and four hours
per attempt. Delivery troubleshooting records processing failures and offers Retry.
[API and media changes](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2159)

When captions resolve to the same language, the importer prefers a filename that names the
language, such as `lecture.ar.vtt` over `lecture.vtt` inferred as Arabic. Equivalent WebVTT,
SRT and SBV cues are kept once. When the cues differ, review names both the file used and the
file left out. [Desktop changes](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/136)

### Caption files named without a language (owner, 2026-12-09)

The folder scan no longer asks for one language for every caption file named without one; the **Caption files with no language in their name** list is gone. A caption file's language comes from, in order:

1. its name (`lecture.ar.srt`);
2. the video's metadata language (`lecture.json`, `lecture.info.json`, the folder's CSV);
3. its text, read on the computer: the first 64 KB at most, UTF-8 or UTF-16, without timings, cue numbers, tags or the WebVTT header. **Arabic** when 80 % or more of the letters are Arabic script with no Urdu or Persian letters (پ چ ژ گ ٹ ڈ ڑ ں ہ ۂ ے, or ی ک used in place of ي ك); **English** when 80 % or more are Latin and at least a fifth of the words are common English words. Under 20 letters, mixed scripts, Urdu, Persian, French, Malay, Turkish and other languages stay **unknown**. No AI and no network.

Review shows a detected language as "Arabic (detected)" / «العربية (مكتشفة)». An unknown file keeps its note, and under it the admin chooses **Arabic**, **English** or **Leave it out** (the default) for that file. A language the video already has is not taken twice: the row says the file stays out. [Tools PR #147](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/147)

## Original publish dates (owner, 2026-12-29)

The owner: a channel needs "to order them based on when they were uploaded on youtube".

- **New imports.** A past publish date sent with a video is when it first came out. It becomes the video's `publishedAt` when the video is public, so every list and app shows the channel's videos in their original order, newest first. Nothing is scheduled and subscribers are not notified. A date ahead still schedules the video. A date before 14 February 2005 is left out with a warning.
- **A date a person set here stays:** the release of a schedule, or a premiere.
- **Videos already imported.** Imports in the videos admin has "Use original dates", for all imports of a channel or for one batch. **Check** changes nothing and lists what would change, what is already right, dates set by a person, and videos with no known date. The change then runs after a confirmation, and can be undone. Dates set by a person are included only when the admin ticks that box (off by default). It is the queued job `import.original-dates`, with retries and an item on the Errors page when it gives up; apply and undo are audited.
- **The same folder again.** The app sends the date for files that are already uploaded, as it does their thumbnails and captions, without uploading them again. A video that has another original date, or a date a person set, keeps it. The row and the log say what became of the date.
- **Channel folders.** The first check and a full recheck also send the date for videos that are on the channel already, including those with only an info file next to them. Regular checks do not. A date is sent once, and again only when the info file has another date. These go straight to the server, a few at a time, and are not in the queue or in the folder's counts. The result says how many were sent and how many could not be; a full recheck tries those again.

Rules and fields: `docs/features/original-publish-dates.md` in AlUmmahNow.

## Suggestions from transcripts (owner, 2026-11-21)

The caption-title follow-up stores a review per video when Studio or the import API generates a suggestion with a video ID. Studio reads the stored pair on open and places each language beside its own title input. The Videos list shows a ready badge only for a reviewable saved pair. Dismiss clears that badge across visits, and saving an accepted suggestion checks that the original placeholder titles still match. [AlUmmahNow#2168](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2168)

Two paths, **one stored format**, nothing applied without a person confirming.

Studio can also apply saved caption titles in one reviewed batch. It previews existing and proposed titles in both languages where available, requires an explicit opt-in for creator-set titles, and queues confirmed replacements without calling a suggestion provider. [Bulk replacement in Studio](AUN-CREATOR-STUDIO-web-creator-studio.md#replacing-suggested-titles-in-bulk)

| | Importer (desktop, TA-17) | Site edit: Studio and videos admin (TA-18) |
|---|---|---|
| Transcript | Sidecar `.srt`/`.vtt`, else the app's local whisper.cpp transcript | Uploaded captions, else the captions pipeline's transcript (Suggest waits for it; it never starts a transcription by itself) |
| Step 1 (free) | Vocabulary match **on the computer** | Vocabulary match in the Worker |
| Step 2 | None locally; the admin may ask the server's Suggest for an item | Workers AI, only for what step 1 can't settle and for title/description |
| Where it runs | The app's work queue | Admin job `video.suggest` (retry, DLQ, Errors page with Retry) |
| Limits | None (the computer pays) | Per user per day by tier; monthly cost cap with a usage meter |

**The vocabulary match**: keywords and phrases against our own vocabulary (the admin-managed categories with their en/ar names and keywords, [AUN-VIDEO-CATEGORIES](AUN-VIDEO-CATEGORIES-admin-managed-categories.md); the channel's and the platform's tags; the scholar names of linked channels; Quran references the caption pipeline finds), scored by frequency and position, language from the caption track. Both paths run the **same matcher**: a pure function in `packages/shared-types` (`suggestFromTranscript`), mirrored in C# for the app and kept identical by shared test fixtures that both test suites run.

**Workers AI** (site path only): one call to Workers AI through the same model chain the caption translation uses (AlUmmahNow [#1398](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1398): DeepSeek V4.1 Flash, falling back to Gemma 4 26B at $0.10 / $0.30 per million input/output tokens; DeepL stays off) with an excerpt of at most about 4,000 tokens and the vocabulary as the allowed answers: about **$0.0005 a video**, so 1,000 Suggest runs a month ≈ $0.50. The monthly cap (default $10) stops runaway use. It is separate from the existing captions budget ($100/month) and inline translation budget ($20/month); like those, a job over the cap waits (`waiting_budget`) and alerts admins instead of failing.

**Stored format** (`video_suggestions` in SEARCH_DB, one row per field): video, field (`tags`, `category`, `topics`, `language`, `speaker`, `title.en`, `title.ar`, `description.en`, `description.ar`), value, source (`vocabulary`, `ai`, `local`), score, state (`pending`, `accepted`, `edited`, `rejected`), who decided and when. The category suggestion also fills the existing "AI suggests, uploader confirms" record ([CHAT-AI-CATEGORIES](CHAT-AI-CATEGORIES-ai-categories.md)), so there is one category suggestion, not two. Accepting writes through the normal video update and is audited.

## Translated caption tracks and bilingual keywords (owner, 2026-11-21)

**Caption tracks.** A video's transcript (sidecar, local or server) is translated into the other site language by the server's translation caption job, and the result is a caption draft for that language. A person publishes it from the caption editor (Studio, admin, or the importer's review step). The player lists a published translated track as "English (auto-translated)" / «العربية (ترجمة آلية)», beside the creator's own track if there is one. More languages later come from the captions pipeline's language list; nothing here is hard-coded to two. Quran verses are never machine-translated: AUN-CAPTIONS puts the verse-synced translation from the channel's Quran Foundation edition in their place, as verse keys rendered at play time (see [Quran Foundation terms](#quran-foundation-terms-binding-2026-11-21)).

**Keywords in both languages.** For every video:

- **Arabic keywords** come from the Arabic transcript (or the Arabic translation of an English one) and the Arabic title and description.
- **English keywords** come from the English transcript (or the translation of an Arabic one), the English title and description, and the glossary's English renderings of the Islamic terms and names the Arabic side found (e.g. «صلاة» → *salah, salat, prayer*; «ابن تيمية» → *Ibn Taymiyyah, Ibn Taymiya*).
- Extraction is the same vocabulary matcher (keyphrases scored by frequency and position, stop words removed per language); on the site path Workers AI may add keyphrases the matcher missed, within the Suggest cap.
- Both sets are **suggestions** next to the tags, accepted per keyword or all at once, and stored per language (`video_keywords`: video, language, keyword, source, state).

**Where accepted keywords go** (following [AUN-SEO](AUN-SEO-search-visibility.md)'s rules: each language self-canonical at `/{l}/video/{id}`, reciprocal hreflang with x-default English, JSON-LD values in the page's language, no transliteration inside JSON-LD text fields):

| Place | English page `/en/video/{id}` | Arabic page `/ar/video/{id}` |
|---|---|---|
| `<meta name="keywords">` | English set | Arabic set |
| `VideoObject.keywords` | English set | Arabic set |
| `VideoObject.inLanguage` | the spoken language | the spoken language |
| `VideoObject` caption references | `subjectOf` each published caption track's WebVTT URL with its language | same |
| Search index | both sets on the video's search row, so either language finds it | |

**Shared glossary** (`packages/shared-types/src/search/glossary.ts`): Islamic terms and names with the Arabic form, the preferred English rendering and common transliteration variants (*Qur'an, Quran, Koran*; *hadith, hadeeth*; *Ramadan, Ramadhan*). Search expands a query through it in both directions after `normalizeArabic` and lower-casing, so «رمضان», *Ramadhan* and *ramadan* find the same videos. The glossary is reviewed data in the repo (a PR changes it), seeded from the terms the Quran index and the category vocabulary already hold.

## Quran Foundation terms (binding, 2026-11-21)

Quran Foundation's reply binds every story here (importer and site): captions, transcripts, transcript translations, suggestions, keywords, the search index, SEO meta and JSON-LD, and exports.

- **Never store Quran text or its translation with a video.** Persistent stores hold only **verse keys** (e.g. `2:255`) and our own timestamps. Text and translation are rendered at play or view time by our backend, from the Content API or a Content Sync copy re-synced at least every 7 days. Any other copy of Quran Foundation text expires within 7 days.
- **Importer, local transcription (TA-13):** Quran spans in a local transcript become verse-key references in the app **before anything is saved to disk or uploaded**. The app matches against the verse index the server serves to it (built from Content Sync, served through admin-api); it holds no Quran Foundation credentials and calls no Quran Foundation API itself.
- **Translation (TA-7, TA-20):** never touches Quran spans. The translated track carries the same verse keys; the edition is chosen per channel and rendered at play time.
- **Suggestions and keywords (TA-17, TA-18, TA-21):** may name the surah or topic in our own words (*Ayat al-Kursi*, «آية الكرسي», *Surah al-Kahf*), never reproduce verse text. The matcher drops Quran spans before scoring; Workers AI never receives them.
- **Attribution** wherever Quran text shows (player captions, transcript view): the short credit "Source: Quran Foundation" / «المصدر: مؤسسة القرآن», linked to https://quran.foundation/ (QF 2026-11-23). The full line, "Quran data provided by Quran Foundation (https://quran.foundation/)", with each edition's name, is on the web Credits page and inside downloaded files ([QF1](decisions.md#qf1-quran-foundation-content-use)).
- Rate limits: on 429, back off and honour `Retry-After` (server side only).
- The QF-COMPLY work audits and fixes the existing stores; these stories build on its results (its verse-key caption format and render path), not a second copy.

## Local work in the app

| Step | Runs on | Server's part |
|---|---|---|
| Hash (SHA-256) and dedupe | Computer | Answers "already imported?" for the channel. A file whose video was deleted counts as not imported, also while that video can still be restored: it becomes a new video, and restoring the old one leaves both |
| Transcode to our ladder | Computer (ffmpeg, LGPL build; aun-core HLS packaging), settings read from the server | Verifies every rung against the source; encodes only on mismatch or when asked |
| Transcribe (ar, en) | Computer (whisper.cpp in aun-core, GPU when present); Quran spans become verse keys before saving | Quran layer checks the keys on the uploaded transcript (no caption minutes); text rendered at play time |
| Translate | Server (caption job) | Workers AI within the caption budget |
| Suggest | Computer (vocabulary match) | Stores them; Suggest on request (TA-18) |
| Upload | Computer (aun-core TUS, resumable) | Normal ingest |

The app's work queue keeps every item's state on disk, so quitting, a crash or a reboot loses nothing: on the next start each item continues from its last finished step and each upload from its last byte.

### Pausing the queue (owner, 2026-12-17)

The queue offers two ways to stop work. Since 2026-12-31 both are on the [Queue page](#the-queue-page-owner-2026-12-31) and act on what is chosen there:

- **Pause new uploads** (the same as "stop after the current files"): files that have started keep going until they finish every step. Files that have not started stay in the queue as **Waiting: new uploads are paused**, counted as "on hold". They are not failed or removed. Files added while it is on wait too. The button then reads **Resume new uploads** and is outlined in the accent colour to show it is on, and the waiting files start in their queue order. The switch is saved with the queue, so quitting and starting again keeps it on and keeps every file. Held files do not count as active work when quitting.
- **Pause (n)**: the unfinished videos that are shown stop at once, including running steps; n is how many. **Resume (n)** goes on from each video's step. With nothing chosen that is the whole queue, and videos added later are paused too until they are resumed. Resuming one channel or source of a paused queue also lets its later videos run, while the others stay paused; Import says so when what is sent to a channel would arrive paused. Neither turns Pause new uploads off: after Resume, videos that had not started still wait for Resume new uploads.

[Tools PR #178](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/178)

### The Queue page (owner, 2026-12-31)

Owner: "the queue should be separate from import, meaning when you import you send to queue"; "the import should also show the channel set for that video when it was meant to be uploaded"; "and you can control the queue by channel and source". [Tools PR #240](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/240), in review.

**Import sends, Queue shows.** Import is for choosing a channel, a folder and its videos. The send button puts them in the queue and says how many went and to which channel, with a link that opens the queue on that channel's videos added by hand. The channel and the other choices then stay; the folder is emptied. Queue has its own entry in the menu, with the number of videos that need somebody beside it. Every link to the queue (dashboard, Channel folders, Settings, the guide) opens this page.

**Whose video it is.** Every row names the channel the video goes to, and whether it was added by hand or came from its channel folder. The channel is settled when the video is sent and never follows what is chosen on Import later. One channel has one name everywhere: the newest the app knows. For a file that an older version saved with the channel's id alone, the name is asked from the server; when it can't be had, the row says "Channel name not available". Channels that share a name have their @handle after it, or their id when they have no handle.

**By channel and by source.** Two choices at the top work together: a channel, and where the videos come from (everywhere, added by hand, or one channel folder). They show once there is more than one channel, a channel folder, or something paused. The list, every count and every button are then about those videos alone, and a line above the buttons says which and how many, with the path when a folder is chosen. Only Pause new uploads is about more: every group and videos added later, which a second line says. A chosen channel whose last video leaves the queue stays chosen and shows none; the page never widens the choice by itself. Removing asks first, with each channel and its number.

**Pausing one channel or source.**

| Paused | Waits | Kept |
|---|---|---|
| The whole queue | Everything that has not started uploading | With the queue |
| A channel, what was added by hand, or what was added by hand for one channel | Only those videos, also ones added later | With the queue, also while it has none of them |
| A channel folder | The whole folder, its checks too: the same pause as on the Channel folders page | With the folder |

- A video waits while anything that covers it is paused, and its row says which. Ending one pause leaves the others.
- Pausing one never stops, slows or reorders another's work. An upload that has begun finishes.
- The pause of what is chosen, the whole queue included, ends with **Resume new uploads** in the bar. Every other pause stands at the top of the page with the number of videos waiting and its own **Resume**. When the queue is empty there is no bar, and all of them stand at the top. Import says so before videos are sent to a channel that is paused.
- A queue saved by an earlier version opens with every file, its order, its progress and its pauses as they were.
- There is no order of its own for each channel: the queue stays in the order files were added.

### A stopped encode continues (owner, 2026-12-31)

Owner: "encoding restarts from 0%?". An encode on this computer that is stopped by a pause, closing or updating the app, a crash or a power cut continues close to where it was. [Tools PR #243](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/243), merged; ships in the next importer release.

- **How.** The video is encoded in parts that begin with a keyframe, and the parts are joined without encoding them again. The sound is always made in one piece from the whole file, so it has no joins: beside the pictures, or after them if the encode was stopped. A stop costs at most about one part: 10 to 30 seconds of the video, by its length.
- **What is checked.** A part is used only when its bytes, its frames and their times are those that were encoded. The continued run must read the same pictures where it begins, up to one that changes. The joined file is checked frame by frame. A continued encode is also held against the file itself: if the file shows pictures for more than half a second that the encode lacks, it begins again from 0%. The new encode is made in parts again and can be stopped and continued. If the file was already read from its start, or pictures are missing a second time, it is made in one go instead. Pictures that one go would not show either are no loss: those that were trimmed away in an editor but are still stored in the file, and those in a damaged file that can't be decoded.
- **Read from the start.** Only MP4, MOV, MKV and WebM are searched for the place to continue. Other formats (a broadcast recording in MPEG-TS, AVI) and files whose clock goes back are read again from their start, and only the missing part is encoded. The same goes for a still picture that could be in several places.
- **It starts again from 0%** when the file, the settings, the encoder or the ffmpeg version changed, when what was kept can't be proven right, or when ffmpeg is older than 5.1. The video's line and its log say why.
- **Room on the disk.** The space check asks for the same room as before and counts kept parts as room already taken. The parts of a paused or failed file stay on the disk until it is finished, removed or left to the server.
- **An older app version** that opens the queue deletes the parts and encodes from the start.
- Not tested: NVENC, Quick Sync, AMF and VA-API.

## Social import: what we import, and how we stay within each platform's terms

Imports only go **into a channel whose owner authorized the source**: the owner connected the account themselves (Studio → Social connections or the YouTube import's Google consent), or a super admin recorded the owner's written permission (who, when, and a note), which is audited. Nothing is scraped from web pages.

| Platform | Path | Notes |
|---|---|---|
| YouTube | YouTube Data API with the channel owner's consent (reuses [AUN-YT-IMPORT](AUN-YT-IMPORT-move-from-youtube.md)) for metadata, thumbnails, captions and new-video detection; the **files** come from the owner's Google Takeout export, which the app picks up from a watched folder and matches by video id | YouTube's terms forbid downloading from youtube.com, and the API has no file endpoint. No yt-dlp, ever. |
| Telegram public channel | Bot API: our bot added to the channel by a channel admin (the SOC-1 one-time code); new posts arrive by webhook or `getUpdates` | Videos over the Bot API's 20 MB download limit are listed as "too large for Telegram's bot API" and need the file dropped into the app. |
| Bluesky | Public AT Protocol API (`app.bsky.feed.getAuthorFeed`, video blobs) | Open protocol; the account owner's authorization still required. |
| Mastodon | The server's public API (`/api/v1/accounts/:id/statuses`, media attachments) | Per-instance terms apply; owner authorization required. |
| RSS, Atom and podcast feeds | The feed and its enclosures | Feeds are published for syndication. |
| X | Not imported | Reading posts through the X API is paid per request; high per-request cost ([O1](decisions.md#o1-cost-conscious-design)). |
| Facebook, Instagram, Threads | Not imported | No Meta integration ([SM-6](decisions.md#sm-6-register-a-business-for-meta)). |
| TikTok | Not imported | No API returns the video file. |

### How imported items reach the scholar page (owner, 2026-11-21)

A scholar page has no store of its own: it shows the **community posts of the scholar's channel** (CMS `/scholars/:slug` reads them through api-videos). So every imported social item becomes a **community post on that channel**, created through the same post code as Studio (`endpoints/community/create-post.ts`, PostV2 kinds), with the server's normal post rules and moderation: the text scan (`scanInBackground`), the image gate and image scan (`imageGate`, `queueImageScan`) and, in production, review.

| Source item | What is created |
|---|---|
| Text | A `text` post |
| Image(s) | An `image` post; the images are copied to the platform media host first, as any post image |
| Link | A `link` post |
| Video | The file goes through the channel's normal video upload (the TA-5 path: processing, transcode, review, categories), then a `video` post points at the new video |

- **Source link and time.** Every post keeps the original's URL and its original publish time ("First posted on Telegram, 12 Nov 2026"); an imported video keeps them on the video too.
- **No duplicates on re-sync.** Each source item is recorded once (unique on source + item id) with the post and video it produced. A re-sync skips it, and a retried job reuses the same post and the same video (`initiateOnce`).
- **Author.** The post is the channel's, as if the owner had posted it; the audit row names the admin and the source.
- An item the moderation scan holds stays held, exactly as a post written in Studio.

## Running cost

None when idle: no messages in the queues; one hourly cron tick in api-videos finds due sources (a single D1 query). Per import, with local-first processing: storage of the original and the uploaded renditions, one verification run in the media container per video instead of a full encode, no caption minutes for local transcripts, translation within the caption budget, and no AI for importer suggestions. Site Suggest: about $0.0005 a run, capped monthly (default $10).

## Decisions and constraints

- [O1](decisions.md#o1-cost-conscious-design): Cost-conscious design (decided)
- [O47](decisions.md#o47-uploads-are-open-to-every-account): every account can upload within its creator tier; this admin path is for staff and audited
- [O26](decisions.md#o26-always-async-with-admin-visible-errors): Always async, failures on the admin Errors page
- [TP-D6](decisions.md#tp-d6-renditions-are-not-capped-by-the-size-of-the-source): Best quality: renditions are not capped by the size of the source, here or on the server
- [SM-6](decisions.md#sm-6-register-a-business-for-meta): No Meta
- UI is bilingual en/ar with RTL, light and dark.
- Quran Foundation terms (2026-11-21): verse keys only in every store, text rendered live, no Quran Foundation access from the app ([above](#quran-foundation-terms-binding-2026-11-21)).

## Status evidence

- Spec: this page.
- TA-3 to TA-7: AlUmmahNow PRs #1715, #1719, #1720 (merged). TA-10: Tools PR #49 (merged 2026-11-21).
- TA-11: Tools PR #50 (engine) and AlUmmahNow PR #1733 (error reports) merged 2026-11-22; #1733 is live in production (release v2026.11.22, server side). Tools PR #51 (Import page) merged 2026-11-22.
- TA-12: AlUmmahNow PR #1736 (renditions through admin-api) merged 2026-11-22 and live in production (release v2026.11.22, server side). Tools PR #52 (local encode) merged 2026-11-22.
- TA-8: AlUmmahNow PR #1738 (Imports view, job log, Cancel) merged 2026-11-22.
- TA-6 and TA-8 caption follow-up. The queued job attaches each caption language independently and continues with the playlist, chapters, thumbnail and schedule. Imports shows each failed language and its reason. Retry resumes the unfinished work using the staged files. [AlUmmahNow#2498](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2498)
- TA-9: AlUmmahNow PR #1741 (social import sources, scheduled sync, origin line on posts) and #1752 (Cancel a sync, YouTube Takeout file matching and upload) merged and shipped in `v2026.11.24`.
- TA-13 social sources: AlUmmahNowTools PR #54 (sources, sync jobs with Cancel and Try again, items, and the YouTube Takeout match step) merged 2026-11-24.
- TA-13: AlUmmahNow PR #1745 (the Quran verse index served to the app through admin-api, `GET /api/admin/import/quran-index`, private and never cached) merged 2026-11-22. AlUmmahNowCore PR #52 (whisper on the GPU, Metal and Vulkan, CPU fallback) merged and released as 0.4.0-rc.4. AlUmmahNowTools PR #53 merged 2026-11-22: the Transcribe step runs after upload, one at a time (model downloaded once with its checksum, `large-v3-turbo` by default, four smaller ones selectable, GPU or CPU shown); Quran spans go up as verse references only; the transcript becomes the caption draft; the Translate step asks the server for the other site language when the batch chose "Ask the server to translate the captions", from the transcript's draft or, for a video with its own caption files, from their published track (TA-20). Social sources (super admin): AlUmmahNowTools PR #54, after AlUmmahNow #1741.
- TA-20: AlUmmahNow PR #1751 (translate from the published track when the language has no draft, e.g. imported sidecars; per-result `source`) merged 2026-11-22.
- TA-15: Tools PR #56 (release pipeline, docs/RELEASE.md); first release tag after it merges. TA-22 filed as Tools #57.
- Linear: epic [AUN-571](https://linear.app/hamzalabs/issue/AUN-571), stories TA-1…TA-16 = AUN-572…AUN-587, TA-17 = AUN-588, TA-18 = AUN-589, TA-19 = AUN-590, TA-20 = AUN-591, TA-21 = AUN-592.

## Sources

- Owner's requirements, 2026-11-21 (relayed by the orchestrator).
- [AlUmmahNowTools](https://github.com/Al-Ummah-Now/AlUmmahNowTools) master; [TOOLS-IMPORTER](TOOLS-IMPORTER-tools-visual-importer-roadmap.md); [AUN-ADMIN-NATIVE](AUN-ADMIN-NATIVE-native-admin-app.md); [AUN-YT-IMPORT](AUN-YT-IMPORT-move-from-youtube.md); [AUN-SOCIAL](AUN-SOCIAL-social-media-management.md); [AUN-CAPTIONS](AUN-CAPTIONS-transcription-translation.md); AlUmmahNow `docs/specs/TRANSCRIPTION-TRANSLATION.md`; reused contracts AlUmmahNow [#1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386) (on-device captions, pre-encoded renditions), [#1398](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1398) (translation, budgets), [#1401](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1401) (transcript search).
- Quran Foundation's reply on content terms, 2026-11-21 (relayed by the orchestrator).

## Tools update controls

In Tools, open Settings → Updates to see the installed version, last successful check, and update status. Automatic updates are on by default. Turn them off to choose when to update. Pause all and restart saves the queue and waits for active import steps to stop so you can resume imports after restarting. [Tools PR #122](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/122)

## Encoding and speech settings in one place (owner, 2026-12-31)

The owner asked why "Encoding and speech settings" on Channel folders opened Import. Those choices always applied to the whole app but could only be changed on the Import page. [Tools PR #236](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/236), released in [`v2026.12.31.2`](https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/tag/v2026.12.31.2), moves them to Settings:

- **Encoding**: on this computer or on the server, how many at the same time, and hardware encoding.
- **Speech to text**: the model, its size, whether it is on this computer, and whether it runs on the graphics card.
- **At the same time**: how many files are checked, uploaded and given their captions together.

Import and Channel folders show what is chosen in one line, with a link that opens the exact card. The cards link back. Each choice is stored once, where it was before, so existing choices stay. What belongs to one import or one folder stays there: whether to transcribe, the spoken language, and the translation. Settings apply at once, so the page has no Save.

## The guide in the app (owner, 2026-12-31)

Owner: "there should be full guide in app for all features and settings". The app has a **Guide** page, in English and Arabic, that works offline ([Tools PR #236](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/236), released in [`v2026.12.31.2`](https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/tag/v2026.12.31.2)).

- It covers every page, setting, state and message: what it does, when to use it, the steps, what each choice means and its default, and what to do about each message. It starts with how Import differs from Channel folders.
- Search works in both languages, and also finds the exact words of a message.
- A question mark beside each page and card title opens the guide at that part, and each topic links to the page or card it describes. The sign-in screens link to it as well.
- It is kept complete by tests: a page, setting, or folder or queue state without an entry fails the build, as does a link that leads nowhere or a text in one language only. How to write an entry: `docs/GUIDE.md` in the repo.
