[← Epics](README.md) · [Decisions](decisions.md#aun-duplicates) · [Product rules](../guides/product-rules.md)

# Find and remove duplicates in Studio, web and apps

| | |
|---|---|
| **ID** | `AUN-DUPLICATES` |
| **Status** | Planned |
| **Last updated** | 2026-12-12 |
| **Owning repos** | Videos monorepo, Core, Desktop, Android, Apple |
| **Switch** | `duplicates`, initially off, entitled for every creator and signed-in viewer |

## Scope and evidence

Studio lists candidates within each channel the signed-in creator can manage. An all-channels view aggregates those results while keeping groups channel-local. Staff see all channels in videos admin, including a separate cross-channel review filter. Cross-channel findings allow comparison and dismissal only. Playlist cleanup works on managed channel playlists and on the signed-in viewer's personal playlists, Watch later and Saved. Counts and membership use each collection's canonical entry IDs and order.

| Confidence | Rule | English / Arabic |
|---|---|---|
| Exact | Same SHA-256 over the complete original bytes, or identical verified provider and video ID from an import | Exact / مطابق |
| Likely | Same existing upload fingerprint, or duration within one second and a matching or near-matching normalized title in either language | Likely / مرجّح |
| Possible | Duration within one second and a perceptual thumbnail or sampled keyframe match | Possible / محتمل |

For title matching, normalize with Unicode NFKC, case fold, remove Arabic diacritics and tatweel, replace punctuation with spaces and collapse whitespace. Compare titles with equal nonempty normalized strings or character trigram Sørensen–Dice similarity of at least 0.85, with at least eight normalized characters in each title for fuzzy comparisons. Perceptual matching uses 64-bit difference hashes with Hamming distance at most six, from thumbnails or corresponding keyframes at 25%, 50% and 75% of playback. Require at least two matching corresponding sampled keyframes for keyframe evidence. Exclude missing duration for duration-based matches. Prefer the strongest evidence. Near matches are pairwise and never transitive, so a group may overlap another suggestion. Require direct evidence from each selected removal to its keeper. Use deterministic IDs and a revision that changes as membership, evidence or eligibility changes.

Compute new original SHA-256 on the trusted media ingest path via bounded streaming, independently of the client fingerprint. A queued backfill walks indexed channel and video IDs with checkpoints and fetches authorized stored originals. Where the original is unavailable, hash available renditions under a representation/version key, and use those digests for possible evidence only alongside duration. Use trusted stored thumbnails or decoded keyframes for perceptual evidence. Skip unavailable representations with a recorded coverage reason and retry transient failures. Existing import metadata contributes immediately, regardless of media availability. No request or Worker buffers an entire video. Use indexed exact keys, duration buckets and bounded candidate pages. Keep hashes, private evidence and provider infrastructure details out of public responses and logs.

Existing code includes `apps/api-videos/src/lib/uploads/initiateOnce.ts` and the single and batch initiate endpoints for unfinished claims, `lib/importSources/` for imports, `lib/videoTrash.ts` and `lib/admin/deletions.ts` for existing recoverable deletes, `lib/admin/service.ts` for purge and claim release, and `lib/privacy/erase-media.ts` for erasure. Preserve upload-claim semantics and the existing erase path.

## Review, remove and restore

Show the last successful scan and a Scan now action. Each group offers a confidence label, a comparison and a suggested keeper. Rank public videos first. Within public videos choose the oldest publication date, then the most views, then the presence of captions. Among nonpublic videos choose most views, then captions, then oldest upload. Break remaining ties by lexicographic ID. Compare thumbnail, both localized titles, duration, source size, views, upload date, caption languages and playlist memberships. Unknown metadata appears as unavailable. Keep this one pins the chosen member to the current group revision. Not duplicates remembers every pair in the displayed revision for that channel or staff cross-channel scope, across rescans. Newly encountered pairs remain eligible.

Remove explicitly selected videos after an in-app confirmation. Bulk removal offers a server-generated count and keeps one suggested or pinned video per exact group. Preview reserves a deterministic, non-overlapping set of selections with revision checks. Overlaps, dismissals and ineligible or cross-channel selections never broaden a bulk operation. A maintenance job rechecks permissions, holds, scope, revision, keeper eligibility and visibility before committing. Keepers must cover the original audience or the operation fails. Preserve the keeper's counters and leave the removed video's comments and engagement attached to it in trash.

Move the removed video's playlist memberships to the keeper at the original position when absent, retaining the keeper's present entry when it already belongs. Copy chapters and captions independently when the keeper lacks that entire category. Maintain a per-removal journal for reversible changes and preserve later user edits. Restore the original and remove its redirect, reversing job-owned membership and metadata changes when unchanged since the merge. Serialize overlapping changes, use conditional writes and durable progress, and compensate partial failures before exposing completion. Ordinary restores and erasure must also handle duplicate redirects and journal entries.

Use the existing trash registry and purge worker with a 30-day expiry on duplicate removals. Canonical URLs and existing short links return 301 to the keeper only when playback is publicly readable for both the original audience and the target. During the restore window use revalidation to prevent caches from masking a restore. Resolve chains to a terminal eligible target, prevent loops, and invalidate on mutation. Private links retain their existing no-disclosure behavior. Erasure and moderation override redirects.

Playlist cleanup lists repeated entries for the same canonical video ID. Keep the earliest entry by collection order, optionally offering another keeper from the same group. Remove the selected entries while preserving surviving order and other membership. This only changes the collection. A saved collection whose data model enforces uniqueness returns an empty result.

## Data and jobs

Store indexed media evidence by video ID and channel, scoped groups and revisions, pair dismissals, scan checkpoints, permission-bound jobs and idempotency records, and a removal journal with redirect mapping by removed video ID. Keep cached counts and active jobs in the same scope as their results. Page each index by stable keys. Apply video deletion and privacy erasure to the evidence, dismissals, journal and redirect records they affect.

Use queues for incremental scans following completed upload/import and metadata changes, manual scans, backfill and removal. Schedule checkpointed reconciliation for missed events. Persist requests before publishing, use deterministic idempotency keys and replay-safe job steps, and recheck access at execution. Retry with backoff. Send exhausted attempts to a DLQ with the job state, sanitized reason and correlated logs in videos admin › Errors. Retry resumes the same operation. Keep scheduled purge and restore available through existing trash paths when the switch is off. Disable new scans and removals while off.

Costs scale with bytes read at ingest/backfill and indexed candidates at scan time. For a planning example, 100,000 videos at 100 MB are 10 TB of original reads once; at four frames per video, the same backfill decodes up to 400,000 sampled frames. A single manual scan reuses stored evidence. A redirected view adds one indexed lookup at most, with cache reuse. Use existing storage and processing infrastructure. Meter bytes, CPU time, index writes and queue attempts before ramping the backfill. Avoid processing or disclosing another creator's private material in Studio. Staff access and all data changes are audited.

## API contract

All routes below are relative to `/api/v1` on api-videos. Register with Chanfana and export the same wire models from shared-types. Authenticated clients use the existing bearer or web session mechanism. Existing effective features expose `duplicates`. `scope=studio|admin` selects the authorization context and defaults to `studio`. Admin scope requires the corresponding staff permissions. Creator scope checks the channel's existing video read, edit or delete permissions for the operation. No group, job, entry or trash IDs grant access by themselves.

| Method and path | Input | Success `data` |
|---|---|---|
| GET `/duplicates/groups` | scope, channelId?, confidence?, crossChannel?, cursor?, limit? | `{items: GroupSummary[], nextCursor, lastScannedAt}` |
| GET `/duplicates/groups/{groupId}` | scope | `Group` |
| POST `/duplicates/groups/{groupId}/keep` | scope, `{revision, keeperId}` | `Group` |
| POST `/duplicates/groups/{groupId}/dismiss` | scope, `{revision}` | `{groupId}` |
| POST `/duplicates/groups/{groupId}/remove` | scope, `{revision, keeperId, removeIds}` | `Job` (202) |
| POST `/duplicates/bulk/preview` | scope, `{channelId?}` | `{previewId, groupCount, videoCount, expiresAt}` |
| POST `/duplicates/bulk/remove` | scope, `{previewId}` | `Job` (202) |
| POST `/duplicates/scans` | scope, `{channelId?}` | `Job` (202) |
| GET `/duplicates/jobs/{jobId}` | scope | `Job` |
| GET `/duplicates/trash` | scope, channelId?, cursor?, limit? | `{items: TrashItem[], nextCursor}` |
| POST `/duplicates/trash/{videoId}/restore` | scope, empty object | `{videoId, restoredAt}` |
| GET `/duplicates/playlists/{collectionType}/{collectionId}/entries` | cursor?, limit? | `{items: PlaylistGroup[], nextCursor}` |
| POST `/duplicates/playlists/{collectionType}/{collectionId}/remove` | `{groups: [{videoId, revision, keeperEntryId, removeEntryIds}]}` | `Job` (202) |

Use `{success:true,data}` for success. Timestamps are RFC 3339 UTC strings. IDs, revisions and cursors are opaque nonempty strings. Lists default to 25 and accept limits from 1 to 100. `nextCursor` and `lastScannedAt` are nullable. Cross-channel is admin only, and a false or omitted value filters to channel-local. An omitted channel ID means all channels the caller can access. Playlist types are `channel|personal|watch_later|saved`. Built-in collections use the literal ID `me` and determine the owner from authentication.

- **GroupSummary** `{id, revision, confidence, suggestedKeeperId, pinnedKeeperId: string|null, channelIds: string[], memberCount: number, crossChannel: boolean, canRemove: boolean}`.
- **Group** adds `members: VideoSummary[]` and `matches: Match[]`. **VideoSummary** is `{id, channelId, titleEn: string|null, titleAr: string|null, thumbnailUrl: string|null, durationSeconds: number|null, sizeBytes: number|null, views: number, uploadedAt, publishedAt: string|null, visibility: string, captionLanguages: string[], playlists: [{id, title: string}]}`. Playlist disclosure respects the caller's access. **Match** is `{leftId, rightId, confidence, signals: Signal[]}`. Confidence is `exact|likely|possible` and Signal is `content_hash|import_source|upload_fingerprint|title_duration|thumbnail_duration|keyframe_duration|rendition_duration`.
- **PlaylistGroup** `{videoId, revision, suggestedKeeperEntryId, entries: [{id, position: number, addedAt: string|null}]}`. At most 100 groups and 100 removals per mutation. An ID may occur once per selection and a group must retain an entry.
- **Job** `{id, kind: "scan"|"remove"|"bulk_remove"|"playlist_remove", status: "queued"|"running"|"succeeded"|"failed", createdAt, startedAt: string|null, finishedAt: string|null, processed: number, total: number|null, attempt: number, error: {code, message}|null}`. Playlist jobs are readable by the collection manager in Studio scope. Poll while queued or running using exponential backoff with jitter, starting at two seconds and capped at 30 seconds. Refresh affected lists on success.
- **TrashItem** `{video: VideoSummary, keeperId, removedAt, restorableUntil, canRestore: boolean}`.
- Each mutation requires an `Idempotency-Key` header, an opaque string 1–128 characters. Scope keys by caller and operation. Same key and same payload return the recorded result, a mismatched payload returns 409. Preserve keys for at least 30 days. Clients send the current revision when requested and refresh stale groups or previews. Reject empty, repeated or unauthorized selected IDs.

Errors use `{success:false,code,message}` with localized display-safe messages (and the standard legacy `error` field when needed). Codes: 400 `invalid_request`, `invalid_cursor`; 401 `unauthenticated`; 403 `forbidden`; 404 `feature_off`, `not_found`; 409 `stale_revision`, `idempotency_conflict`, `ineligible_selection`, `job_in_progress`; 410 `preview_expired`, `restore_window_expired`; 429 `rate_limited`; 503 `temporarily_unavailable`. Prefer 404 for IDs outside the caller's visible scope. Clients branch on code. They show the server message and refresh entitlements on `feature_off`.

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
| No duplicates found | لم نجد مرئيات مكرّرة |
| Scan in progress | الفحص جارٍ |
| Retry | أعد المحاولة |

## Stories and implementation order

| Story title | Description and screens |
|---|---|
| AUN-DUPLICATES: Implement duplicate evidence and management API | Ship indexed storage and backfill, ingest hashing, queues and Errors retry, feature switch, OpenAPI and shared models, permissions, trash lifecycle, data merge and redirects. Verify with local seeded fixtures. |
| AUN-DUPLICATES: Review and remove duplicate videos in web Studio | Studio › Content › Duplicates list and filters, comparison, bulk confirmation, trash and restore. Add Find duplicates to the Studio playlist editor. |
| AUN-DUPLICATES: Clean up duplicate entries in the web viewer library | Library › personal playlists, Watch later and Saved, with a Remove duplicates action, entry comparison and confirmation, queued status and refreshed playlist. |
| AUN-DUPLICATES: Review duplicates and job failures in videos admin | Videos › Duplicates with channel and confidence filters, cross-channel review, compare, bulk confirmation and Trash. Features › switch. Errors › job details, logs and Retry. |
| AUN-DUPLICATES: Add Core duplicate-management client and upload fingerprint | Add Rust wire models and clients for every API route, feature read, pagination and jobs. Compute and send the existing initiate fingerprint for single/batch uploads per AlUmmahNowCore #93. No app screen. |
| AUN-DUPLICATES: Review videos and playlist duplicates in Desktop | Windows and Linux Studio › Content › Duplicates list, compare, bulk confirm and Trash; Studio playlist editor › Find duplicates; Viewer library collections › Remove duplicates. Use Core. |
| AUN-DUPLICATES: Review videos and playlist duplicates on Android | Studio › Content › Duplicates list, compare, bulk confirm and Trash; Studio playlist editor › Find duplicates; Viewer library collections › Remove duplicates. Use Core. |
| AUN-DUPLICATES: Review videos and playlist duplicates on Apple | Studio › Content › Duplicates list, compare, bulk confirm and Trash; Studio playlist editor › Find duplicates; Viewer library collections › Remove duplicates. Use Core. |

Land the server story before its consumers. Web Studio and Viewer may share changes in one reviewable PR. Land videos admin in its own PR. Update the epic and registry with merge commits as each lands. Verify exact, near and possible evidence, dismissals, permissions including cross-channel flags, bulk idempotency, stale revisions, redirect visibility, restore and purge, playlist order, and queue retry. Local E2E seeds isolated fixtures and cleans them up on failure too. Test switch off with hidden entry points in both locales and a direct API call returning `feature_off`. Capture and inspect signed-in dark and light frames in English and Arabic, desktop and phone.

## Owner decisions

1. **Engagement** — retain separate history (adopted) or merge counters and discussions. Separate history preserves attribution and makes restore predictable.
2. **Cross-channel** — flag only (adopted) or permit a cross-channel merge. Flagging preserves control of each channel's videos.
3. **Ambiguity** — exact-only bulk (adopted) or include fuzzy matches. Exact-only bulk limits accidental removal of distinct edits.
