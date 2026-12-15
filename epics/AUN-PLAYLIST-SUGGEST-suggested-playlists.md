[← Epics](README.md) · [Decisions](decisions.md#aun-playlist-suggest) · [Product rules](../guides/product-rules.md)

# Suggested playlists and suggested videos in Studio

| | |
|---|---|
| **ID** | `AUN-PLAYLIST-SUGGEST` |
| **Status** | In progress |
| **Linear** | [AUN-932](https://linear.app/hamzalabs/issue/AUN-932) |
| **Last updated** | 2026-12-15 |
| **Owning repos** | Videos monorepo, Core, Desktop, Android, Apple |
| **Switch** | `playlistSuggestions`, on by default, for every channel member with `playlist.manage` |
| **Origin** | Owner request 2026-12-15: "playlist suggestion, spec, design, plan, build" |

## Goal

Creators upload lessons one at a time and rarely put them in playlists. Studio does that grouping for them:

1. **Suggested playlists.** Studio finds groups among the channel's own videos and offers ready-made playlist drafts. A group is a numbered series ("Lesson 1 … 12", «الدرس ١ … ١٢», "Part 3", «الحلقة الخامسة») or videos that share a topic or speaker. One click creates the playlist in series order. Before that the creator can untick videos, rename it in English and Arabic, and choose its visibility.
2. **Suggested videos.** While a creator edits a playlist, the **Choose videos** picker shows a **Suggested** row: the next lessons of the series the playlist holds, lessons missing from it, and closely related videos of the same channel. One tap adds a video.

Out of scope: playlist suggestions for viewers, and suggestions across channels. A suggestion only ever contains videos of the channel it is shown in.

Related: [AUN-FEED-RANKING](AUN-FEED-RANKING-home-explore-featured.md) (the "series next" rule this epic reuses), [AUN-DUPLICATES](AUN-DUPLICATES-find-and-remove-duplicates.md) (the Studio review, queued-job and Errors pattern this epic follows), [AUN-SCALABILITY](AUN-SCALABILITY-scalability-audit.md) (index-backed lists), [CHAT-PLAYLISTS](CHAT-PLAYLISTS-playlist-improvements.md) (playlist create, bulk add and ordering).

## Decisions

These are made here so the build doesn't wait on wording questions. The owner can change any of them.

| # | Decision | Why |
|---|---|---|
| D1 | Reuse `apps/api-videos/src/lib/series.ts` (`normalizeTitle`, `parseTitle`) for numbers and normalization. A number compares as an integer, so "01" → "02" and "9" → "10", never "1" → "11". | The same rule as the player's "series next" (owner, 2026-11-11). One definition of a series. |
| D2 | A series is three or more videos whose titles are the same apart from one number, with at least three different numbers. Two videos are not a series. | Two matching titles are often a re-upload or a two-part talk; a playlist of two is not worth suggesting. |
| D3 | Number words count as numbers: Arabic ordinals «الأول/الأولى» … «العشرون» and English ordinals "first" … "twentieth". Latin (0–9), Arabic-Indic (٠–٩) and Persian (۰–۹) digits are equal. "Part", "Episode", "Lesson", «حلقة», «درس», «جزء», «محاضرة», «مجلس» need no special case: they are part of the shared text around the number. | "الحلقة الأولى", "الحلقة ٢" and "الحلقة 3" are one series. |
| D4 | Each language title counts. A video belongs to a series when its default title **or** its English or Arabic title matches. A mixed channel (Arabic titles on some videos, English on others) still groups when the creator filled in the other language. | Bilingual titles are common; matching one is enough. |
| D5 | A topic group is three or more videos that share a title segment (the text before or after `|`, `-`, `–`, `—`, `:`, `·`, `/`, `«»`) of at least two words, or share a tag. Segments or tags on more than half of the channel's videos are channel branding and are ignored. "Speaker" has no field of its own: a speaker's name in a title segment or tag forms a topic group. | No speaker field exists on videos; creators put the speaker in the title or tags. |
| D6 | A video joins at most one suggestion. Series come first (largest first), then topic groups. | One draft per video keeps the list short and avoids near-copies. |
| D7 | Order: a series by its number, ties by upload date; a topic group by upload date, oldest first. | Lessons are watched in order; topic groups read like a course. |
| D8 | A suggestion that a playlist of the channel already covers is hidden: 80 % or more of its videos are in one playlist. Videos already in another playlist stay ticked and are labelled "In «name»"; a video may be in several playlists. | Don't suggest what the creator has already made, but don't block a second playlist either. |
| D9 | Eligible videos: the channel's own videos that are not deleted, not removed or held by moderation, and finished uploading (ready, or legacy records with no status). Private, unlisted, draft and scheduled videos are included and carry their visibility badge, because the creator can see them and the playlist's own visibility rules apply when it is viewed. Shorts are included and badged. | Studio shows the creator everything they own. A private video in a public playlist is already handled by the playlist page (hidden from viewers). |
| D10 | Dismiss ("Not now") hides a suggestion by its group key (the series pattern, the segment or the tag). It stays hidden across rescans and when new videos join it. **Dismissed** lists them; **Show again** undoes it. Dismissals are per channel, not per person: one team member's dismissal applies to the team. | A creator who said no to a series shouldn't see it back every week. |
| D11 | Create uses the existing `POST /api/playlists` (same validation, title limits, visibility, background add of up to 1,000 videos). The client then records the suggestion as created with `POST …/{id}/accept`. A created suggestion is hidden like a dismissed one, and from then on D8 also hides it. | No second way to create playlists; quotas and audit stay in one place. If accept fails, D8 still hides the suggestion once the add finishes. |
| D12 | The title draft is the first video's title with the series number removed (and a dangling "Part" / «الحلقة» kept, since the creator renames anyway), in each language the videos have. A topic group's title is the shared segment or the tag. | Predictable and editable. |
| D13 | The feature is on by default, behind the `playlistSuggestions` switch ([product rules](../guides/product-rules.md): hidden when off). It needs no tier: every creator who can manage playlists gets it. | Reading and grouping titles is cheap (D17). |
| D14 | Suggested videos in the picker: up to 12. First the next numbers of each series the playlist holds (number above the playlist's highest), then the gaps inside its range, then related videos (a shared topic segment or tag, most shared first, then newest). Videos already in the playlist or already picked are left out. The create form uses the picked videos as the seed. | "Next lessons" first is what the owner asked for. |
| D15 | Suggestions are per channel. A team member sees them for channels where they have `playlist.manage`. | Same as the playlist editor. |
| D16 | Arabic copy follows the [glossary](../guides/glossary.md) («مرئي / مرئيات», «قائمة تشغيل») and the [number rule](../guides/numbers-and-dates.md): Arabic-Indic digits, no grouping, compact counts from a thousand, the separator «،». | Owner rules. |

## How grouping works

**Per-video keys (incremental, at write time).** Every write of a video object already runs a hook in `lib/search/sync.ts` (the duplicates scan uses it). A new hook computes the video's keys from the object it just wrote, with no extra read, and replaces its rows in `playlist_suggest_keys` when they changed (an input revision over titles, tags, channel and eligibility). A key is one of:

- `s:<pattern>` with the number left open (`lesson # fiqh`) and the number. A title with several numbers ("Part 2 – 2024") produces one key per position; the grouping step keeps the position most videos share, as `findSeriesNext` does.
- `t:<segment>`, the normalized title segment (D5).
- `g:<tag>`, the normalized tag (D5).

An ineligible video (D9) has its rows removed.

**Per-channel grouping (queued job).** `playlist-suggest.scan` runs per channel in bounded steps, through the admin-jobs queue (retry with backoff, DLQ, Errors › Retry, per-job state and log in videos admin › Jobs):

1. **backfill**: walks the channel's video rows in `content_ownership` (keyset by id, 50 per step), reads each R2 object and refreshes its keys when the input revision changed. This covers videos written before the hook existed. Steps resume from their checkpoint after a retry.
2. **playlists**: reads the channel's playlists (`channelPlaylistIds`, 25 per step) and records which video is in which playlist in `playlist_suggest_memberships`, for D8.
3. **group**: `SELECT key, COUNT(*) … WHERE channel_id = ? GROUP BY key HAVING COUNT(*) >= 3` over the index (an index range, never a bucket scan), the members of the candidate keys (bounded: 200 keys, 1,000 members each), then D2–D8, and writes the result to `playlist_suggest_groups` with a revision per group (a hash of its ordered members). Groups that vanished are deleted.

When a video write changes a channel's keys, the hook queues one regroup per channel per hour (deterministic job id over channel and hour), which skips the backfill. A Studio visit to the list with no scan in the last 7 days queues a full scan. **Find suggestions** queues one on demand. A weekly reconciliation is not needed: the write hook and the visit trigger cover changes.

**Limits.** The list reads `playlist_suggest_groups` only (one indexed seek per page of 25). Groups keep at most 1,000 members (`PLAYLIST_BULK_MAX`); the rest show as "and N more" and can be added from the picker. A channel with 50,000 videos and four keys each is 200,000 index rows; the group query reads only the channel's range of `idx_playlist_suggest_keys_channel`.

## Data

Search D1 (`SEARCH_DB`), migration `0163_playlist_suggestions.sql`:

| Table | Columns | Purpose |
|---|---|---|
| `playlist_suggest_videos` | `video_id` PK, `channel_id`, `input_revision`, `created_at`, `indexed_at` | Which revision of each video's keys is stored |
| `playlist_suggest_keys` | `channel_id`, `key`, `video_id`, `num` (nullable), `created_at`; PK (`channel_id`, `key`, `video_id`); index on `video_id` | Keys per video (above) |
| `playlist_suggest_memberships` | `channel_id`, `video_id`, `playlist_id`, `title`; PK (`channel_id`, `video_id`, `playlist_id`) | Which playlist each video is in, refreshed each scan |
| `playlist_suggest_groups` | `id` PK, `channel_id`, `group_key`, `kind` (`series` \| `topic`), `revision`, `title`, `title_en`, `title_ar`, `member_ids` (JSON, ordered), `member_count`, `numbers` (JSON), `updated_at`; unique (`channel_id`, `group_key`); index (`channel_id`, `member_count` DESC, `id`) | The current suggestions |
| `playlist_suggest_decisions` | `channel_id`, `group_key`, `state` (`dismissed` \| `created`), `playlist_id`, `actor_id`, `decided_at`; PK (`channel_id`, `group_key`) | D10, D11 |
| `playlist_suggest_state` | `channel_id` PK, `last_scanned_at` | "Last checked" |

Deleting a video removes its keys, memberships and group membership at the next regroup; channel deletion and account erasure remove the channel's rows (the channel purge job deletes by `channel_id`). The tables hold ids and titles the creator already owns; no viewer data.

## API contract

Authenticated, under `/api/playlist-suggestions` on api-videos (and `/api/v1/…`). Registered with Chanfana; models in shared-types `playlist-suggestions.ts`; `CONTRACT_VERSION` bumps a minor. Every route takes `channelId` (query or body) and requires `playlist.manage` on that channel (live channel record, not suspended, deleted or hidden), else `404 not_found`. Banned and pending-deletion accounts get `403 forbidden`. Off: `404 feature_off` (`FEATURE_AREAS` prefix). Responses are `{success:true,data}` with `Cache-Control: private, no-store`.

| Method and path | Input | Success `data` |
|---|---|---|
| GET `/playlist-suggestions` | `channelId`, `status=open\|dismissed` (default open), `cursor?`, `limit?` (1–50, default 25) | `{items: SuggestionSummary[], nextCursor: string\|null, lastScannedAt: string\|null, activeJob: SuggestJob\|null}` |
| GET `/playlist-suggestions/{id}` | `channelId` | `Suggestion` |
| POST `/playlist-suggestions/{id}/dismiss` | `{channelId, revision}` | `{id}` |
| POST `/playlist-suggestions/{id}/restore` | `{channelId}` | `{id}` |
| POST `/playlist-suggestions/{id}/accept` | `{channelId, playlistId}` | `{id}` |
| POST `/playlist-suggestions/scans` | `{channelId}` | `SuggestJob` (202) |
| GET `/playlist-suggestions/jobs/{jobId}` | `channelId` | `SuggestJob` |
| GET `/playlist-suggestions/videos` | `channelId`, `playlistId?` or `seed?` (comma-separated ids, at most 50), `limit?` (1–24, default 12) | `{items: SuggestedVideo[]}` |

- **SuggestionSummary** `{id, revision, kind: "series"|"topic", title, titleEn: string|null, titleAr: string|null, memberCount, numbers: {first: number, last: number}|null, previews: VideoPreview[] (first 4), dismissed: boolean}`.
- **Suggestion** adds `members: SuggestionMember[]` (ordered, at most 1,000) and `moreCount`.
- **SuggestionMember** `VideoPreview & {number: number|null, isShort: boolean, visibility: "public"|"unlisted"|"private", isDraft: boolean, scheduledPublishAt: string|null, playlists: [{id, title}]}`.
- **VideoPreview** `{id, title, titleEn: string|null, titleAr: string|null, thumbnailUrl: string|null, durationSeconds: number|null}`.
- **SuggestedVideo** `{video: SuggestionMember, reason: "next_in_series"|"missing_in_series"|"related", number: number|null}`.
- **SuggestJob** `{id, status: "queued"|"running"|"retrying"|"succeeded"|"failed"|"cancelled", createdAt, finishedAt: string|null, processed: number, error: {code, message}|null}`. Poll from two seconds with backoff and jitter, at most 30 seconds.
- `dismiss` with a stale `revision` returns `409 stale_revision`; `restore` of an open suggestion is a no-op success; `accept` checks the playlist belongs to the channel (`404 not_found` otherwise). POSTs accept an `Idempotency-Key` header; a repeated scan key returns the same job.

Errors use the shared `ApiErrorBody` codes: 400 `invalid_request`, `invalid_cursor`; 401; 403 `forbidden`; 404 `not_found`, `feature_off`; 409 `stale_revision`; 429 `rate_limited`; 503 `service_unavailable`.

Features: `GET /api/me/features` returns `playlistSuggestions` (the switch is on and the caller can manage playlists on the active channel, or on any channel without one).

## Screens

Real Studio shell, dark by default, every theme (Lantern, Zujaj, Nahas, Fawanees with solid cards), English and Arabic (RTL), desktop and phone. Card layouts use container queries (`@container`, `@md:`, `@2xl:`), never viewport breakpoints, so a card in a narrow panel never squeezes its text (#2528).

**Studio › Playlists** gets a **Suggested** banner above the list when open suggestions exist: "3 suggested playlists · Review". It links to **Studio › Playlists › Suggested** (`/studio/{channelId}/playlists/suggested`):

- Header: title, "Last checked …" (relative time through the shared formatter), **Find suggestions** (queues a scan; shows progress while a job runs), an **Open / Dismissed** filter.
- One card per suggestion: kind badge (Series / Same topic), title (each language isolated with `dir="auto"`), count and number range ("Lessons 1–12" / «١–١٢»), a strip of up to four thumbnails, **Review** and **Not now** (or **Show again** under Dismissed).
- **Review** opens the draft in place: the ordered member list with checkboxes (all ticked), number, thumbnail, duration and badges (Private, Unlisted, Draft, Scheduled, Short, "In «playlist»"); English and Arabic title fields prefilled (D12); visibility (Public, Unlisted, Private; default Public); **Create playlist** with the ticked count. On success: a toast with **Open playlist**, and the card leaves the list.
- States: loading skeleton, empty ("No suggestions yet. We look for numbered series and shared topics in your videos."), error with **Try again**, scan running, scan failed (with **Try again**).

**Choose videos** (`VideoPicker`, in the playlist editor and the create form) gets a **Suggested** row above the search when suggestions exist: up to 12 compact cards in a horizontally scrolling list (scroll snaps, RTL-aware), each with thumbnail, title, a reason chip ("Next in series", "Missing", "Related") and the number, and an **Add** toggle that selects the video in the picker exactly like ticking it in the grid. The row is hidden when the switch is off, when it is empty, or when loading fails (a failed row never blocks picking).

### Strings

| Key | English | العربية |
|---|---|---|
| suggestedPlaylists | Suggested playlists | قوائم تشغيل مقترحة |
| suggestedBanner | {count} suggested playlists | قوائم تشغيل مقترحة: {count} |
| review | Review | راجِع |
| notNow | Not now | ليس الآن |
| showAgain | Show again | أظهرها مجددًا |
| open / dismissed | Open / Dismissed | المقترحة / المتجاهَلة |
| findSuggestions | Find suggestions | ابحث عن اقتراحات |
| searching | Looking through your videos… | نبحث في مرئياتك… |
| lastChecked | Last checked {time} | آخر بحث {time} |
| neverChecked | Not checked yet | لم نبحث بعد |
| kindSeries | Series | سلسلة |
| kindTopic | Same topic | موضوع واحد |
| numberRange | Numbers {first}–{last} | الأرقام {first}–{last} |
| createPlaylist | Create playlist ({count}) | أنشئ قائمة التشغيل ({count}) |
| created | Playlist created | أُنشئت قائمة التشغيل |
| openPlaylist | Open playlist | افتح قائمة التشغيل |
| inPlaylist | In «{name}» | في «{name}» |
| moreVideos | and {count} more | و{count} غيرها |
| emptyTitle | No suggestions yet | لا اقتراحات بعد |
| emptyBody | We look for numbered series and shared topics in your videos. | نبحث في مرئياتك عن السلاسل المرقّمة والمواضيع المشتركة. |
| emptyDismissed | Nothing dismissed | لا شيء متجاهَل |
| loadFailed | Suggestions couldn’t load. | تعذّر تحميل الاقتراحات. |
| scanFailed | The search stopped. Try again. | توقّف البحث، أعد المحاولة. |
| tryAgain | Try again | أعد المحاولة |
| pickerSuggested | Suggested | مقترحة |
| reasonNext | Next in series | التالي في السلسلة |
| reasonMissing | Missing from series | ناقص من السلسلة |
| reasonRelated | Related | ذو صلة |
| add / added | Add / Added | أضِف / أُضيف |
| selectedCount | {count} selected | المحدّد: {count} |

Counts use the shared plural helpers in both languages; the strings above show the shape.

## Edge cases

| Case | Behaviour |
|---|---|
| «الدرس ١», "Lesson 2", «الدرس الثالث» | One series if the text around the number matches in some language (D3, D4). Ordinals map to numbers. |
| "Part 2 – 2024", "Part 3 – 2024" | The varying position is the series number; the year stays in the pattern. |
| "Lesson 1" and "Lesson 11" only | Not a series (D2: three numbers needed). Never "1 → 11" by text. |
| Duplicate numbers (re-uploads) | Both stay, ordered by upload date; the creator unticks one. |
| Mixed Arabic and English titles, no translation | Separate series per language when each has three or more. |
| Video already in a playlist | Labelled; whole suggestion hidden at 80 % coverage of one playlist (D8). |
| Private, unlisted, draft, scheduled | Included and badged (D9). |
| Deleted, failed upload, moderation hold | Excluded; keys removed on the write that changes them; the next regroup drops them. |
| Channel with thousands of videos | Incremental keys at write time, bounded job steps, list read from materialized groups (Limits). |
| Group over 1,000 videos | First 1,000 by order; "and N more". |
| Dismissed, then new lessons upload | Stays dismissed (D10); **Show again** brings it back with the new lessons. |
| Video moved to another channel | Its keys move with the write (channel is part of the input revision). |
| Switch off | Banner, page and picker row hidden; routes return `feature_off`; jobs park at a step boundary and resume when on. |
| Editor of a channel without `playlist.manage` | No banner, no row; routes `404 not_found`. |

## Implementation plan

Order and PRs (each PR ends with "Release note" and "Release note (ar)"):

1. **API (AlUmmahNow, one PR).**
   - shared-types: `playlist-suggestions.ts` (zod models and route schemas above, strings for job kinds), feature registry entry `playlistSuggestions` with user key `playlistSuggestions`, `FEATURE_AREAS` prefix, `AdminJobKind` `playlist-suggest.scan` with `ADMIN_JOB_PERMISSIONS` `['videos:manage']`, jobs-dashboard pipeline `admin`, admin-web job label (en/ar).
   - Migration `0163_playlist_suggestions.sql` and the schema snapshot.
   - `lib/playlistSuggest/keys.ts` (pure: ordinals, segments, tags, keys from a video), `group.ts` (pure: D2–D8 and title drafts from key rows), `index.ts` (D1 reads/writes), `scan-job.ts` (backfill → playlists → group, bounded steps, park when off), `next.ts` (D14).
   - Hook in `lib/search/sync.ts` beside `queueDuplicateScanForVideo`.
   - Endpoints `endpoints/playlistSuggest/*.ts`, router `/api/playlist-suggestions`, `lib/features` key, runner in `lib/admin/service.ts`.
   - Unit tests: keys (Arabic/English digits, ordinals, multi-number titles, segments, branding), grouping (D2, D6, D7, D8, D12), next videos (D14), the scan job's steps against local D1/R2 fixtures, route permissions and `feature_off`.
2. **Web Studio (AlUmmahNow, one PR on top of 1).** `lib/api/playlistSuggestions.ts`; `components/playlists/suggest/` (`SuggestionCard`, `SuggestionReview`, `SuggestedPlaylists`, `SuggestedVideosRow`); page `/studio/[channelId]/playlists/suggested`; banner in `PlaylistManager`; `VideoPicker` prop `suggestFor`; en/ar strings; Playwright `apps/web/e2e/release/playlist-suggestions.spec.ts` (seeded series, create, dismiss/show again, picker Add, off state); frames in `review-shots/PLAYLIST-SUGGEST/<date>/head-<sha>/`.
3. **Core** wire models and client for every route (as AUN-DUPLICATES Core).
4. **Desktop, Android, Apple**: Studio › Playlists › Suggested (list, review, create, dismiss) and the Suggested row in the playlist editor's video picker, through Core, following the web screens.

Docs: this page, [decisions](decisions.md#aun-playlist-suggest), the [feature registry](../features/registry.json) entry `playlist-suggestions` (moves `planned` → `building` → `rolling` with PRs), and the Studio help pages.

## Stories and implementation order

| Linear | Story | Scope |
|---|---|---|
| [AUN-933](https://linear.app/hamzalabs/issue/AUN-933) | PLS-1 API | Keys, scan job, groups, routes, switch, shared-types models |
| [AUN-934](https://linear.app/hamzalabs/issue/AUN-934) | PLS-2 Web Studio | Suggested page, banner, review and create, picker Suggested row, E2E |
| [AUN-935](https://linear.app/hamzalabs/issue/AUN-935) | PLS-3 Core | Rust models and client for every route |
| [AUN-936](https://linear.app/hamzalabs/issue/AUN-936) | PLS-4 Desktop | Studio › Playlists › Suggested and picker row (Windows, Linux) |
| [AUN-937](https://linear.app/hamzalabs/issue/AUN-937) | PLS-5 Android | Same, phone and tablet |
| [AUN-938](https://linear.app/hamzalabs/issue/AUN-938) | PLS-6 Apple | Same, iOS, iPadOS, macOS |

Land PLS-1 before its consumers; PLS-2 stacks on PLS-1. Apps follow PLS-3.

## Status evidence

- 2026-12-15: spec, design and plan written.
