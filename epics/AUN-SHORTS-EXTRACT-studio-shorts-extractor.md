[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Studio Shorts extractor

| | |
|---|---|
| **ID** | `AUN-SHORTS-EXTRACT` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (shared-types, api-videos, media, admin-api, admin-web, web); native Studio apps later through [AlUmmahNowCore](../repos/AlUmmahNowCore.md) |
| **Status** | **planned**. Spec, architecture and stories on this page; nothing built. Waits for the owner's answers in [§14](#14-owner-decisions) |
| **Last updated** | 2026-12-08 |
| **Origin** | Owner request 2026-12-08 (relayed by the orchestrator): "studio feature that allows users to extract videos from their uploaded videos, mostly shorts, 1-3 mins, where they can pick start and end time, and a job does the cut from all video qualities and create the new short, they also can choose a vertical frame for it" |
| **Related** | [CHAT-SHORTS](CHAT-SHORTS-shorts-rule.md) (the Short rule, `SHORT_MAX_SECONDS = 180`), [AUN-CREATOR-STUDIO](AUN-CREATOR-STUDIO-web-creator-studio.md) (the Studio editor this builds on), [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [CHAT-CREATOR-TIERS](CHAT-CREATOR-TIERS-creator-tiers.md), [AUN-COST](AUN-COST-cost-monitoring.md), `AUN-SHORTS-SUGGEST` (epic 2: suggested moments; hands off to this page by URL, [§5.1](#51-entry-points)) |
| **Linear** | Not imported yet. The stories in [§13](#13-stories) are ready to import |

## Goal

- From any of their ready videos, a creator makes a **new Short**: they pick a start and an end (5 s to 3 min), a **vertical frame**, and a title. A background job cuts the range from the best copy we have of the video and produces a complete new video: every HLS rung, the shared audio, the progressive MP4, a poster and the review extraction.
- The new Short is an ordinary video. It goes through the same review, processing, drafts, scheduling and publishing rules as an upload. It names the video it came from, and viewers can open the full video at the moment the Short starts.
- Captions travel: the source's caption tracks are cut to the same range and attached to the Short.
- `AUN-SHORTS-SUGGEST` (epic 2) can open the extractor with a range already chosen, so taking a suggestion is one click.
- Like every creator feature, it has its own switch (off by default and [hidden when off](../guides/product-rules.md#hidden-when-off)) and an admin-managed per-tier monthly allowance ([T1](decisions.md#t1-plans-are-admin-managed)). Normal creators are never billed for it ([creators upload free](decisions.md)).

## Decisions (SE-series)

Built to these recommendations; the owner may change any of them ([§14](#14-owner-decisions) lists the open ones).

| ID | Decision | Why |
|---|---|---|
| SE1 | **The cut renders a new mezzanine file once, and that file becomes the Short's kept original.** The Short then goes through the normal upload transcode (`ladderFor` → `ffmpegArgs` → `mp4Args` → stills → review extraction), exactly as Studio's "Save as new draft" does today (`publishStudioDraft`). | A video without a kept original breaks rules we rely on: originals are never deleted, and re-processing, Studio editing, downloads and future ladder changes all start from it. The normal transcode also brings review frames and audio, thumbnail choices, source facts and format detection for free. The second encode costs about one cent for a 3-minute Short ([§10](#10-unit-cost)). |
| SE2 | **The cut reads only the range it needs.** The container seeks into the source over HTTP (`-ss` before `-i`) through the loopback reader already used for kept originals (`openOriginalInput`), instead of downloading the whole file the way Studio title exports do (`runStudioExport` → `download(source)`). It never writes a copy of the source to `studio-edits/<videoId>/original`. | A 90-second Short from a 2-hour lecture reads a few hundred MB instead of several GB, and stores nothing extra for the source. |
| SE3 | **Source priority:** (1) the media viewers see now when the source was edited in Studio (`studioMedia.active` → `studioSourceKey`), else (2) the kept R2 original (`MEDIA_ORIGINALS`), else (3) the first Bunny/CDN candidate (`handleSourceRequest`, which already prefers the original and falls back to Bunny's highest MP4). The job records which one it used. | The Short must match what the creator watched in the extractor. The original is the best quality; Bunny is a fallback for old videos without one. |
| SE4 | **Framing presets:** `crop` (9:16 window panned by `cropX ∈ [0, 1]`, default 0.5), `blur_fit` (the whole frame centred on a blurred, zoomed copy of itself, 9:16) and `original` (only for sources that are already vertical or square). Optional **1:1 square** for `crop` and `blur_fit` ([SE-D3](#14-owner-decisions)). No free rotation, zoom or keyframed pan in version 1. | Three presets cover talking heads (crop), slides, lectures and on-screen Quran text (blur fit, nothing is cut off) and phone footage (original). Keyframed reframing is a later story once usage shows a need. |
| SE5 | **The output is portrait and never upscaled.** Output size = the framed size of the source, capped at 1080×1920 (1080×1080 for square), even dimensions. `ladderFor` then gives the portrait rungs 360×640, 720×1280, 1080×1920 that fit. A 720p landscape source cropped to 9:16 is 406×720 → rungs 360×640 only, and the extractor says so before the creator starts. | Upscaling costs storage and looks worse. Our rule already says "never above the source". |
| SE6 | **The Short is a new video in the same channel, R2-only** (`initialMedia(['r2'])`, so `r2DecidesState` is true and R2 decides its state, as for every Studio draft). It is created as a **draft** with `format: 'short'` (the uploader override in `classifyVideoFormat`). The creator may instead ask for it to be published or scheduled once it is ready; it still passes review first. | One path for state, review and publishing. Bunny is not written for derived videos ([D2](D2-video-delivery.md) cost rule). The format override guarantees Shorts shelves even if a `blur_fit` source is borderline. |
| SE7 | **Allowed ranges:** 5 s ≤ length ≤ `SHORT_MAX_SECONDS` (180 s), start ≥ 0, end ≤ source duration, both on a 0.1 s grid. Default range: 60 s from the playhead (or from 0). | The Short rule says ≤ 3 min. Under 5 s is not a useful Short and costs a full job. |
| SE8 | **Exact cuts, not keyframe cuts.** The cut is frame-accurate because it is re-encoded (input seek to the nearest keyframe before `start`, then exact trim). | Stream copy can only cut at keyframes, up to 2 s off on our sources, and cannot reframe. |
| SE9 | **Captions are cut by a pure function in shared-types** (`sliceCaptionCues`): keep cues that overlap `[start, end)`, shift by `-start`, clamp to `[0, length]`, drop cues shorter than 200 ms after clamping. Published source tracks become **published** tracks on the Short (their text was already reviewed and is a subset); source drafts become drafts. Quran segments and markers are kept as they are. The creator can untick "Copy captions". | Captions are what make a lecture Short watchable without sound. Copying a subset of reviewed text needs no new review; the Short's own speech review still runs. |
| SE10 | **Attribution is stored on the Short** as `extractedFrom: { videoId, startSec, endSec }`. Viewers see "From: <full video title>" linking to the full video at `?t=<startSec>`, only while the source is public or unlisted and not deleted, held or restricted. The creator can switch the link off. | Viewers find the full lecture; a private or removed source never leaks through its Short. |
| SE11 | **Tracking lives in a D1 table `short_extractions`** (search D1) with the job state. The mezzanine and its spec live in `MEDIA_PRIVATE` under `studio-edits/<sourceVideoId>/shorts/<extractionId>/`, following the Studio export layout. | Studio lists past and running extractions per video and per channel; R2 objects alone cannot be listed cheaply by channel. |
| SE12 | **Gates:** switch `shortsExtract` (off by default; `requires: ['upload']`), the channel owner's tier field `shortsExtractPerMonth` (0 = hidden), channel role `video.edit` **and** `video.upload`, the upload session limits (`uploadSessionLimitMiddleware`) and the drafts limit (`studio.drafts.max`), exactly as `publishStudioDraft` charges them today. Over the monthly allowance: 402 `upgrade_required` with entitlement `studio.shortsExtract.perMonth`. | Every creator feature is tiered and admin-managed (T1). A Short is a new upload, so upload limits apply. |
| SE13 | **Blocked sources:** deleted, not `ready`, live or a live recording still ending, held or rejected in review, under an active report takedown, in a suspended or deleted channel, or audio-only. The API answers 422 with a reason code the UI shows plainly. | A Short must not republish content that review or moderation stopped. |
| SE14 | **Every create, retry and cancel writes a `channel_audit` row** (`short_extracted`, `short_extract_cancelled`) with the request's `origin` (the agent's `via` label when an agent or Studio assistant made the call, `teamAuditOriginJson`). The route is open to agents with the `studio:write` scope. | Team channels and agent use need the same trail as other Studio actions (AUN-AGENTS §8.3). |

## 1. What exists today (inventory, 2026-12-08)

Read from AlUmmahNow `origin/main` at `e9433c90c`.

### 1.1 Reused as is

| Piece | Where | What we use it for |
|---|---|---|
| Short rule | `packages/shared-types/src/video-format.ts`: `SHORT_MAX_SECONDS = 180`, `classifyVideoFormat`, `format` override | Range limit; the Short is created with `format: 'short'` |
| HLS ladder | `apps/media/container/ladder.mjs`: `ladderFor` (portrait rungs by short side, never above the source), `ffmpegArgs` (one decode, `split`, per-rung `scale`, CRF 23 + maxrate, shared AAC 128 k rendition, fMP4 single-file), `mp4Args` (360p progressive MP4 by stream copy), `stillsArgs`/`posterTime` | The Short's whole rendition, unchanged, through the normal upload transcode |
| Colour | `apps/media/container/colour.mjs`: `colourPlan`, `toSdrFilters`, `SDR_END` (HDR/HLG/PQ → BT.709 via a 33³ cube) | Tone-map HDR phone footage in the cut, before framing, so the mezzanine is SDR BT.709 |
| Range reads of originals | `apps/media/container/original-input.mjs`: `openOriginalInput` (loopback HTTP server, 64 MB slices, resume on drop) and `apps/media/src/originals.ts` (`originalIndex`, `serveOriginal` virtual concatenation of parts) | Seek into the source without downloading it (SE2) |
| Source choice | `apps/media/src/source-handler.ts` `handleSourceRequest` (kept original first, then Bunny/CDN candidates) and the Transcoder `source` handler with `edit` = `studioSourceKey(videoId, choice)` | Source priority (SE3) |
| Studio render job plumbing | `apps/media/src/studio-render.ts` (`handleStudioRender`: slot acquire, heartbeat, `MAX_STUDIO_RENDER_STARTS = 4`, `failStudioRender` → `reportNeedsAction`), `transcoder.ts` (`renderStudioExport`, `pollStudioExport`, `cancelStudioExport`, one DO per `studio:<videoId>:<exportId>:<runId>`) | Same queue, slots, run ids, restart limit, Errors page and cancel model for the new `short_extract` job |
| Draft publication | `apps/api-videos/src/lib/studio/publish.ts`: `publishStudioDraft` (claim object, `checkDraftAllowed`, `uploadSessionLimitMiddleware`, `stageDraftOriginal` → `originalPartKey`, `completeOriginal`, `createUploadRecord`, `markUploadComplete`, `studioCopiedFrom`) | Turning the mezzanine into a new draft video. Extended, not copied ([§4.4](#44-handoff-to-the-normal-upload-path)) |
| Studio access check | `apps/api-videos/src/endpoints/studio/projects.ts` `withProject` (video in the caller's channel, channel not deleted or suspended, `can(role, 'video.edit')`, publishing needs `video.upload` and a channel context) | Same check for the extract routes |
| Upload transcode queue | `apps/api-videos/src/lib/media/r2-delivery.ts` `enqueueTranscode` (reason `upload`, review extraction), `r2DecidesState`, `refreshR2Provider` | The Short's own transcode and state |
| Captions | `packages/shared-types/src/captions.ts`: `CaptionCue {startMs, endMs, segments}`, `captionCuesFromVtt`, `renderCaptionVtt`, `validateCaptionCues`, `CAPTION_LIMITS`; `apps/api-videos/src/lib/captions/drafts.ts` (`readTracks`, `listDrafts`, `saveDraftCues`, `publishDraft`) | Cut and attach caption tracks (SE9) |
| Feature switches | `packages/shared-types/src/feature-registry.ts`, `features.ts` (`USER_FEATURE_KEYS`, `FEATURE_OFF_BODY`) | `shortsExtract` switch and user feature key |
| Tiers | `packages/shared-types/src/creator-tiers.ts` (`CreatorTier`, bounds table, defaults); entitlement resolver in `apps/api-videos/src/lib/studioLimits.ts` (`resolveValue`, `checkNumericLimit`, `refused`) | `shortsExtractPerMonth` and its 402 |
| Channel activity | `channel_audit` (migration `0151_channel_audit_origin.sql` adds `origin`), `CHANNEL_AUDIT_ACTIONS` in `channel-roles.ts`, `teamAuditOriginJson()` in `lib/channelTeam.ts` | Audit rows with the agent `via` label (SE14) |
| Studio web | `components/studio/editor/StudioVideoEditor.tsx` (links under the edit form: "Edit video timeline", Analytics), `StudioTitlesEditor.tsx` (preview `<video>` over `video.playUrl` or `/api/studio-preview/...`), `StudioTimeline.tsx` (`formatMediaTimecode`, seconds inputs), `components/studio/videos/VideosTab.tsx` + `lib/studio/videos.ts` (`rowActions`, `VideoRowAction`, `actionHref`), page `app/[locale]/studio/[channelId]/content/videos/[videoId]/titles/page.tsx` (`requireStudioPage`, `can(access.role, …)`, `access.features`) | Entry points, page shell, preview player and timecode helpers |
| Copy | `packages/shared-types/src/i18n-studio.ts` (en + ar blocks, e.g. `timeline`) | New `shorts` block in both languages |

### 1.2 Extended

| Piece | Change |
|---|---|
| `apps/media/container/server.mjs` | New route `POST /short-extract` and `GET /short-extract` (state), beside `/studio-export` |
| new `apps/media/container/short-extract.mjs` | Pure argument builder `shortExtractArgs(spec, facts)` and `framedSize(...)`, unit-tested like `ladder.mjs` |
| `apps/media/src/index.ts` | Route `short_extract` messages (`shortExtractJobSchema`) to a new `handleShortExtract` |
| new `apps/media/src/short-extract.ts` | Copy of the `studio-render.ts` flow (slots, heartbeat, run ids, restart limit, fail → Errors page) for the new keys |
| `apps/media/src/transcoder.ts` | `extractShort(job)` / `cancelShortExtract()` on the Transcoder DO; outbound `short.internal` handler (spec read, mezzanine `PUT`, poster hint) |
| `packages/shared-types` | new `short-extract.ts` (schemas, keys, limits, `sliceCaptionCues`, `framedSize`); `VideoObject.extractedFrom`; `features.ts` + `feature-registry.ts`; `creator-tiers.ts`; `CHANNEL_AUDIT_ACTIONS`; `i18n-studio.ts` |
| `apps/api-videos/src/lib/studio/publish.ts` | Factor the body of `publishStudioDraft` into `publishRenderedDraft({ fileKey, claimKey, newVideoId, metadata, … })`, used by both Studio exports and Short extractions |
| `apps/api-videos` | Migration `0152_short_extractions.sql`, `lib/studio/shorts.ts`, `endpoints/studio/shorts.ts`, routes in `studio.router.ts`, media-event hook to finish an extraction when its Short's transcode reports |
| `apps/web` | New page `…/content/videos/[videoId]/short/page.tsx`, components under `components/studio/shorts/`, a link in `StudioVideoEditor`, row action `extractShort` in `rowActions` |
| `apps/admin-api`, `apps/admin-web` | Tier field, Errors page item type `short_extract`, Costs line |

## 2. User stories

- As a creator, I open one of my lectures, pick the 90 seconds about patience, choose **Blur fit** because the slide has text on it, and get a Short in my drafts a few minutes later, with captions.
- As a creator with a talking-head video, I choose **Crop**, drag the frame onto the speaker, and see exactly what the Short will show, including where the Shorts player's buttons will sit.
- As a channel editor, I can make Shorts from the channel's videos when my role allows editing and uploading; the owner sees in Activity that I did.
- As a viewer of the Short, I tap "From: <full video>" and the full video opens at the same moment.
- As a creator using `AUN-SHORTS-SUGGEST`, I click "Make this Short" on a suggestion and land in the extractor with the range and title filled in.
- As an admin, I set how many Shorts each tier may extract per month and see failed jobs on the Errors page with Retry.

## 3. Product rules

| Rule | Value |
|---|---|
| Length | 5 s to 180 s, 0.1 s grid. The UI nudges by 0.5 s (and 0.1 s with Shift / long-press) |
| Source states allowed | `uploadStatus === 'ready'`, not deleted, not live, review `cleared` or review off, no active takedown, channel not suspended or deleted, has a video stream |
| Source visibility | Any (public, unlisted, private, draft, scheduled): it is the creator's own material |
| Output | 9:16 (or 1:1) portrait, ≤ 1080 short side, SDR BT.709, H.264 + AAC, never upscaled |
| Short metadata | Title (required, ≤ the normal title limit), optional Arabic/English localized title, description, visibility, category and tags copied from the source and editable later in the normal editor |
| Visibility at creation | `draft` (default), `unlisted` or `public` on ready; `scheduled` is set later in the editor |
| Per-source limit | None beyond the monthly allowance; a creator may make many Shorts from one video. Identical requests (same source, range and framing within 1 s while one is running) return the running one |
| Concurrent jobs | 3 running extractions per channel (hard cap in code); a fourth answers 429 `too_many_running` |
| Undo | The Short is a normal draft: deleting it is the undo. Deleting a running extraction cancels it and refunds the allowance |
| Allowance counting | One per Short that reaches `ready`. Failed and cancelled extractions do not count |
| Source deleted later | The Short stays (it has its own original). The "From" link disappears |

## 4. Architecture

### 4.1 Flow

```
Studio (web)                api-videos                       TRANSCODE_QUEUE            media (Worker + DO + container)
─────────────                ──────────                       ───────────────            ───────────────────────────────
POST …/shorts  ───────────▶  gates (switch, role, tier,
                             source state, upload limits)
                             INSERT short_extractions
                               (status=queued)
                             PUT spec.json (MEDIA_PRIVATE)
                             audit row
                             send {kind:'short_extract'} ───▶  message  ─────────────▶  handleShortExtract: slot, heartbeat
                                                                                         DO short:<src>:<id>:<run>
                                                                                         container POST /short-extract
                                                                                           seek source (range reads)
                                                                                           cut + SDR + frame → mezzanine.mp4
                                                                                           PUT studio-edits/<src>/shorts/<id>/video.mp4
◀── GET …/shorts/:id (poll 5 s) ◀ status=rendering (from heartbeat / progress)
                             on mezzanine ready (DO → api-videos event,
                             or the next status poll):
                             publishRenderedDraft()
                               stage original part, createUploadRecord(draft,
                               format:'short', extractedFrom), markUploadComplete
                               → enqueueTranscode(reason 'upload') ─────────▶  normal transcode: ladder, MP4, stills, review extraction
                             copy cut captions → Short
                             status=processing
                             media event: Short ready ──────▶ status=ready, allowance +1, notify
```

### 4.2 The cut job (`short_extract`)

Message, in `packages/shared-types/src/short-extract.ts`:

```ts
export const shortExtractJobSchema = z.strictObject({
  kind: z.literal('short_extract'),
  sourceVideoId: recordId,
  extractionId: z.uuid(),
  runId: z.uuid(),
});

export const shortFramingSchema = z.discriminatedUnion('mode', [
  z.strictObject({ mode: z.literal('crop'), aspect: z.enum(['9:16', '1:1']).default('9:16'), cropX: z.number().min(0).max(1).default(0.5) }),
  z.strictObject({ mode: z.literal('blur_fit'), aspect: z.enum(['9:16', '1:1']).default('9:16') }),
  z.strictObject({ mode: z.literal('original') }),
]);

export const shortExtractSpecSchema = z.strictObject({
  runId: z.uuid(),
  supersedes: z.array(z.uuid()).optional(),
  source: z.strictObject({ videoId: recordId, choice: studioSourceChoice.optional() }), // choice set = Studio-edited media (SE3)
  startMs: z.number().int().nonnegative(),
  endMs: z.number().int().positive(),            // endMs - startMs ∈ [5_000, SHORT_MAX_SECONDS * 1000]
  framing: shortFramingSchema,
  output: z.strictObject({ width: z.number().int().positive().max(1080), height: z.number().int().positive().max(1920) }),
  posterMs: z.number().int().nonnegative().optional(), // relative to the cut; default = middle
});

export const shortExtractPrefix = (src: string, id: string) => `studio-edits/${src}/shorts/${id}/`;
// spec.json, video.mp4, runs/<runId>/heartbeat.json, runs/<runId>/failed.json — same shape as studio exports
```

**Container (`short-extract.mjs`, pure):** one FFmpeg run.

```
ffmpeg -nostdin -hide_banner -loglevel error
  -ss <start - preroll>   -i <source url>            # fast input seek; preroll = min(start, 3 s)
  -ss <preroll> -t <length>                          # exact trim after decode (frame-accurate, SE8)
  -filter_complex "<graph>"
  -map [v] -map 0:a:0?  -c:v libx264 -preset veryfast -crf 18 -maxrate 12M -bufsize 24M
  -pix_fmt yuv420p -r min(src fps, 60) -c:a aac -b:a 192k -ac 2
  -map_metadata -1 -map_chapters -1 -movflags +faststart mezzanine.mp4
```

`<graph>` = `[0:v] <toSdrFilters(plan)> , <framing> , format=yuv420p , SDR_END [v]`:

| Framing | Filter (W×H = `output`) |
|---|---|
| `crop` 9:16 | `crop=w=ih*9/16:h=ih:x=(iw-ih*9/16)*<cropX>:y=0,scale=W:H:flags=lanczos,setsar=1` |
| `crop` 1:1 | `crop=w=ih:h=ih:x=(iw-ih)*<cropX>:y=0,scale=W:H:flags=lanczos,setsar=1` |
| `blur_fit` | `split=2[bg][fg];[bg]scale=W:H:force_original_aspect_ratio=increase,crop=W:H,boxblur=luma_radius=min(h\,w)/20:luma_power=2,eq=brightness=-0.08[b];[fg]scale=W:H:force_original_aspect_ratio=decrease[f];[b][f]overlay=(W-w)/2:(H-h)/2,setsar=1` |
| `original` | `scale=W:H:flags=lanczos,setsar=1` (only a resize to even, capped dimensions) |

- `boxblur` instead of `gblur`: about 4× cheaper on a 1080×1920 frame at the same look once the background is scaled; the light darken keeps the foreground legible. A test fixture compares both before SE-3 lands.
- A source taller than wide with `crop` (rare: square to 9:16) crops width only when the source is wider than 9:16; otherwise `crop` behaves like `original`.
- **Rotation** is applied by FFmpeg's autorotate before the graph, so `displaySize` (ladder.mjs) is the size the UI shows.
- **Why the mezzanine is CRF 18 / 192 k:** it is the Short's original. The ladder re-encodes it at CRF 23; a near-transparent mezzanine keeps that second generation clean. At ≤ 3 min it is ≤ 270 MB at the 12 Mb/s cap.
- **Input:** the DO sets `source.internal` exactly as `pollStudioExport` does (`edit: choice` when the source was edited in Studio, otherwise the default handler, which serves the kept original and falls back to Bunny). For a kept original the container opens it with `openOriginalInput` (pinned upload id, 64 MB slices); for a Studio export or Bunny MP4 it gives FFmpeg the `http://source.internal/src` URL directly, which answers `Range` (Bunny's MP4 and our R2 reads both do).
- **Progress:** the container parses `out_time_ms` (`progressSeconds`, ladder.mjs) and the DO writes it into the heartbeat object every 15 s; the API turns it into `progress` 0–100.
- **No audio stream:** `0:a:0?` maps nothing and the Short is silent. The UI warns before the job.

**Worker (`short-extract.ts`):** the `handleStudioRender` flow with these keys. One DO instance per run (`short:<sourceVideoId>:<extractionId>:<runId>`), a slot from `slotsOf(env)` under the shared `readTranscodeLimit`, `MAX_SHORT_EXTRACT_STARTS = 4`, a 10-minute heartbeat, `failed.json` + `reportNeedsAction({ key: 'short-extract:<id>', title: 'Short extraction failed' })` on give-up. When the mezzanine is written, the DO posts `POST /internal/shorts/<extractionId>/rendered` to api-videos (service binding, same as the media events) so the handoff does not wait for a Studio poll.

### 4.3 Why not one pass straight into the Short's rendition

The brief asked whether the cut, framing and full ladder can be one FFmpeg pass that writes directly to the Short's rendition prefix. It can be built, and the media pipeline already does one decode → `split` → every rung. We recommend against it for version 1:

| | One pass to the rendition | Mezzanine → normal upload transcode (recommended) |
|---|---|---|
| Kept original for the Short | None; re-processing, Studio editing, downloads and future ladder changes would need the source video and the range forever | The mezzanine is the Short's original, staged with `originalPartKey` like any Studio draft |
| Review extraction (frames + audio for `VIDEO-REVIEW`) | Has to be rebuilt in the new route | Comes with `enqueueTranscode(reason 'upload')` |
| Source facts, thumbnail choices, format detection, `publishedMaster`, rung tracker, single-file vs segments, Errors page | All duplicated or forked | Unchanged code paths |
| Container time for a 3-min Short | ≈ 1 encode | ≈ 1.25 encodes (the mezzanine is one 1080×1920 encode at `veryfast`; the ladder's 360p and 720p rungs dominate anyway) |
| Extra cost per Short | — | ≈ $0.005–0.01 ([§10](#10-unit-cost)) |

If volume ever makes that cent matter, SE-12 (later) can add a "rendition hint" so the upload transcode skips its own decode of a mezzanine we just wrote. That is an optimisation, not a different design.

### 4.4 Handoff to the normal upload path

`publishStudioDraft` already does everything the Short needs, in a retry-safe way (claim object with etag, admission before media writes, `stageDraftOriginal`, `createUploadRecord`, `markUploadComplete`). SE-4 refactors it into:

```ts
publishRenderedDraft(c, {
  bucket, fileKey, claimKey,            // studio export or short mezzanine
  sourceVideo, ownerId, userId, newVideoId,
  record: { title, titleLocalized, description, descriptionLocalized, isDraft, format?: 'short', extractedFrom?, studioCopiedFrom? },
  steps,                                // the same injectable gates (admit, checkDraftAllowed, completeOriginal, markUploadComplete)
})
```

- Studio title exports call it with today's arguments; their tests (`studio-projects.spec.ts`) must pass unchanged.
- **The new video id is the extraction id** (as the export id is for Studio drafts), so a retried handoff finds the same record.
- `media: initialMedia(['r2'], { videoId })`: R2-only, so `r2DecidesState` is true; Bunny's dual-write setting does not apply to derived videos (SE6). If an environment has R2 transcoding disabled, the extract switch's `requires` cannot be satisfied and the feature stays hidden ([§8](#8-feature-switch)).
- The admission charge (`uploadSessionLimitMiddleware`, `checkDraftAllowed`) happens at **create time** (§5), not at handoff, so a creator learns about a limit before waiting for a render. The claim records `sessionCharged: true` so the handoff never charges twice.

### 4.5 Captions

```ts
/** Cues overlapping [startMs, endMs), shifted to start at 0 and clamped to the Short's length (SE9). */
export function sliceCaptionCues(cues: CaptionCue[], startMs: number, endMs: number, minMs = 200): CaptionCue[] {
  const length = endMs - startMs;
  return cues
    .filter((c) => c.endMs > startMs && c.startMs < endMs)
    .map((c) => ({ ...c, startMs: Math.max(0, c.startMs - startMs), endMs: Math.min(length, c.endMs - startMs) }))
    .filter((c) => c.endMs - c.startMs >= minMs)
    .map((c, i) => ({ ...c, id: `c${i + 1}` }));
}
```

- Published tracks: read the stored VTT, `captionCuesFromVtt`, slice, then write a draft on the Short with `origin: 'extract'` (new `CaptionDraftOrigin`) and publish it with `publishDraft` (so the served file is rendered by the same `renderCaptionVtt` with Quran markers and the QF credit). Drafts: slice the draft's cues and save as a draft.
- A cue cut in half keeps its whole text: splitting a sentence by time would invent new caption text. The clamped timing is what changes.
- Runs after the Short's record exists (handoff step), so a caption failure never blocks the video; it is reported and retried with the extraction.
- **Caption timing review** (`captionTimingReview` in Studio exports) is not needed: the slice is exact by construction.
- Unit tests: overlaps at both edges, cue exactly at the boundary, a cue longer than the whole Short, empty result, RTL languages unchanged, Quran segments preserved.

### 4.6 Poster

The normal transcode takes the poster at `posterTime` (10% in). For Shorts the extractor passes `posterMs` (default: the middle of the cut, or a frame the creator picked with "Use this frame"). SE-4 adds an optional `posterAtSeconds` to the upload record that `stillsArgs` honours when present; the creator can still change the thumbnail in the editor afterwards.

## 5. Data model and API

### 5.1 D1: `short_extractions` (search D1, migration `0152_short_extractions.sql`)

```sql
-- Short extractions (wiki AUN-SHORTS-EXTRACT §5.1). One row per request; the Short is target_video_id.
CREATE TABLE IF NOT EXISTS short_extractions (
  id TEXT PRIMARY KEY,                 -- uuid; also the new Short's video id
  channel_id TEXT NOT NULL,
  source_video_id TEXT NOT NULL,
  target_video_id TEXT,                -- set at handoff
  created_by TEXT NOT NULL,            -- the acting user
  owner_id TEXT NOT NULL,              -- the channel owner (tier, allowance)
  start_ms INTEGER NOT NULL,
  end_ms INTEGER NOT NULL,
  framing TEXT NOT NULL,               -- JSON shortFramingSchema
  output_width INTEGER NOT NULL,
  output_height INTEGER NOT NULL,
  source_choice TEXT,                  -- 'original' | export uuid | 'bunny' (SE3, recorded by the job)
  options TEXT NOT NULL,               -- JSON { title, titleLocalized, description, visibility, copyCaptions, linkToSource, posterMs }
  suggestion_id TEXT,                  -- AUN-SHORTS-SUGGEST hand-off, nullable
  status TEXT NOT NULL,                -- queued | rendering | processing | ready | failed | cancelled
  progress INTEGER NOT NULL DEFAULT 0, -- 0..100 of the render; processing reads the Short's transcode
  error TEXT,                          -- reason code only
  run_id TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  counted_month TEXT,                  -- 'YYYY-MM' (UTC) once ready: the allowance row
  origin TEXT,                         -- auditViaOf JSON, like channel_audit.origin
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  finished_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_short_extractions_source ON short_extractions (source_video_id, created_at);
CREATE INDEX IF NOT EXISTS idx_short_extractions_channel ON short_extractions (channel_id, status, created_at);
CREATE INDEX IF NOT EXISTS idx_short_extractions_owner_month ON short_extractions (owner_id, counted_month);
```

Expand-only. Retention: rows stay while the Short exists (they are its provenance); failed and cancelled rows are deleted after 90 days by the existing daily cleanup cron, along with their `studio-edits/<src>/shorts/<id>/` prefix.

### 5.2 `VideoObject`

```ts
/** AUN-SHORTS-EXTRACT: the video this Short was cut from (SE10). */
extractedFrom?: { videoId: string; startSec: number; endSec: number; extractionId: string; showLink: boolean };
```

- Served on `GET /api/videos/:id` as `extractedFrom: { videoId, startSec, title, url }` **only when** `showLink` is on and the source is public or unlisted, not deleted, not held, not restricted for the viewer. Otherwise omitted. Contract bump: minor (additive) in AlUmmahNowCore.
- Search index: `source_video_id` is not indexed for viewers. The Studio list can filter "Shorts from this video" through `short_extractions`.

### 5.3 Routes

All under the existing Studio router (`/api/studio`, `studio.router.ts`), with the channel taken from the Studio channel context (`c.get('channelId')`, set by `middleware/auth.ts`), exactly like `/api/studio/projects/:videoId/exports`. The brief's path `/api/studio/channels/:channelId/videos/:videoId/extract-short` is therefore spelled:

| Route | Does | Notes |
|---|---|---|
| `GET /api/studio/projects/:videoId/shorts/options` | What the extractor needs: source duration, display size, fps, has audio, chosen source (`original` / `edited` / `bunny`), allowed framings, the output size per framing, caption languages, chapters, allowance `{ used, limit, resetsAt }`, and whether the source is blocked (with the reason) | Cheap; read on page load |
| `POST /api/studio/projects/:videoId/shorts` | Create and queue: `{ startMs, endMs, framing, title, titleLocalized?, description?, visibility: 'draft'\|'unlisted'\|'public', copyCaptions = true, linkToSource = true, posterMs?, suggestionId?, idempotencyKey }` → `201 { extractionId, status: 'queued' }` | Gates in [§7](#7-security-and-checks). `Idempotency-Key` header (or body) reuses an existing row |
| `GET /api/studio/projects/:videoId/shorts` | Extractions of this source (newest first, 50 per page, cursor) | For the "Shorts from this video" list |
| `GET /api/studio/shorts?status=&cursor=` | The channel's extractions | For a Videos tab filter and the notifications drawer |
| `GET /api/studio/projects/:videoId/shorts/:extractionId` | `{ status, progress, error?, targetVideoId?, createdAt, … }` | Polled every 5 s by the page while running, with backoff to 15 s after 2 min |
| `POST /api/studio/projects/:videoId/shorts/:extractionId/retry` | A failed extraction gets a new `runId` (superseding the old one, as `queueStudioExport` does) | Not counted again |
| `POST /api/studio/projects/:videoId/shorts/:extractionId/cancel` | Queued or rendering: cancel the DO run (`cancelShortExtract`), status `cancelled`, refund the upload session if no Short record was created. Processing: answers 409 `delete_the_short` (the Short is a draft the creator deletes) | |
| `POST /internal/shorts/:extractionId/rendered` | From apps/media only (service binding + internal secret): runs the handoff | Idempotent |

Errors use the server message pattern ([O40](decisions.md#o40-server-written-error-messages)): `404 feature_off`, `402 upgrade_required` (`studio.shortsExtract.perMonth` or the upload/draft entitlements), `403 forbidden`, `409 duplicate_running` (returns the existing id), `422 source_not_ready | source_blocked | range_invalid | range_too_long | range_too_short | framing_not_allowed`, `429 too_many_running`, `503 storage_unavailable | queue_unavailable`.

OpenAPI (`apps/api-videos/openapi/v1.json`) and `packages/api-client` are regenerated in the same PR as the routes.

### 5.4 Status model

| Status | Meaning | Shown in Studio |
|---|---|---|
| `queued` | Spec written, message sent, waiting for a slot | "Waiting to start" |
| `rendering` | The container is cutting; `progress` 0–100 | "Cutting your Short… 42%" |
| `processing` | Handoff done; the Short's own transcode and review are running (its `studioStatus`) | "Processing" with a link to the draft |
| `ready` | The Short's `uploadStatus` is `ready` | "Ready" + Open / Edit / Publish |
| `failed` | Render or handoff gave up (`error` code), or the Short's transcode failed | "Failed" + Try again |
| `cancelled` | Creator cancelled before the handoff | removed from the list after 7 days |

The Short's own review hold or rejection shows on the Short itself, through the existing `ReviewStatus` component, not as an extraction state.

## 6. Product and UX design

Fanous design system components (`components/ui/*`: `Button`, `Input`, `Slider`, `RadioGroup`, `Dialog`, `Sheet`, `Badge`, `Toast`), tokens only, no raw colours. Every string in `i18n-studio.ts` under `shorts` in en and ar. Layout uses logical properties (`ms-`, `me-`, `start`, `end`) so RTL mirrors with no special code, **except the timeline, which always runs left-to-right** (time is LTR in both languages, as in `StudioTimeline` and the player's progress bar), with Arabic labels.

### 6.1 Entry points

| Where | Control | Shown when |
|---|---|---|
| Video edit page (`StudioVideoEditor`), in the link row beside "Edit video timeline" | **Make a Short** / **صنع مقطع قصير** | `features.shortsExtract`, role has `video.edit` + `video.upload`, the video is ready, not live, longer than 5 s |
| Videos table row menu (`rowActions` → new `'extractShort'`, `actionHref` → `${base}/${id}/short`) | **Make a Short** / **صنع مقطع قصير** | Same, for `published`, `drafts`, `scheduled` rows |
| The edit page of a Short made this way | "From: <source>" link back to the source's extractor list | `extractedFrom` present |
| `AUN-SHORTS-SUGGEST` cards (epic 2) | **Make this Short** | Deep link below |

Page: `app/[locale]/studio/[channelId]/content/videos/[videoId]/short/page.tsx` (server: `requireStudioPage(channelId, ['content','videos',videoId,'short'])`, `can(access.role, 'video.edit') && can(access.role, 'video.upload') && access.features.shortsExtract`; otherwise `notFound()` so the page does not exist when off).

**Deep link (the epic-2 handoff):** `…/videos/<videoId>/short?start=754.5&end=842&title=<urlencoded>&suggestionId=<uuid>&framing=blur_fit&cropX=0.42`

- Parsed by a pure `parseShortQuery(search, duration)` in `lib/studio/shorts.ts`: numbers in seconds, clamped and snapped to 0.1 s, `end - start` clamped to [5, 180]; an invalid value falls back to the default silently (never an error page). `title` ≤ the title limit, trimmed.
- The page opens with the range selected, the player seeked to `start`, and a "Suggested moment" badge. One click on **Create Short** sends it; `suggestionId` is stored on the row so epic 2 can measure acceptance.

### 6.2 Layout

**Desktop (≥ 1024 px):** two columns.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Back to video      Make a Short                        12 of 30 this month │
├───────────────────────────────────────────────┬──────────────────────────────┤
│  ┌──────── source preview (16:9) ─────────┐   │  Frame                        │
│  │░░░░░░░┌────────┐░░░░░░░░░░░░░░░░░░░░░░│   │  (•) Crop   ( ) Blur fit      │
│  │░░░░░░░│ 9:16   │░░░░░  dimmed outside │   │  ( ) Keep original (disabled) │
│  │░░░░░░░│ window │░░░░░  the window     │   │  Shape: [9:16] [1:1]          │
│  │░░░░░░░│ ⇆ drag │░░░░░                 │   │  ┌── Short preview ──┐        │
│  │░░░░░░░└────────┘░░░░░░░░░░░░░░░░░░░░░░│   │  │  live 9:16 render │        │
│  └─────────────────────────────────────────┘   │  │  + safe-zone lines │        │
│  ▶  12:34.5 / 58:10            [Use this frame]│  └───────────────────┘        │
│                                                │  Output: 1080 × 1920          │
│  Timeline (always LTR)                         │                               │
│  ▁▂▅▇▅▃▂▁▂▃▅▆▇▆▅▃▂▁▁▂▃▅▇  waveform             │  Title  [________________]    │
│  |ch.1 Intro   |ch.2 Patience      |ch.3 …     │  عنوان  [________________]    │
│  ▏cue▏cue ▏ cue▏▏cue                captions   │  Description [__________]     │
│        [■■■■■■■■■■■■■]  selection               │  Visibility (•) Draft         │
│        ⟦start          end⟧                    │     ( ) Unlisted ( ) Public   │
│  Start [12:34.5] −0.5 +0.5   End [14:04.5] −+  │  [✓] Copy captions (ar, en)   │
│  Length  1:30  ●  (5 s – 3:00)                 │  [✓] Link to the full video   │
│  [Play selection]  [Set start at playhead] …   │                               │
│                                                │  [ Create Short ]              │
├───────────────────────────────────────────────┴──────────────────────────────┤
│ Shorts from this video:  "On patience" · Ready · Open   |  "Dua" · Cutting 42% │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Phone (< 640 px):** one column. Preview (full width, with the 9:16 window), then the timeline with large handles (44 px touch targets), then start/end fields and nudges, then a "Frame" segmented control and the Short preview as a tappable thumbnail that opens a full-screen 9:16 preview sheet, then metadata, then a sticky bottom bar with the length badge and **Create Short**. Tablet (640–1023 px): the desktop layout with the side panel under the timeline.

### 6.3 Range picker

- **Timeline:** the whole source, zoomable (pinch, Ctrl/⌘ + wheel, and − / + buttons) down to 10 s across the width. Layers, each shown only when the data exists:
  - **Waveform** from a low-resolution peaks file (`studio-edits/<videoId>/peaks.json`, 20 peaks/s, made on first open by a small `audio_peaks` container job, then cached; until then the lane shows a flat line and a skeleton). Optional, story SE-10; the extractor works without it.
  - **Chapters** (`video.chapters`) as labelled bands; double-click a chapter to select it (clamped to 3 min).
  - **Caption cues** of the first published language as ticks; hovering shows the text. Snapping: handles snap to cue boundaries and chapter edges within 0.3 s (hold Alt to disable).
  - **Selection** with two handles and a draggable body (moves the whole range, keeps its length).
- **Fields:** Start and End accept `m:ss.s`, `h:mm:ss.s` or seconds (`formatMediaTimecode` to show, a new `parseMediaTimecode` to read), with −0.5 / +0.5 buttons (Shift: 0.1 s). "Set start at playhead" / "Set end at playhead" (`I` / `O` keys).
- **Length badge:** `1:30`, green between 5 s and 3:00; amber within 5 s of the limit; red with the reason when outside ("A Short can be up to 3 minutes" / «يمكن أن يصل طول المقطع القصير إلى ٣ دقائق»). Dragging stops at the limits instead of going red.
- **Play selection** loops the range in the preview (`L`); Space plays/pauses; ← / → step 1 frame paused, 1 s playing; in RTL the arrow keys keep time direction (← earlier) because the timeline is LTR, and this is stated in the keyboard help.
- **Default:** start = playhead (or 0), length 60 s or to the end of the video.

### 6.4 Frame picker

- **Crop:** a 9:16 (or 1:1) window over the source preview, full height, draggable horizontally; outside is dimmed 60%. `cropX` = window left / (frame width − window width), 0.5 = centred. Keyboard: focus the window, ← / → move 1%, Shift 10%, Home/End to the edges; screen readers hear "Frame position, 42 percent from the left" (and from the right in Arabic UI, mirroring the reading direction while the value stays left-based in the API).
- **Blur fit:** no window; the Short preview shows the full frame centred on the blurred background. Recommended automatically (a hint chip "Good for slides and text") when the video's category is a lecture/Quran category or the creator's last choice was blur fit.
- **Keep original:** enabled only when the source is vertical or square (`height >= width`); then it is the default.
- **Short preview:** a CSS reproduction of the job's filters on the playing `<video>` (crop: `object-fit: cover` + `object-position: <cropX*100>% 50%`; blur fit: a second `<video>` element mirrored from the first with `filter: blur()` behind a contained one; the second element is muted and follows `currentTime`). It is a preview, not the render; the label says "Preview".
- **Safe-zone guides** (toggle, on by default): lines and shaded areas where the Shorts player draws its controls: top 8% (header), bottom 18% (title, channel, actions), end side 14% (action buttons; flips side in RTL because our Shorts player mirrors). Values come from a shared constant `SHORTS_SAFE_AREA` that `components/shorts/` also uses, so the guides match our own player.
- **Output line:** "Output: 1080 × 1920" or, when the source is small, "Output: 406 × 720 (the source is 720p, so the Short will be 360p and up to 720p)" with the reason.

### 6.5 Metadata

- **Title:** pre-filled with the source title (or the epic-2 suggestion's title); the localized title field shows when the channel uses both languages (`titleLocalized`), with the existing Translate button when `inlineTranslate` is on.
- **Description:** pre-filled "From <source title>" plus the source's description's first paragraph; editable.
- **Visibility:** Draft (default) / Unlisted / Public. Public and Unlisted read "will be shown once it's ready and passes review".
- **Copy captions:** lists the source's caption languages that have cues in the range; unticking any language is allowed. Hidden when the source has no captions.
- **Link to the full video:** on by default; explains "Viewers can open the full video at this moment". Hidden when the source is private (it would never show), with a note that it will show if the source is made public later.
- **Allowance:** the header shows "12 of 30 Shorts this month" (or nothing on unlimited tiers). At the limit, the **Create Short** button is replaced by the plain fact "You've made 30 Shorts this month. More on 1 January." (no upsell; [hidden when off](../guides/product-rules.md#hidden-when-off) covers tiers with 0).

### 6.6 After Create

- Toast "Your Short is being made. We'll let you know when it's ready." and the new row appears in **Shorts from this video** with live status.
- The creator may leave; a notification (`studio` channel of the existing notifications) arrives on ready or failure, linking to the Short's edit page.
- On ready: **Open** (watch page / Shorts player), **Edit** (normal editor), **Publish** (when draft), and **Make another**.
- Failure shows the reason in plain words (e.g. "We couldn't read this part of the video. Try again, or pick a range a few seconds later.") with **Try again**.

### 6.7 Viewer side

- Shorts player and the watch page of the Short: a chip "From: <source title>" / «من: <العنوان>» under the title (Shorts overlay: in the bottom info block, not in the safe areas), linking to `/watch/<sourceId>?t=<startSec>`. Hidden when the API omits `extractedFrom`.
- The source's watch page does not list its Shorts in version 1 (SE-D7).

### 6.8 Accessibility

- All controls reachable by keyboard; handles are `role="slider"` with `aria-valuemin/max/now/text` ("Start, 12 minutes 34.5 seconds"); the selection body is a group with move instructions.
- Focus order follows the visual order; in RTL the side panel comes first visually and in DOM.
- Live region announces status changes ("Your Short is ready").
- Colour is never the only signal for the length badge (icon + text).
- Contrast meets WCAG AA in light and dark themes; motion (the looping preview) stops with `prefers-reduced-motion`, and the preview needs a Play press.

## 7. Security and checks

Checked in this order on `POST …/shorts` (cheap first):

1. Signed in (`AuthenticatedRoute`); agent gate when the caller is an agent token or a marked Studio call (`studio:write` scope).
2. Switch `shortsExtract` on, else `404 feature_off`.
3. Video exists, not deleted, in the caller's Studio channel context, else 404 (never reveal other channels' videos).
4. Channel not deleted or suspended; role has `video.edit` **and** `video.upload` (`withProject(..., publishing = true)`), else 403.
5. Channel owner's tier allows it (`shortsExtractPerMonth > 0` or unlimited), else `404 feature_off` (hidden when off).
6. Source checks (SE13), else 422 with the reason.
7. Body validation: range on the 0.1 s grid, 5 s ≤ length ≤ 180 s, end ≤ source duration + 0.05 s; framing allowed for the source shape; title present and within limits; text passes the same `metadata` checks as uploads (the title/description text guard of the review pipeline runs on the Short's record as for any upload).
8. Running extractions for the channel < 3, else 429; a duplicate running request returns 409 with its id.
9. Monthly allowance: `count(*) from short_extractions where owner_id = ? and counted_month = ?` plus running ones < limit, else 402 `upgrade_required` (`studio.shortsExtract.perMonth`). Running ones are counted so parallel requests cannot exceed it.
10. Upload limits: `uploadSessionLimitMiddleware` (hourly, daily, concurrency for the owner's tier) and `checkDraftAllowed` (`studio.drafts.max`), the same gates as `publishStudioDraft`. The charge is recorded in the claim so the handoff never charges twice; cancel before handoff refunds it (`keepStudioDraftSession` logic in reverse).
11. Insert the row, write the spec with `onlyIf: { etagDoesNotMatch: '*' }`, send the message; on a send failure write `failed.json` and answer 503 (as `queueStudioExport` does).
12. Audit row `short_extracted` with `teamAuditOriginJson()`.

Other points:

- **Isolation in the container:** the DO's outbound handlers allow exactly: read the one source (`source.internal`, pinned upload id for originals), read the spec, `PUT` the one mezzanine key. No internet (`enableInternet = false`), as for every media job.
- **FFmpeg arguments** are built from validated numbers only (no strings from the user reach the command line; the title never goes to the container).
- **Review:** the Short goes through `VIDEO-REVIEW` as an upload (frames + audio + text), whatever its source's state. A Short from a cleared video can still be held (e.g. a crop that changes context). Rejected Shorts follow the normal appeal flow.
- **Moderation actions on the source after extraction** (takedown, strike) do not delete the Shorts automatically; moderators see "Shorts made from this video" on the admin video page (SE-11) and can act on them in one step.
- **Privacy:** a Short made from a private video is a new draft visible only to the channel; the "From" link is never served while the source is private.
- **Abuse:** the allowance, the 3-running cap and the upload limits bound container use per creator; the Costs page shows `short_extract` container time per day ([AUN-COST](AUN-COST-cost-monitoring.md)).

### 7.1 Security checklist

- [ ] Route returns 404 (not 403) for videos outside the caller's channel context.
- [ ] Role check requires both `video.edit` and `video.upload`; tested for owner, admin, editor, viewer and a removed member.
- [ ] Tier 0 and switch off both hide the page, the link, the row action and answer `404 feature_off`.
- [ ] Allowance cannot be exceeded with parallel requests (test with 5 concurrent POSTs).
- [ ] Idempotency key and duplicate detection prevent double charges on retries.
- [ ] Internal `rendered` route rejects calls without the service binding secret.
- [ ] Container outbound handlers refuse keys outside the extraction prefix (403), tested.
- [ ] `extractedFrom` omitted for private/deleted/held/restricted sources, tested per case.
- [ ] Audit rows carry `origin` for agent and Studio-assistant calls.
- [ ] Captions copied only for languages present on the source; Quran markers keep their credit rendering.

## 8. Feature switch

Registry entry in `feature-registry.ts`, group **create**:

| Key | Name (en / ar) | Help: what people lose while it is off (en / ar) | Default | Toggle | Requires |
|---|---|---|---|---|---|
| `shortsExtract` | Make Shorts from videos / صنع مقاطع قصيرة من المرئيات | Creators can't make new Shorts from their videos. Shorts already made stay, and running ones finish. / لا يستطيع صنّاع المحتوى صنع مقاطع قصيرة جديدة من مرئياتهم. تبقى المقاطع المصنوعة، وتكتمل الجارية. | **off** | admin | `upload` |

- `jobs: ['short_extract']` so the Features page lists the job; `offline: 'lastKnownElseHidden'`.
- User feature key `shortsExtract` in `USER_FEATURE_KEYS`: on only when the switch is on **and** the channel owner's tier allows it **and** R2 transcoding is configured for the environment.
- Running jobs are not stopped when the switch goes off (the help text says so).
- Defaults: off on stage and production, on in QA ([SE-D1](#14-owner-decisions)).

## 9. Tier field

| Column | Meaning | Member | Creator | Unlimited | Bounds |
|---|---|---|---|---|---|
| `shortsExtractPerMonth` | Shorts a channel owner's channels may extract per calendar month (UTC); 0 hides the feature | 0 | 30 (proposed, [SE-D2](#14-owner-decisions)) | ignored (unlimited) | 0 – 10 000 |

- Added to `CreatorTier`, the defaults objects, the bounds table, admin-api validation and the admin **Tiers** editor with en + ar label and help ("Shorts made from videos each month" / «المقاطع القصيرة المصنوعة من المرئيات شهريًا»).
- The tier that applies is the **channel owner's** (like uploads and audio tracks), not the acting editor's.
- Entitlement key for overrides and 402 bodies: `studio.shortsExtract.perMonth`, resolved with `resolveValue` over channel then user, so admins can grant a channel more without changing its tier.
- No price anywhere in code: plans and any paid packs are admin-managed ([T1](decisions.md#t1-plans-are-admin-managed)); creators on normal tiers are never billed for this ([§10](#10-unit-cost)).

## 10. Unit cost

Rates are the ones on the admin **Costs** page (AUN-COST, read from Cloudflare's pricing at the time of writing: containers $0.000020 per vCPU-second, $0.0000025 per GiB-second, $0.00000007 per disk GB-second, R2 storage $0.015 per GB-month, R2 egress free). Code never holds these numbers; the Costs page computes spend from metered usage.

Per 90-second Short from a 1080p landscape source, on the `standard-4` instance the transcoder already uses (4 vCPU, 12 GiB):

| Item | Estimate | Cost |
|---|---|---|
| Cut + frame (one 1080×1920 `veryfast` encode of 90 s, plus seek reads) | ≈ 60–90 s of the instance | ≈ $0.007–0.010 |
| Normal transcode of the mezzanine (360p + 720p + 1080p rungs, audio, MP4 remux, stills, review extraction) | ≈ 120–180 s | ≈ $0.013–0.020 |
| Review (frames + speech, only where review is on) | same Workers AI path as an upload, ≈ 1.5 audio-minutes | ≈ $0.001 |
| Storage: mezzanine original (≈ 90–135 MB) + ladder (≈ 30 MB) + MP4 (≈ 5 MB) | ≈ 0.13–0.17 GB | ≈ $0.002–0.003 per month |
| Source reads | R2 Class B reads for 64 MB slices (a handful) | < $0.0001 |
| Egress | R2 custom domain | $0 |

**≈ $0.02–0.03 one-off and ≈ $0.003/month per Short.** A 3-minute Short roughly doubles both. 1 000 Shorts a month ≈ $25 of processing and $3 per month of added storage per month of Shorts. Idle cost is zero (no job, no container).

What we avoided: downloading the whole source (SE2) would add the source's full size to every job's disk and transfer time (a 2-hour 1080p lecture is ≈ 3–6 GB), and copying it to `studio-edits/<id>/original` would add that much storage per source.

## 11. Observability and operations

- Errors page item type `short_extract` (title "Short extraction failed", item = source video), with **Retry** calling the retry route as the owner; cleared on a later success.
- Logs: `[ShortExtract]` with `extractionId`, `sourceVideoId`, `source_choice`, render seconds, mezzanine bytes.
- Costs page: `short_extract` container time is part of the transcoder app; the job kind is a dimension in the daily usage row.
- Admin video page: "Shorts made from this video" (from `short_extractions`) and, on a Short, "Made from <video> at 12:34–14:04".
- Dead-letter: `al-ummah-now-transcode-dlq`, as every `TRANSCODE_QUEUE` kind.

### 11.1 Shorts jobs page

Videos admin → Operations → **Shorts jobs** (`/operations/shorts-jobs`, AlUmmahNow#2524) lists the exports of this epic beside the Short suggestion runs of AUN-SHORTS-SUGGEST:

- **Numbers for a range**: made, failed, working, cancelled, success rate, usual and average time, failures by reason, and how many came from a suggestion; this month's Shorts made against each creator's tier.
- **List** by state with counts and a channel filter; **an export's page** shows its part of the video, attempts, the media worker's render ("Cut, waiting for Studio" for a ready render), the Short and the month it counted in, the current attempt's log and **Earlier attempts**. Opening it marks a render that failed or went missing as `render_failed`, so it can be retried.
- **Retry** (a failed export whose video is still there; the owner's monthly Shorts checked again) and **Cancel** (stops the media worker and deletes an orphaned draft) need `creators:manage` and are audited.
- **Errors page**: an export that fails for a reason other than the creator's own limits or a cancel is `short-extract:<extractId>` with Retry (`POST /internal/shorts/extracts/retry`); a later success resolves it together with the media worker's `studio-export:<id>`.

## 12. Tests

- **Unit (shared-types):** `shortExtractSpecSchema` bounds; `framedSize` for 16:9, 4:3, 21:9, 9:16, 1:1, rotated phone video and small sources; `sliceCaptionCues` edge cases; `parseShortQuery` clamping and bad input.
- **Unit (media container):** `shortExtractArgs` snapshots per framing, HDR plan, no-audio source, 60 fps source; `-ss` placement (input seek + exact trim).
- **Unit (media Worker):** `handleShortExtract` decisions (start, running, ready, failed after 4 starts, superseded run cancelled, slot not granted → requeue).
- **API (`apps/api-videos/test/studio-shorts.spec.ts`):** every gate in §7 in order; allowance under concurrency; idempotency; cancel refunds; handoff creates an R2-only draft with `format: 'short'`, `extractedFrom`, the staged original part, and `markUploadComplete`; Studio title exports still pass (`studio-projects.spec.ts`).
- **Container fixture test (CI, Docker):** a 20 s 1920×1080 HDR10 fixture and a 1280×720 SDR fixture → crop/blur_fit/original outputs have the expected size, SDR tags, duration within ±1 frame, audio present.
- **E2E on the local stack (`apps/web/e2e/release/studio-shorts.spec.ts`)**, with its own data and cleanup: open a video's editor → Make a Short → set range by fields → Blur fit → Create → wait for ready → the Short is in Drafts, is classified as a Short, plays 9:16, has the cut captions, and its watch page shows "From" only after the source is made public. Deep link with `start/end/title/suggestionId` pre-fills the page. Arabic run checks RTL layout and LTR timeline. Screenshots in light/dark, desktop/phone, en/ar for the help page.

## 13. Stories

Ordered for PR-by-PR delivery. Each story is one PR in AlUmmahNow unless noted, behind the `shortsExtract` switch (off) until SE-9.

| Story | What | Phase | Repos | Depends on | Status |
|---|---|---|---|---|---|
| SE-0 | Spec, decisions, research (this page) | — | Wiki | — | done 2026-12-08 |
| SE-1 | shared-types: `short-extract.ts` (job, framing, spec schemas, keys, `framedSize`, limits, `parseShortQuery`), `sliceCaptionCues` + `CaptionDraftOrigin 'extract'`, `VideoObject.extractedFrom`, `SHORTS_SAFE_AREA`, `CHANNEL_AUDIT_ACTIONS` additions; unit tests | 1 | AlUmmahNow (shared-types) | — | planned |
| SE-2 | Switch `shortsExtract` (registry + user feature key) and tier field `shortsExtractPerMonth` (type, defaults, bounds, admin-api validation, admin Tiers field en + ar, entitlement `studio.shortsExtract.perMonth`) | 1 | AlUmmahNow (shared-types, api-videos, admin-api, admin-web) | SE-1 | planned |
| SE-3 | media: `short-extract.mjs` argument builder, container routes `/short-extract`, `short-extract.ts` Worker handler, Transcoder `extractShort`/`cancelShortExtract` with range-read input (`openOriginalInput`) and the SE3 source order, `rendered` callback; fixture test | 1 | AlUmmahNow (media) | SE-1 | planned |
| SE-4 | api-videos: refactor `publishStudioDraft` → `publishRenderedDraft` (no behaviour change for exports), `posterAtSeconds` on upload records honoured by stills | 1 | AlUmmahNow (api-videos, media) | — | planned |
| SE-5 | api-videos: migration `0152_short_extractions.sql`, `lib/studio/shorts.ts` (gates, allowance, create, status, retry, cancel, handoff, caption copy), `endpoints/studio/shorts.ts`, router, internal route, audit rows, OpenAPI + api-client; `studio-shorts.spec.ts` | 1 | AlUmmahNow (api-videos, api-client) | SE-1, SE-2, SE-3, SE-4 | planned |
| SE-6 | Viewer API + UI: `extractedFrom` served under the visibility rules; "From" chip on the watch page and Shorts player; Core contract minor bump | 2 | AlUmmahNow (api-videos, web), AlUmmahNowCore | SE-5 | planned |
| SE-7 | Studio web: `/short` page (range picker with fields, nudges, timeline with chapters and caption ticks, frame picker with crop window, blur-fit preview and safe zones, metadata panel, allowance, Shorts-from-this-video list with live status), edit-page link, Videos row action, deep link parsing, i18n en + ar, notifications | 2 | AlUmmahNow (web, shared-types) | SE-5 | planned |
| SE-8 | Admin: Errors page `short_extract` item with Retry, admin video page "Shorts made from this video" / "Made from", Costs dimension | 2 | AlUmmahNow (admin-api, admin-web) | SE-5 | planned |
| SE-9 | E2E release spec, help page with screenshots (en/ar, light/dark, desktop/phone), feature registry docs, wiki status; switch on in QA | 2 | AlUmmahNow, Wiki | SE-6, SE-7, SE-8 | planned |
| SE-10 | Waveform lane: `audio_peaks` job and cached `peaks.json`, timeline lane | 3 | AlUmmahNow (media, api-videos, web) | SE-7 | planned |
| SE-11 | Moderation: one-step action on a source's Shorts from the admin video page; report flow lists the source | 3 | AlUmmahNow (admin-api, admin-web) | SE-8 | planned |
| SE-12 | Native Studio (Apple, Android, Desktop): the extractor through Core, same API ([Studio parity](decisions.md)) | 4 | AlUmmahNowCore, AlUmmahNowApple, AlUmmahNowAndroid, AlUmmahNowDesktop | SE-7 | planned |
| SE-13 | Later, by data: keyframed pan (face tracking suggestion), multiple ranges into one Short, transcode hint to skip the second decode | 5 | AlUmmahNow | SE-9 | idea |

`AUN-SHORTS-SUGGEST` (epic 2) depends only on SE-7's deep link contract (§6.1) and SE-5's `suggestionId` column.

## 14. Owner decisions

Each question has a recommendation. Stories build to the recommendations unless the owner says otherwise.

| # | Question | Recommendation |
|---|---|---|
| SE-D1 | Default switch state at launch? | **Off on stage and production, on in QA** until SE-9 passes; then the owner turns it on |
| SE-D2 | Tier defaults for `shortsExtractPerMonth`? | **Member 0, Creator 30, Unlimited unlimited.** Creators are never billed for it; at ≈ $0.03 each, 30 a month is under $1 of processing per creator |
| SE-D3 | Offer 1:1 square as well as 9:16? | **Yes** (same code; useful for feeds that crop to square). 9:16 stays the default |
| SE-D4 | Default visibility of a new Short? | **Draft.** Unlisted and Public are one click away; nothing goes public without the creator choosing it |
| SE-D5 | Copy captions by default, and publish copied tracks that were published on the source? | **Yes and yes.** The text was reviewed on the source and the Short's own review still runs |
| SE-D6 | Show "From: <full video>" by default? | **Yes**, only while the source is public or unlisted, with a per-Short off switch |
| SE-D7 | List a video's Shorts on its watch page ("Shorts from this video")? | **Not in version 1.** Revisit with epic 2 |
| SE-D8 | Should channel editors (not only the owner) be able to extract? | **Yes, with `video.edit` + `video.upload`**, counted against the owner's allowance, shown in Activity |
| SE-D9 | Allow extracting from another channel's video (remix/duet)? | **No.** Own channel only; rights and attribution for cross-channel use are a separate epic |
| SE-D10 | Mezzanine + normal transcode (SE1) vs one pass into the rendition? | **Mezzanine** (§4.3): the Short keeps its own original and every pipeline rule, for about a cent more per Short |
| SE-D11 | When the source is taken down by moderation, should its Shorts be held automatically? | **No automatic hold**; moderators see the Shorts and act in one step (SE-11). Revisit if abuse appears |

## Sources

- Owner request 2026-12-08 (relayed by the orchestrator thread).
- Code at AlUmmahNow `origin/main` `e9433c90c` (2026-12-08):
  - `apps/media/container/ladder.mjs`, `colour.mjs`, `original-input.mjs`, `studio-export.mjs`, `server.mjs` (`runStudioExport`, `/studio-export`);
  - `apps/media/src/studio-render.ts`, `transcoder.ts` (`renderStudioExport`, `pollStudioExport`, outbound `source` and `studio` handlers), `source-handler.ts`, `originals.ts`, `index.ts`;
  - `apps/api-videos/src/lib/studio/projects.ts` (`queueStudioExport`, `fullSourceProject`), `lib/studio/publish.ts` (`publishStudioDraft`, `stageDraftOriginal`), `endpoints/studio/projects.ts` (`withProject`), `routers/studio.router.ts`, `routers/index.ts` (`/api/studio`), `lib/media/r2-delivery.ts` (`r2DecidesState`, `enqueueTranscode`), `lib/studioLimits.ts`, `lib/channelTeam.ts` (`teamAuditOriginJson`), `lib/captions/drafts.ts`, migration `0151_channel_audit_origin.sql`;
  - `packages/shared-types/src/video-format.ts`, `studio-export.ts`, `studio-edl.ts`, `captions.ts`, `features.ts`, `feature-registry.ts`, `creator-tiers.ts`, `channel-roles.ts`, `i18n-studio.ts`;
  - `apps/web/src/components/studio/editor/StudioVideoEditor.tsx`, `StudioTimeline.tsx`, `StudioTitlesEditor.tsx`, `components/studio/videos/VideosTab.tsx`, `lib/studio/videos.ts`, `app/[locale]/studio/[channelId]/content/videos/[videoId]/titles/page.tsx`.
- Wiki: [CHAT-SHORTS](CHAT-SHORTS-shorts-rule.md), [AUN-MULTI-AUDIO](AUN-MULTI-AUDIO-multiple-audio-tracks.md) (format, job and tier patterns), [AUN-PLAYER-LINKS](AUN-PLAYER-LINKS-in-video-links.md) (switch, tier and decision tables), [AUN-COST](AUN-COST-cost-monitoring.md) (container and R2 rates).
