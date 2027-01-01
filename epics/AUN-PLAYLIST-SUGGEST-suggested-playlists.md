[← Epics](README.md) · [Decisions](decisions.md#aun-playlist-suggest) · [Product rules](../guides/product-rules.md)

# Suggested playlists and suggested videos in Studio

| | |
|---|---|
| **ID** | `AUN-PLAYLIST-SUGGEST` |
| **Status** | In progress |
| **Linear** | [AUN-932](https://linear.app/hamzalabs/issue/AUN-932) |
| **Last updated** | 2026-12-31 |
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
| D12 | The title draft is the first video's title with the series number removed, in each language the videos have. A numbering word left dangling at either end beside a separator ("Lesson", "Part", «الدرس», «الحلقة», …) is dropped too, as long as a name of two or more letters remains ("Fiqh of Purification — Lesson 12" → "Fiqh of Purification"); a word inside the title stays. A topic group's title is the shared segment or the tag. | Predictable and editable. |
| D13 | The feature is on by default, behind the `playlistSuggestions` switch ([product rules](../guides/product-rules.md): hidden when off). It needs no tier: every creator who can manage playlists gets it. | Reading and grouping titles is cheap (D17). |
| D14 | Suggested videos in the picker: up to 12. First the next numbers of each series the playlist holds (number above the playlist's highest), then the gaps inside its range, then related videos (a shared topic segment or tag, most shared first, then newest). Videos already in the playlist or already picked are left out. The create form uses the picked videos as the seed. | "Next lessons" first is what the owner asked for. |
| D15 | Suggestions are per channel. A team member sees them for channels where they have `playlist.manage`. | Same as the playlist editor. |
| D16 | Arabic copy follows the [glossary](../guides/glossary.md) («مرئي / مرئيات», «قائمة تشغيل») and the [number rule](../guides/numbers-and-dates.md): Arabic-Indic digits, no grouping, compact counts from a thousand, the separator «،». | Owner rules. |
| D17 | **Seasons** (owner, 2026-12-15). A title whose first two named parts are a series and a subtitle («أبجديات الثقافة ｜ السيرة النبوية ｜ الحلقة ٣») gives a season key `t:<series> \| <subtitle>`. A series part shared by two or more seasons (seen in the videos or in the channel's playlist titles) is an umbrella: it never gathers the seasons' videos into one suggestion, only videos with no subtitle of their own. A group an existing playlist already names (its season, or its whole title) belongs to that playlist and is not suggested again; the picker suggests its missing videos for that playlist (D14). A new season is suggested under its full name «series ｜ subtitle». Separators include `｜` (U+FF5C) and `│`, with or without spaces. | The owner's channel has season playlists «أبجديات الثقافة ｜ النبي ﷺ في مكة», «… ｜ السيرة النبوية», «… ｜ الخلفاء الراشدون»; one «أبجديات الثقافة» suggestion swallowing all three is wrong. |
| D18 | **Numbered parts** (owner, 2026-12-15). A title part with one number gives a series key of the first part plus that part with the number open, skipping the parts between (names): «… للجيل ｜ البخاري ｜ شخصيات وقدوات ٢» and «… للجيل ｜ الزبير بن العوام ｜ شخصيات وقدوات ٥» are one series, «أبجديات الثقافة للجيل ｜ شخصيات وقدوات». Whole-title patterns are grouped first, so a season's own numbering wins; a part pattern that repeats a number is refused (seasons that each start at 1). A part that is only a number («العلوم الإسلامية (١)») belongs to the part before it; `٠١` is 1. Members are in number order and gaps stay gaps (1, 2, 4, 5). | The owner's ten «أبجديات الثقافة للجيل ｜ …» videos were one group under the channel-wide prefix; they are two series and one lone video. |
| D19 | **Names by script** (owner, 2026-12-15). A drafted name goes to the field of its script: each language's own title stays where it is, a name in the wrong script moves to the empty field of its script, and the main title fills the empty field of its script. An Arabic name never fills the English field. Text is kept as written (ﷺ, `｜`). Shared helper `suggestionTitlesByScript` (shared-types), used by the API's drafts and the create form. | "The suggestion puts the arabic title in the english name and leaves arabic title empty." |
| D20 | **Older channels** (owner, 2026-12-15). A full scan (backfill of every stored video) records the keys version it wrote (`playlist_suggest_state.full_scan_version`, migration 0167). A regroup after an upload never counts as one. A Studio visit to Playlists or Suggested, or a picker open, queues a full scan when the channel has none, has an older version, or was last scanned over 7 days ago (once a day at most). **Studio › Playlists always shows the way in** for whoever may manage playlists: the count and **Review** when there are suggestions, the search's progress while one runs, else "No suggested playlists yet" with **Find suggestions** and **See suggestions**. | Before, a regroup set the scan time, so a channel touched after launch never got its backfill and its older videos were never grouped; and the entry rendered nothing at zero suggestions, so an older channel had no way in. |
| D21 | **The number on a series name** (owner, 2026-12-31). A title part that ends in a number names a series, wherever the part stands: first («ويبقى الأثر 4 ｜ 13. …»), after a speaker or channel («محمد إلهامي ｜ ويبقى الأثر 2 ｜ …») or last («… - وبعدين (٦)»). The channel's titles say what the number is. It is a **season** when it repeats across videos that have their own episode number («7. name», «الحلقة ٧», "Episode 7", "S2E7"), and the **episode** when it differs on nearly every video («فلسطين في دقيقة (٥٥) ｜ … ｜ اليوم ٣٣١»; at least five videos when another number follows it). «الموسم الثاني», "Season 2" and "S2", on the series part or as a part of their own, always mean a season. Years, hadith, verse and page numbers never do. Each season is its own series, named as the creator wrote it. A season under three videos is not suggested and joins no other season and no topic; episodes with no season number are their own season, never merged with the numbered ones. Videos of a numbered series that lack its number come last. A speaker before the name is left out of it. When most videos of a name have no number, it stays one topic. One repeated number is a re-upload, not a second season. A one-word name needs real numbering, and is never a topic. A playlist owns the season or series its title names. | «ويبقى الأثر» gave one topic of every season, or nothing; «فلسطين في دقيقة» gave two lists, neither complete; «وبعدين» gave none. |
| D22 | **One reading for playback, the channel's name, lasting "Not now"** (owner, 2026-12-31). The player's "series next" reads titles exactly as the suggestions do (shared code): the next episode of the same season or series, whatever the episodes' names; after a season's last episode, episode 1 of the next season if the channel has it, else nothing. A creator's playlist order still comes first where it did. A tag or title part that equals the channel's own name in any language, or its handle, is not a topic (spaces, the article and ة/ه don't matter); series under it stay («ألش خانة ｜ إيران»). A part label between two separators leaves the drafted name with its number. When a dismissed group's key is gone, its dismissal moves to each new group most of whose videos it held; a group that was already open keeps its state, and **Show again** is final. | «السيرة 2 ｜ الحلقة 1» was followed by season 3; «ألش خانة» was suggested twice on its own channel; a change in how groups are keyed must not bring back what a creator set aside. |
| D23 | **A video uploaded twice** (owner, 2026-12-31). Suggestions offer one copy, and the picker offers none when the playlist or the ticked videos hold one. Two videos are copies when their titles are the same in every language both have, numbers included (separators, spacing, digit script and the order of the parts don't count), and their lengths, where both are known, are within 10 s or 5 %; a small spelling difference needs the same numbers and the same length to the second. A clip, a Short, a re-edit of another length, another episode name or another season with the same number is another video and stays. The copy offered: one already in the playlist or ticked, else a public one, else the first uploaded, else the lower id. Copies are left out before grouping, and a playlist that holds another copy counts for D8. Nothing is deleted or hidden: the picker's list shows every upload. **One name each:** two suggestions of one name are joined when their numbers go together (at most one in five repeated); otherwise the later one is named "… (2)" / «… (٢)». | An episode uploaded twice stood twice in the Suggested row, and ticking one made the other leave, because its number was then in the playlist. A series uploaded twice could lose its suggestion to a topic named after the speaker. |

## How grouping works

**Per-video keys (incremental, at write time).** Every write of a video object already runs a hook in `lib/search/sync.ts` (the duplicates scan uses it). A new hook computes the video's keys from the object it just wrote, with no extra read, and replaces its rows in `playlist_suggest_keys` when they changed (an input revision over titles, tags, channel and eligibility). A key is one of:

- `s:<pattern>` with the number left open (`lesson # fiqh`) and the number. A title with several numbers ("Part 2 – 2024") produces one key per position; the grouping step keeps the position most videos share, as `findSeriesNext` does.
- `t:<segment>`, the normalized title segment (D5).
- `t:<series> | <subtitle>`, a title's season: its first two named parts (D17).
- `s:<series part> | <part with #>`, a numbered part with the first part, the parts between skipped (D18).
- the number on a series name (D21): `s:<series> @<season> || #` an episode of a season, `t:<series> @<season>` a video of a season with no episode number, `s:<parts> || #` an episode with no season, `s:# || <part>` an episode number that comes first, `s:<series> # || *` the number on the name itself (`?#` when the title has another episode number, `+` when the part is not the first). Grouping picks the reading the channel's titles support.
- `g:<tag>`, the normalized tag (D5).

An ineligible video (D9) has its rows removed.

**Per-channel grouping (queued job).** `playlist-suggest.scan` runs per channel in bounded steps, through the admin-jobs queue (retry with backoff, DLQ, Errors › Retry, per-job state and log in videos admin › Jobs):

1. **backfill**: walks the channel's video rows in `content_ownership` (keyset by id, 50 per step), reads each R2 object and refreshes its keys when the input revision changed. This covers videos written before the hook existed. Steps resume from their checkpoint after a retry.
2. **playlists**: reads the channel's playlists (`channelPlaylistIds`, 25 per step) and records which video is in which playlist in `playlist_suggest_memberships`, for D8. While the playlist ownership index is incomplete (a fresh environment), the read queues its rebuild and the step looks again 15 seconds later, so a search started from **Find suggestions** never waits minutes behind a rebuild that takes seconds.
3. **group**: `SELECT key, COUNT(*) … WHERE channel_id = ? GROUP BY key HAVING COUNT(*) >= 3` over the index (an index range, never a bucket scan), the members of the candidate keys (bounded: 200 keys, 1,000 members each), then D2–D8, and writes the result to `playlist_suggest_groups` with a revision per group (a hash of its ordered members). Groups that vanished are deleted.

When a video write changes a channel's keys, the hook queues one regroup per channel per ten minutes (deterministic job id over channel and window), which skips the backfill and never counts as a full scan (D20). A Studio visit (the list or the picker) queues a full scan when the channel has never had one with the current keys version, or none in the last 7 days. Season keys are read for grouping even below three videos, so one video of a season is enough to mark its series part as an umbrella (D17). **Find suggestions** queues one on demand. A weekly reconciliation is not needed: the write hook and the visit trigger cover changes. Season and episode keys are read apart from the 200 candidate keys: counted among them, a channel with more than 200 subtitles lost some, and their videos fell into a topic of the bare series name (2026-12-31). The visit's scan is one a day **per keys version**, so a release with new keys rescans a channel already scanned that day.

**Limits.** The list reads `playlist_suggest_groups` only (one indexed seek per page of 25). Groups keep at most 1,000 members (`PLAYLIST_BULK_MAX`); the rest show as "and N more" and can be added from the picker. A channel with 50,000 videos and four keys each is 200,000 index rows; the group query reads only the channel's range of `idx_playlist_suggest_keys_channel`.

## Data

Search D1 (`SEARCH_DB`), migrations `0163_playlist_suggestions.sql` and `0167_playlist_suggest_full_scan.sql`:

| Table | Columns | Purpose |
|---|---|---|
| `playlist_suggest_videos` | `video_id` PK, `channel_id`, `input_revision`, `created_at`, `indexed_at` | Which revision of each video's keys is stored |
| `playlist_suggest_keys` | `channel_id`, `key`, `video_id`, `num` (nullable), `created_at`; PK (`channel_id`, `key`, `video_id`); index on `video_id` | Keys per video (above) |
| `playlist_suggest_memberships` | `channel_id`, `video_id`, `playlist_id`, `title`; PK (`channel_id`, `video_id`, `playlist_id`) | Which playlist each video is in, refreshed each scan |
| `playlist_suggest_groups` | `id` PK, `channel_id`, `group_key`, `kind` (`series` \| `topic`), `revision`, `title`, `title_en`, `title_ar`, `member_ids` (JSON, ordered), `member_count`, `numbers` (JSON), `updated_at`; unique (`channel_id`, `group_key`); index (`channel_id`, `member_count` DESC, `id`) | The current suggestions |
| `playlist_suggest_decisions` | `channel_id`, `group_key`, `state` (`dismissed` \| `created`), `playlist_id`, `actor_id`, `decided_at`; PK (`channel_id`, `group_key`) | D10, D11 |
| `playlist_suggest_state` | `channel_id` PK, `last_scanned_at`, `full_scan_version` (0167, default 0) | "Last checked"; whether the channel had its full scan with the current keys (D20) |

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

**Studio › Playlists** always shows a **Suggested** banner above the list (D20): "3 suggested playlists · Review" when there are some; "Looking through your videos…" while a search runs; else "No suggested playlists yet" ("Not checked yet" before the first search) with **Find suggestions** and **See suggestions**. It links to **Studio › Playlists › Suggested** (`/studio/{channelId}/playlists/suggested`):

- Header: title, "Last checked …" (relative time through the shared formatter), **Find suggestions** (queues a scan; shows progress while a job runs), a **Suggested / Not now** filter.
- One card per suggestion: kind badge (Series / Same topic), title (the other language in its own line, isolated with `<bdi>`), count and number range ("Lessons 1–12" / «١–١٢»), a strip of up to four thumbnails, **Review** and **Not now** (or **Show again** under Dismissed).
- **Review** opens the draft in place: the ordered member list with checkboxes (all ticked), number, thumbnail, duration and badges (Private, Unlisted, Draft, Scheduled, Short, "In «playlist»"); English and Arabic title fields prefilled (D12), each name in the field of its script (D19); visibility (Public, Unlisted, Private; default Public); **Create playlist** with the ticked count. On success: an inline notice "Created “{name}”" with **Open playlist**, and the card leaves the list.
- States: loading skeleton, empty ("No suggestions yet. We look for numbered series and shared topics in your videos."), error with **Try again**, scan running, scan failed (with **Try again**).

**Choose videos** (`VideoPicker`, in the playlist editor and the create form) gets a **Suggested** list under its help line when suggestions exist: up to 12 rows in the picker's own row style, each a checkbox row with thumbnail, title, number and reason ("Next in series", "Missing from series", "Related"). Ticking a row selects the video exactly like ticking it in the grid, and the other rows keep their places while they are still suggested. On the web, a video in the Suggested list is not listed again in the grid, which is filled up from the next videos; a search or a format filter still shows it. A tick in the grid refreshes the Suggested list only once the pointer or focus leaves the grid, so nothing moves under it. Two videos of one title on a page show when each was uploaded. The Apple, Android and desktop pickers still list a suggested video again below. The list is hidden when the switch is off, when it is empty, or when loading fails (a failed list never blocks picking). Built as rows, not a sideways-scrolling card strip: on a phone the strip squeezed titles to 64px; rows give them the full width.

### Strings

| Key | English | العربية |
|---|---|---|
| title | Suggested playlists | قوائم تشغيل مقترحة |
| intro | Playlists we put together from numbered series and shared topics in your videos. Review one, untick what doesn’t belong, and create it. | قوائم تشغيل جمعناها من السلاسل المرقّمة والمواضيع المشتركة في مرئياتك. راجِع واحدة، وألغِ تحديد ما لا يناسبها، ثم أنشئها. |
| banner | {count} suggested playlists | قوائم تشغيل مقترحة: {count} |
| bannerOne | 1 suggested playlist | قائمة تشغيل مقترحة واحدة |
| review | Review | راجِع |
| hide | Hide | إخفاء |
| notNow | Not now | ليس الآن |
| showAgain | Show again | أظهرها مجددًا |
| open | Suggested | المقترحة |
| dismissed | Not now | المؤجَّلة |
| filterLabel | Show | عرض |
| find | Find suggestions | ابحث عن اقتراحات |
| searching | Looking through your videos… | نبحث في مرئياتك… |
| lastChecked | Last checked {time} | آخر بحث {time} |
| neverChecked | Not checked yet | لم نبحث بعد |
| kindSeries | Series | سلسلة |
| kindTopic | Same topic | موضوع واحد |
| numberRange | Numbers {first}–{last} | الأرقام {first}–{last} |
| create | Create playlist | أنشئ قائمة التشغيل |
| createCount | Create playlist ({count}) | أنشئ قائمة التشغيل: {count} |
| creating | Creating… | جارٍ الإنشاء… |
| created | Created “{name}” | أُنشئت قائمة التشغيل «{name}» |
| openPlaylist | Open playlist | افتح قائمة التشغيل |
| titleEn | Name (English) | الاسم بالإنجليزية |
| titleAr | Name (Arabic) | الاسم بالعربية |
| nameRequired | Give the playlist a name in at least one language. | اكتب اسمًا لقائمة التشغيل بلغة واحدة على الأقل. |
| noneTicked | Tick at least one video. | حدّد مرئيًا واحدًا على الأقل. |
| visibility | Visibility | الظهور |
| public | Public | عامة |
| unlisted | Unlisted | غير مدرجة |
| private | Private | خاصة |
| videosHeading | Videos, in order | المرئيات بالترتيب |
| selectAll | Select all | تحديد الكل |
| inPlaylist | In «{name}» | في «{name}» |
| more | and {count} more | و{count} غيرها |
| privateBadge | Private | خاص |
| unlistedBadge | Unlisted | غير مدرج |
| draftBadge | Draft | مسودة |
| scheduledBadge | Scheduled | مجدول |
| shortBadge | Short | مقطع قصير |
| number | No. {n} | رقم {n} |
| emptyTitle | No suggestions yet | لا اقتراحات بعد |
| emptyBody | We look for numbered series and shared topics in your videos. | نبحث في مرئياتك عن السلاسل المرقّمة والمواضيع المشتركة. |
| emptyDismissed | Nothing set aside | لا شيء مؤجَّل |
| loadFailed | Suggestions couldn’t load. | تعذّر تحميل الاقتراحات. |
| scanFailed | The search stopped. Try again. | توقّف البحث، أعد المحاولة. |
| createFailed | The playlist couldn’t be created. Try again. | تعذّر إنشاء قائمة التشغيل، أعد المحاولة. |
| tryAgain | Try again | أعد المحاولة |
| loadMore | Load more | حمّل المزيد |
| pickerSuggested | Suggested | مقترحة |
| pickerHelp | Next in the series and related videos from this channel | التالي في السلسلة ومرئيات ذات صلة من هذه القناة |
| reasonNext | Next in series | التالي في السلسلة |
| reasonMissing | Missing from series | ناقص من السلسلة |
| reasonRelated | Related | ذو صلة |
| addVideo | Add {title} | أضِف {title} |
| removeVideo | Remove {title} | أزِل {title} |

Counts use the shared plural helpers in both languages; the strings above show the shape. The table is the shipped `apps/web/src/components/playlists/suggest/strings.ts`. Copy decided while building: the set-aside filter is "Not now" / «المؤجَّلة» (not "Dismissed" / «المتجاهَلة», which read as rejected); Arabic labels carry no ASCII parentheses («الاسم بالإنجليزية», «أنشئ قائمة التشغيل: {count}»), because Nahas's Amiri subset draws them unmirrored in right-to-left text.

## Edge cases

| Case | Behaviour |
|---|---|
| «الدرس ١», "Lesson 2", «الدرس الثالث» | One series if the text around the number matches in some language (D3, D4). Ordinals map to numbers. |
| "Part 2 – 2024", "Part 3 – 2024" | The varying position is the series number; the year stays in the pattern. |
| "Lesson 1" and "Lesson 11" only | Not a series (D2: three numbers needed). Never "1 → 11" by text. |
| The same video uploaded twice | One copy is suggested (D23); both stay in the picker's list. |
| Different videos with the same number | Both stay, ordered by upload date; the creator unticks one. In the picker, ticking one fills that number, so the other leaves the Suggested list and is in the grid. |
| Mixed Arabic and English titles, no translation | Separate series per language when each has three or more. |
| Video already in a playlist | Labelled; whole suggestion hidden at 80 % coverage of one playlist (D8). |
| Private, unlisted, draft, scheduled | Included and badged (D9). |
| Deleted, failed upload, moderation hold | Excluded; keys removed on the write that changes them; the next regroup drops them. |
| Channel with thousands of videos | Incremental keys at write time, bounded job steps, list read from materialized groups (Limits). |
| Group over 1,000 videos | First 1,000 by order; "and N more". |
| Dismissed, then new lessons upload | Stays dismissed (D10); **Show again** brings it back with the new lessons. |
| Video moved to another channel | Its keys move with the write (channel is part of the input revision). |
| Seasons «series ｜ subtitle ｜ episode» | One series per season, named «series ｜ subtitle»; never one suggestion for the shared series part (D17). |
| Season with its playlist, new episodes not added | Not suggested again; the picker suggests the new episodes for that playlist (D17, D14). |
| «series ｜ name ｜ part ٢» with a different name each time | One series by the numbered part, number order, gaps kept (D18). |
| Arabic-only titles | Drafted name in the Arabic field, English field empty (D19). |
| Older channel: videos from before the feature, never searched | Entry shown; the first visit runs the full scan, then suggestions appear (D20). |
| «ويبقى الأثر 2 ｜ 3. …», «ويبقى الأثر 4 ｜ 1. …», «محمد إلهامي ｜ ويبقى الأثر ｜ 12. …» | One series per season in episode order; the unnumbered season on its own; a season under three videos gives none (D21). |
| «فلسطين في دقيقة (٥٥) ｜ … ｜ اليوم ٣٣١», some with no number | One series by the number in brackets, then those with only a day, in day order (D21). |
| The same series with some titles in another language and no stored translation | Left out: nothing in the titles proves the match. Adding the translation groups them (D4). |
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
2. **Web Studio (AlUmmahNow, one PR on top of 1).** `components/playlists/suggest/` (`client.ts` with the job poller, `strings.ts`, `SuggestedPlaylists` with its cards and in-place review, `SuggestedVideosRow`); page `/studio/[channelId]/playlists/suggested`; banner in `PlaylistManager`; `VideoPicker` prop `suggestions`; en/ar strings; Playwright `apps/web/e2e/release/playlist-suggestions.spec.ts` (seeded series, create, dismiss/show again, picker tick, off state); frames in `review-shots/PLAYLIST-SUGGEST/<date>/head-<sha>/`.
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
- 2026-12-15: PLS-1 API in [AlUmmahNow#2545](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2545); PLS-2 Web Studio in [AlUmmahNow#2546](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2546) (stacked on #2545), with Playwright `apps/web/e2e/release/playlist-suggestions.spec.ts` (local stack) and frames in `review-shots/PLAYLIST-SUGGEST/2026-12-15/head-1d539081da/`.
- 2026-12-15: owner reports on older channels, seasons, the ten «أبجديات الثقافة للجيل» videos, Arabic names and the hidden entry → D17–D20 in [AlUmmahNow#2576](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2576) (search migration 0167), with the release E2E's older seasons channel and frames in `review-shots/playlist-suggest-seasons/2026-12-15/`.
- 2026-12-15: PLS-3 Core in [AlUmmahNowCore#97](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/97), which also adds `playlist_create_with_videos`. PLS-4 Desktop, PLS-5 Android and PLS-6 Apple wait for a Core release that contains it, because the apps pin released Core versions.
- 2026-12-31: owner reports on «ويبقى الأثر» (17 titles: season 2 = 3, 8, 12, 15; season 3 = 5, 6, 7, 13; season 4 = 1, 2, 4, 5, 7, 13), «فلسطين في دقيقة» (21 titles, two incomplete lists) and «وبعدين» (9 titles, none) → D21 in [AlUmmahNow#3056](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3056): keys version 3, no migration. Compared before and after on the public titles of both channels (486 and 872 videos).
- 2026-12-31: D22 in [AlUmmahNow#3058](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3058): the player's next video, the channel's own name, drafted part labels and lasting dismissals. Keys version 4, no migration. On the public titles of the two channels above, sampling every third video, the next video was found for 29 of 162 (3 before) and 202 of 291 (1 before).
- 2026-12-31: owner report of an episode twice in the picker's Suggested row → D23 in [AlUmmahNow#3073](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3073): keys version 5, no migration. Reproduced through the scan, the route and the picker with the titles above; the channel's own videos were not read.
