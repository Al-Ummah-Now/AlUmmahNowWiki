[← Epics](README.md) · [Decisions](decisions.md#aun-duplicates) · [Product rules](../guides/product-rules.md)

# Find and remove duplicates in Studio, web and apps

| | |
|---|---|
| **ID** | `AUN-DUPLICATES` |
| **Status** | In progress |
| **Linear** | [AUN-916](https://linear.app/hamzalabs/issue/AUN-916) |
| **Last updated** | 2026-12-12 |
| **Owning repos** | Videos monorepo, Core, Desktop, Android, Apple |
| **Switch** | `duplicates`, initially off, entitled for every creator and signed-in viewer |

## Scope and evidence

Studio lists candidates within each channel the signed-in creator can manage. An all-channels view aggregates those results while keeping groups channel-local. Staff see all channels in videos admin, including a separate cross-channel review filter. Cross-channel findings allow comparison and dismissal only. Playlist cleanup works on managed channel playlists and on the signed-in viewer's personal playlists and Watch later. Saved stores community posts under unique database keys, so it has no duplicate video entries or cleanup action. Counts use the stored collection order.

On native viewers, open **Manage playlists** to choose an owned personal playlist or Watch later and use **Remove duplicates** there when the account has the feature. This applies to compact, expanded, desktop, and TV viewers. Studio continues to expose its own Duplicates tool.

| Confidence | Rule | English / Arabic |
|---|---|---|
| Exact | Same SHA-256 over the complete original bytes, or identical verified provider and video ID from an import | Exact / مطابق |
| Likely | Same existing upload claim key within its channel and uploader, or duration within one second and a matching or near-matching normalized title in either language | Likely / مرجّح |
| Possible | Duration within one second and matching perceptual thumbnail, sampled keyframes or same-version rendition digest | Possible / محتمل |

For title matching, normalize with Unicode NFKC, case fold, remove Arabic diacritics and tatweel, replace punctuation with spaces and collapse whitespace. Compare titles with equal nonempty normalized strings or character trigram Sørensen–Dice similarity of at least 0.85, with at least eight normalized characters in each title for fuzzy comparisons. Perceptual matching uses 64-bit difference hashes with Hamming distance at most six, from thumbnails or corresponding keyframes at 25%, 50% and 75% of playback. Require at least two matching corresponding sampled keyframes for keyframe evidence. Exclude missing duration for duration-based matches. Prefer the strongest evidence. Near matches are pairwise and never transitive, so a group may overlap another suggestion. Require direct evidence from each selected removal to its keeper. Use random or server-keyed opaque group IDs independently for Studio channel, admin channel and admin cross-channel scopes. A revision changes with membership, evidence or eligibility.

Only active, ready videos are eligible, including ready legacy records with no upload status, and ready private, draft and scheduled videos readable by the caller. Require ordinary channel access. Exclude internal records, unfinished or abandoned uploads, deletion and suspension holds, hidden or removed records, review-held records and removed or suspended channels. Banned and pending-deletion accounts cannot use duplicate management. Recheck all of these on every action and at job execution.

| Operation | Owner and channel admin | Editor | Moderator |
|---|---|---|---|
| Groups list/detail and video trash | `video.view_private` | `video.view_private` | No access |
| Keep, dismiss, scan | `video.edit` | `video.edit` | No access |
| Group remove and restore | `video.delete` | Own uploads only through `canOnVideo` and `canDeleteVideo` | No access |
| Bulk preview and remove | `video.delete` | No access | No access |
| Channel playlist list and remove | `playlist.manage` | `playlist.manage` | No access |
| Job result | Requesting actor with the originating read or action capability | Same, including the own-upload restriction | No access |

Resolve channel scope and enforce capabilities from live records in every route and queued mutation. Duplicate routes bypass the active-channel header middleware because their channel scope is resolved from the requested resource. A signed-in viewer can manage their own personal and Watch later collections without a channel role.

Compute new original SHA-256 on the trusted media ingest path via bounded streaming, independently of the client fingerprint. A queued backfill walks indexed channel and video IDs with checkpoints and fetches authorized stored originals. Where the original is unavailable, hash available renditions under a representation/version key, and use those digests for possible evidence only alongside duration. Use trusted stored thumbnails or decoded keyframes for perceptual evidence. Skip unavailable representations with a recorded coverage reason and retry transient failures. Existing verified YouTube video IDs contribute immediately from Move from YouTube and Takeout records. A social import's feed ID identifies a source account, so only a provider-qualified item ID recorded by the trusted importer can supply exact evidence. An admin-provided `sourceSha256` is a claim until the ingest process verifies it from bytes. Retain the existing upload claim key for legacy fingerprint comparisons. Its scope includes channel, uploader and file metadata, so it provides no evidence across channels or renamed files. No request or Worker buffers an entire video. Use indexed exact keys, duration buckets and bounded candidate pages. Keep hashes, private evidence and provider infrastructure details out of public responses and logs.

Existing code includes `apps/api-videos/src/lib/uploads/initiateOnce.ts` and the single and batch initiate endpoints for unfinished claims, `lib/importSources/` for imports, `lib/videoTrash.ts` and `lib/admin/deletions.ts` for existing recoverable deletes, `lib/admin/service.ts` for purge and claim release, and `lib/privacy/erase-media.ts` for erasure. Preserve upload-claim semantics and the existing erase path.

## Review, remove and restore

Show the last successful scan and a Scan now action. Each group offers a confidence label, a comparison and a suggested keeper. Dismissal is permanent for the directly matched pairs in that revision and scoped to the channel or staff review view. Rank public videos first. Within public videos choose the oldest publication date, then the most views, then the presence of captions. Among nonpublic videos choose most views, then captions, then oldest upload. Break remaining ties by lexicographic ID. Compare thumbnail, both localized titles, duration, source size, views, upload date, caption languages and playlist memberships. Unknown metadata appears as unavailable. Keep this one pins the chosen member to the current group revision. Not duplicates remembers only directly matched pairs listed in `matches` for the displayed revision, scoped independently to Studio channel, admin channel or admin cross-channel review, across rescans. Newly encountered pairs remain eligible.

Remove explicitly selected videos after an in-app confirmation. Bulk removal offers a server-generated count and keeps one suggested or pinned video per exact group. The preview expires after ten minutes. Zero matches return zero counts, null `previewId` and null `expiresAt`. Disable the submit action. Preview reserves a deterministic, non-overlapping set of selections with revision checks. Each selected member needs direct exact evidence to its keeper and an audience the keeper covers. Never include cross-channel, dismissed, fuzzy-only or ineligible selections.

Before mutations acquire transactional, expiring D1 leases for every selected video and keeper, in ID order. Ordinary delete, visibility changes, moves, permanent delete and duplicate operations must honor the same fencing. Recheck permissions, moderation, live revision, keeper visibility and audience immediately before the conditional soft-delete and redirect commit. The audience order is public, unlisted, private from widest to narrowest, with released/playable state checked separately. Preserve keeper counters and leave removed-video comments and engagement attached to the original in trash. Set `isDeleted` so the ordinary new-download route refuses the video and Downloads sync returns unavailable. Preserve the original and renditions throughout recoverable trash. Duplicate soft removal never calls `revokeVideoDownloads` or `purgeVideoRenditions`.

Transfer membership only within the removed video's own channel playlists. Keep the existing keeper occurrence when present, or replace the removed occurrence in place. For automatically ordered playlists copy the added timestamp when absent and recalculate through `persistAutoOrder`. Replace and journal a matching cover pointer. Channel sections and other users' collections remain untouched. Copy chapters only if the keeper lacks both explicit and effective description chapters. Copy captions only when the keeper has none. Write subtitle files under the keeper's ID, rewrite URLs and update the keeper's subtitle metadata. Journal object hashes and revisions before execution, persist progress, use conditional writes and compensate partial failures.

Queue restore as a job. Verify that the removed video is still restorable and clear its redirect and deletion state under a fenced lease. Restore succeeds if the keeper is deleted, purged or changed. Reverse the operation's playlist and metadata mutations only when the affected records still exist and still match the journal. Ordinary restores also execute the reversal. Studio removals use `ownerDeletion` and can be restored with creator delete permission. Admin removals use `adminDeletion` and staff restore. Return `deleted_by_admin` for a caller who can read the deletion but is barred from restoring it. Follow the Platform Retention window (default 30 days, configurable) in the existing admin deletion registry, including its stored promises. Expiry and a started purge return `restore_window_expired`; a previously restored video returns `not_deleted`. Reuse the purge worker and its normal upload-claim release. An explicit early purge, moderation or privacy erasure removes the related redirect and journal.

While a public duplicate is recoverable, its watch URL and existing short links return `307` with `Cache-Control: no-store`. Once scheduled retention purge completes, return `301` while the terminal keeper stays public and eligible. Recheck the original public/readiness snapshot and current keeper eligibility and suppress redirects to unlisted, private, removed, restricted or otherwise unplayable keepers. Bounded chain resolution rejects loops. Ordinary delete, moderation and erasure of a keeper invalidate inbound redirects. Restore and remove do not depend on edge invalidation arriving on time, because duplicate lookups bypass caches. Keep redirect mappings required for scheduled-purge aliases and remove other journal data when it is no longer recoverable.

Web watch and Shorts routes and the short-links worker use anonymous, rate-limited `GET /api/v1/duplicates/resolve/{videoId}`, returning `{success:true,data:{targetId,format:"video"|"short",permanent}}` with no-store on a verified alias and `404 not_found` otherwise. Preserve the language path and safe `t` and `list` query values. Short links must check this resolver before using a cached video destination and set no-store on ordinary video short-link redirects so browsers consult the worker on later clicks. Existing video-information and playback routes retain the established 404 or 410 semantics for old clients.

Playlist cleanup groups repeated occurrences of the same video ID. The backing arrays normally enforce uniqueness, though legacy records can contain repeated IDs. Return one opaque collection revision tied to the ordered array and the collection's live write version. Each occurrence gets an opaque position-bound ID for that revision. Use a conditional collection write, and return `stale_revision` when a concurrent edit changes the collection. Keep the earliest occurrence by default. Removing extra occurrences preserves the surviving order and affects only that collection. Use null for per-occurrence timestamps the collection never stored. Mask inaccessible video metadata and return `available:false` for entries the caller can manage but cannot play.

## Data and jobs

Store indexed media evidence by video ID and channel, scoped groups and revisions, pair dismissals, scan checkpoints, permission-bound jobs and idempotency records, and a removal journal with redirect mapping by removed video ID. Keep cached counts and active jobs in the same scope as their results. Page each index by stable keys. Apply video deletion and privacy erasure to the evidence, dismissals, journal and redirect records they affect.

Use the existing admin-jobs queue for incremental scans following completed upload/import and metadata changes, manual scans, backfill, removal and restore. Schedule checkpointed reconciliation for missed events. Persist requests before publishing, use deterministic idempotency keys and replay-safe job steps, and recheck access at execution. Retry with backoff. Send exhausted attempts to a DLQ with the job state, sanitized reason and correlated logs in videos admin › Errors. Retry resumes the same operation. Backfill and scheduled reconciliation use `duplicates.scan`. Use admin job kinds `duplicates.scan`, `duplicates.remove`, `duplicates.bulk-remove`, `duplicates.playlist-remove` and `duplicates.restore`. Use the existing admin job detail, logs and Errors retry flows. Park scan and removal work at a durable step boundary while the switch is off. Finish an in-flight mutation step safely before parking. Restore and scheduled purge remain available through ordinary trash paths while off. Duplicate management routes stay hidden and return `feature_off`. The anonymous redirect resolver is exempt so existing aliases keep working.

Costs scale with bytes read at ingest/backfill and indexed candidates at scan time. For a planning example, 100,000 videos at 100 MB are 10 TB of original reads once; at four frames per video, the same backfill decodes up to 400,000 sampled frames. A single manual scan reuses stored evidence. Each video short-link click checks the indexed redirect resolver. Alias resolution reads the terminal keeper and follows a bounded number of indexed hops when necessary. Use existing storage and processing infrastructure. Meter bytes, CPU time, index writes and queue attempts before ramping the backfill. Avoid processing or disclosing another creator's private material in Studio. Staff access and all data changes are audited.

## API contract

Authenticated Studio and viewer routes are relative to `/api/v1` on api-videos. Register them with Chanfana, bump `CONTRACT_VERSION`, and export the same wire models from shared-types. Clients use the existing bearer or web session mechanism and send `X-App-Locale: en|ar`. Read `duplicates` for signed-in personal library access and `studioDuplicates` for Studio. With a channel parameter, `studioDuplicates` requires the relevant channel video or playlist capability. Without a channel parameter, it requires that capability on at least one managed channel. Both keys follow the same master switch. Omit the `channelId` HTTP header on duplicate routes. The worker ignores that header for these paths, authorizing the query, JSON or requested resource directly. An unreadable channel in the query, JSON or resource returns `404 not_found`. The public API accepts no admin scope selector.

Videos admin uses the same relative group, bulk, scan, jobs and trash paths under admin-api `/api/content/duplicates` (remove the duplicate prefix in the table). That layer enforces `videos:manage` for read, scan, keep and dismissal, and `content:delete` in addition for removals and restores, including preview. It authorizes staff at enqueue and again on each explicit Retry, following the existing admin-jobs boundary. It forwards `Idempotency-Key` through `callVideos` over the authenticated binding to api-videos `/internal/admin/duplicates`. Both admin layers use `{success:true,result}`, and the public admin layer returns 202 on job-creating routes. Mutations write one normal `site_settings_log` audit entry under content kind `duplicates`, keyed by actor, action, resource and idempotency key, with an atomic reservation to prevent duplicate audit rows on replay. Register all five job kinds and their permissions in `ADMIN_JOB_PERMISSIONS` with target kind `duplicates`. Scan and playlist cleanup jobs require `videos:manage` for staff retry. Remove, bulk remove and restore jobs require both permissions. `Job.id` equals `AdminJob.id`; existing admin job detail, logs and Errors Retry use that ID. A cross-channel group permits comparison and dismissal only. Keep and remove on a visible cross-channel group return 403 `forbidden`.

| Method and path | Input | Success `data` |
|---|---|---|
| GET `/duplicates/resolve/{videoId}` | Anonymous, independently rate-limited and `no-store`; register in `ANONYMOUS_API_PATHS` | `{targetId, format: "video"|"short", permanent: boolean}` |
| GET `/duplicates/groups` | channelId?, confidence?, cursor?, limit?; admin only crossChannel? | `{items: GroupSummary[], nextCursor, lastScannedAt, activeJobs: Job[], canBulkRemove: boolean}` |
| GET `/duplicates/groups/{groupId}` | — | `Group` |
| POST `/duplicates/groups/{groupId}/keep` | `{revision, keeperId: string|null}` | `Group` |
| POST `/duplicates/groups/{groupId}/dismiss` | `{revision}` | `{groupId}` |
| POST `/duplicates/groups/{groupId}/remove` | `{revision, keeperId, removeIds}` | `Job` (202) |
| POST `/duplicates/bulk/preview` | `{channelId?}` | `{previewId: string|null, groupCount, videoCount, expiresAt: string|null}` |
| POST `/duplicates/bulk/remove` | `{previewId}` | `Job` (202) |
| POST `/duplicates/scans` | `{channelId?}` | `Job` (202) |
| GET `/duplicates/jobs/{jobId}` | — | `Job` |
| GET `/duplicates/trash` | channelId?, cursor?, limit? | `{items: TrashItem[], nextCursor, activeJobs: Job[]}` |
| POST `/duplicates/trash/{videoId}/restore` | empty object | `Job` (202) |
| GET `/duplicates/playlists/{collectionType}/{collectionId}/entries` | cursor?, limit? | `{items: PlaylistGroup[], revision, nextCursor, activeJobs: Job[]}` |
| POST `/duplicates/playlists/{collectionType}/{collectionId}/remove` | `{revision, groups: [{videoId, keeperEntryId, removeEntryIds}]}` | `Job` (202) |

Inputs on GET are query parameters. Inputs on POST are JSON unless otherwise stated. Use `{success:true,data}` for success. Timestamps are RFC 3339 UTC strings. IDs, revisions and cursors are opaque nonempty strings. Lists default to 25 and accept limits from 1 to 100. `nextCursor` and `lastScannedAt` are nullable. Filtered pages may be short or empty with a non-null cursor. Follow cursors until null. Accept one confidence value. Admin-only `crossChannel=true` selects cross-channel flags, and false or omission selects same-channel matches. Studio rejects the parameter with 400. An omitted channel ID means all channels the caller can access for that operation. Bulk preview with no channel selects only owner and channel-admin channels in Studio. A creator with no eligible channels receives a zero-match preview. An explicit readable channel where the caller is only an editor returns 403. Studio trash omits staff deletions and any entries the caller cannot restore, including another uploader’s entries when the caller is an editor. Sort group pages by confidence rank then group ID, members in keeper-ranking order, trash by descending removal timestamp then video ID, and playlist groups by their earliest occurrence then video ID. The group ID acts only as a locator and grants no authorization.

Playlist types are `channel|personal|watch_later`. Require `me` for Watch later and derive the backing ID from the caller. Validate the real stored collection type before reading or writing, and use the live owning account or channel playlist permission. Signed-in viewers use the same job endpoint for their own playlist jobs, with no channel parameter.

- **VideoPreview** `{id, title: string, titleEn: string|null, titleAr: string|null, thumbnailUrl: string|null, durationSeconds: number|null}`. Use the stored title as fallback, isolated from Arabic UI text when it contains another language.
- **GroupSummary** `{id, revision, confidence, signals: Signal[], suggestedKeeperId, pinnedKeeperId: string|null, keeper: VideoPreview, channels: [{id, name: string, nameEn: string|null, nameAr: string|null}], memberCount: number, crossChannel: boolean, canRemove: boolean}`.
- **Group** adds `members: VideoSummary[]` and `matches: Match[]`. **VideoSummary** adds to VideoPreview `{channelId, channelName: string, channelNameEn: string|null, channelNameAr: string|null, format:"video"|"short", sizeBytes: number|null, views: number, uploadedAt, publishedAt: string|null, visibility: "public"|"unlisted"|"private", isDraft: boolean, scheduledPublishAt: string|null, hasChapters: boolean, canRemove: boolean, captionLanguages: string[], playlists: [{id, title: string, titleEn: string|null, titleAr: string|null}]}`. Playlist disclosure respects the caller's access. **Match** is `{leftId, rightId, confidence, signals: Signal[]}`. Confidence is `exact|likely|possible` and Signal is `content_hash|import_source|upload_fingerprint|title_duration|thumbnail_duration|keyframe_duration|rendition_duration`.
- **PlaylistGroup** `{videoId, available: boolean, video: VideoPreview|null, suggestedKeeperEntryId, entries: [{id, position: number, addedAt: string|null}]}`. Positions are one-based. At most 100 groups and 100 removals total per playlist mutation, or 100 removals per group action. Each ID occurs once per selection and a group must retain an entry.
- **Job** `{id, kind: "scan"|"remove"|"bulk_remove"|"playlist_remove"|"restore", status: "queued"|"running"|"retrying"|"succeeded"|"failed"|"cancelled", channelId: string|null, targetId: string|null, createdAt, startedAt: string|null, finishedAt: string|null, processed: number, total: number|null, attempt: number, error: {code, message}|null}`. The target is a group ID for group removal, a preview ID for bulk removal, the requested channel ID for a channel scan, a deleted video ID for restore, or the caller-facing collection ID for playlist cleanup. Targetless scans use null. Channel ID is null for multi-channel and personal operations. Localize stored failure codes when reading the job. Active jobs include queued, running and retrying in the visible collection or channel scope. Poll these states using exponential backoff with jitter, starting at two seconds and capped at 30 seconds. Refresh affected lists on terminal state.
- **TrashItem** `{video: VideoSummary, keeperId, keeperTitle: string|null, keeperTitleEn: string|null, keeperTitleAr: string|null, keeperDeleted: boolean, removedAt, restorableUntil, canRestore: boolean}`. Omit keeper titles through null fields when the keeper is outside the reader's scope.
- Every POST, including bulk preview, requires an `Idempotency-Key` header, 1–128 characters. Scope keys by caller, context, method and route with canonical resource ID. Persist only successful responses for at least 30 days. Concurrent identical requests that have not yet committed return 409 `job_in_progress` with `jobId` when one exists. Reusing a committed key with a different payload returns 409 `idempotency_conflict`. Re-pinning the same keeper is a successful no-op. Clear a pin with null. Changing or clearing a pin advances the group revision. Reject empty and repeated selected IDs. For dismissal remember only directly matched pairs shown in `matches`.

Errors use the standard localized `ApiErrorBody`: `{success:false,code,message,lang,action,retryAfter?,feature?,reference?,error?}`, plus operation-specific fields such as `jobId`. Add new codes to the shared catalogue with English and Arabic messages and an action. Codes: 400 `invalid_request`, `invalid_cursor`; 401 `authentication_required`, `unauthorized`; 403 `forbidden`, `deleted_by_admin`; 404 `feature_off`, `not_found`; 409 `stale_revision`, `idempotency_conflict`, `ineligible_selection`, `job_in_progress`, `not_deleted`; 410 `preview_expired`, `restore_window_expired`; 429 `rate_limited`; 503 `service_unavailable`. Any channel, group, video, collection, preview, job or selected ID outside the readable scope returns `404 not_found`. A readable resource may return 403 for a forbidden mutation. Clients branch on the code, present the localized message and reread entitlements on `feature_off`.

## Screens, strings and acceptance

Use signed-in Studio/admin shells and existing solid Fawanees cards, dark by default. Mirror controls in RTL, keep focus visible, name comparisons and dialogs, announce scan and removal status, and keep controls usable on small screens. Use a stacked comparison with repeated field labels on narrow screens. Apply Arabic shared formatting with Arabic-Indic digits, no number grouping and no Latin text or ASCII digits in Arabic UI lines. Render supplied non-Arabic titles in their own language-labeled isolated blocks. Allow at least four pixels clearance around Arabic glyphs. Cover loading, empty, error with retry, and queued or failed job states.

| English | العربية |
|---|---|
| Duplicates | المرئيات المكرّرة |
| Find duplicates | البحث عن التكرارات |
| Remove duplicates | إزالة التكرارات |
| Scan now | افحص الآن |
| Last scanned | آخر فحص |
| Compare videos | مقارنة المرئيات |
| Keep this one | احتفظ بهذا المرئي |
| Not duplicates | مرئيات مختلفة |
| Remove all exact duplicates | إزالة جميع النسخ المطابقة |
| Move to trash | انقل إلى سلة المحذوفات |
| Trash | سلة المحذوفات |
| Restore | استعادة |
| No duplicate videos found | لم نجد مرئيات مكرّرة |
| No repeated entries found | لم نجد تكرارات |
| Scan in progress | الفحص جارٍ |
| Retry | أعد المحاولة |

## Stories and implementation order

| Linear | Story title | Description and screens |
|---|---|---|
| [AUN-917](https://linear.app/hamzalabs/issue/AUN-917) | AUN-DUPLICATES: Implement duplicate evidence and management API | Ship indexed storage and backfill, ingest hashing, queues and Errors retry, feature switch, OpenAPI and shared models, permissions, trash lifecycle, data merge and redirects. Verify with local seeded fixtures. |
| [AUN-918](https://linear.app/hamzalabs/issue/AUN-918) | AUN-DUPLICATES: Review and remove duplicate videos in web Studio | Studio › Content › Duplicates list and filters, comparison, bulk confirmation, trash and restore. Add Find duplicates to the Studio playlist editor. |
| [AUN-919](https://linear.app/hamzalabs/issue/AUN-919) | AUN-DUPLICATES: Clean up duplicate entries in the web viewer library | Library › personal playlists and Watch later, with a Remove duplicates action, entry comparison and confirmation, queued status and refreshed playlist. |
| [AUN-920](https://linear.app/hamzalabs/issue/AUN-920) | AUN-DUPLICATES: Review duplicates and job failures in videos admin | Videos › Duplicates with channel and confidence filters, cross-channel review, compare, bulk confirmation and Trash. Features › switch. Errors › job details, logs and Retry. |
| [AUN-921](https://linear.app/hamzalabs/issue/AUN-921) | AUN-DUPLICATES: Add Core duplicate-management client and upload fingerprint | Add Rust wire models and clients for every API route, feature read, pagination and jobs. Compute and send the existing initiate fingerprint for single/batch uploads per AlUmmahNowCore #93. No app screen. |
| [AUN-922](https://linear.app/hamzalabs/issue/AUN-922) | AUN-DUPLICATES: Review videos and playlist duplicates in Desktop | Windows and Linux Studio › Content › Duplicates list, compare, bulk confirm and Trash; Studio playlist editor › Find duplicates; Viewer › Manage playlists › Remove duplicates. Use Core. |
| [AUN-923](https://linear.app/hamzalabs/issue/AUN-923) | AUN-DUPLICATES: Review videos and playlist duplicates on Android | Studio › Content › Duplicates list, compare, bulk confirm and Trash; Studio playlist editor › Find duplicates; Viewer › Manage playlists › Remove duplicates. Use Core. |
| [AUN-924](https://linear.app/hamzalabs/issue/AUN-924) | AUN-DUPLICATES: Review videos and playlist duplicates on Apple | Studio › Content › Duplicates list, compare, bulk confirm and Trash; Studio playlist editor › Find duplicates; Viewer › Manage playlists › Remove duplicates. Use Core. |

Native tracking: [Core #95](https://github.com/Al-Ummah-Now/AlUmmahNowCore/issues/95), [Desktop #183](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/issues/183), [Android #102](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/issues/102) and [Apple #146](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/146).

Land the server story before its consumers. Web Studio and Viewer may share changes in one reviewable PR. Land videos admin in its own PR. Update the epic and registry with merge commits as each lands. Verify exact, near and possible evidence, dismissals, permissions including cross-channel flags, bulk idempotency, stale revisions, redirect visibility, restore and purge, playlist order, and queue retry. Local E2E seeds isolated fixtures and cleans them up on failure too. Test switch off with hidden entry points in both locales and a direct API call returning `feature_off`. Capture and inspect signed-in dark and light frames in English and Arabic, desktop and phone.

## Owner decisions

1. **Engagement** — retain separate history (adopted) or merge counters and discussions. Separate history preserves attribution and makes restore predictable.
2. **Cross-channel** — flag only (adopted) or permit a cross-channel merge. Flagging preserves control of each channel's videos.
3. **Ambiguity** — exact-only bulk (adopted) or include fuzzy matches. Exact-only bulk limits accidental removal of distinct edits.
