[← Home](../README.md)

# Video delivery

How a video gets from an upload to a viewer's player: Bunny Stream, the R2 + Cloudflare CDN path beside it, which one a play uses, and how URLs are signed. Read from [AlUmmahNow](../repos/AlUmmahNow.md) `main` on 2026-11-12.

Sources in the monorepo: [media delivery runbook](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/RUNBOOK.md), [R2 delivery plan](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/R2-DELIVERY-PLAN.md), [keeping our own originals](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/ORIGINALS.md) and [Bunny libraries and collections](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/operations/bunny-libraries.md). Background: decision [D2](../epics/D2-video-delivery.md) and epic [AUN-R2-MIGRATION](../epics/AUN-R2-MIGRATION-r2-video-migration.md).

## Two sources, side by side

Every upload goes to **Bunny Stream**, as before, and is also **transcoded into R2** and served through Cloudflare's CDN on `media.<env>.alummahnow.net` ([#893](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/893), [#894](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/894)). The owner chose to run both side by side before switching ([O32](../epics/decisions.md#o32-run-bunny-and-r2-side-by-side-before-switching)). R2 delivery is live on QA, stage and production since release `v2026.11.12.3` ([#948](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/948)).

```mermaid
flowchart LR
    upload["Upload<br/>(TUS via api-videos)"] --> bunny["Bunny Stream<br/>encode + CDN"]
    upload --> orig[("Our original<br/>(private R2)")]
    orig --> q[["Transcode queue"]]
    q --> media["apps/media Worker<br/>+ FFmpeg on Containers"]
    media --> r2[("Public and private<br/>media buckets")]
    r2 --> cdn["media.&lt;env&gt;<br/>Cloudflare CDN"]
    api["api-videos<br/>chooses the source"] -.-> player["Players"]
    bunny --> player
    cdn --> player
```

- **Transcoder.** `apps/media` is a queue consumer that runs FFmpeg in Cloudflare Containers and writes HLS renditions to R2. Private videos are served from the private bucket through the Worker's `/priv/*` route with a path token; public ones from the public bucket through the CDN.
- **Originals.** We keep our own copy of the upload, so R2 transcodes start at upload and no longer wait for Bunny ([#972](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/972)). For older videos the source is ranked from Bunny's metadata, 1080p MP4 first ([#955](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/955)), and the transcode waits for Bunny's encode instead of failing ([#964](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/964)).
- **Failures** are recorded per attempt, with where and why ([#968](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/968)). After three failures, or a fatal one, the video's `r2.status` is `failed` and the admin Errors page shows a needs-action item with Retry. Viewers keep playing Bunny.
- **Releases.** QA deploys `apps/media` on every push to `main`. Stage and production deploy it in `release.yml` after the other apps, then run a media smoke, and roll the media Worker back if the smoke fails. The CDN Cache Rule and Smart Tiered Cache are applied by the release, or by hand with the [`media-cdn.yml`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/.github/workflows/media-cdn.yml) workflow.
- **Release gate.** `media-delivery.spec.ts` uploads one short private clip per release run, waits for the R2 transcode and fetches the signed playlists and segments from the media host ([#1016](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1016)). Other E2E run accounts are never transcoded, to save container time. A transcode still queued at the deadline fails the run, and it must start within 2 minutes of being queued. Right after each media deploy, the stage and production smoke starts one real transcoder container and rolls the media Worker back if it doesn't start, or takes over 60 s ([#1409](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1409)).
- **Start failures and deploys.** A job that can't start (the container fails to start, or every instance is busy) is tried again after 15 s, 30 s, 1 min, 2 min, then every 5 min. After 9 tries (about 24 minutes) it is marked failed, with an Errors page item and **Transcode again**. A job that already ran and finds no container for its next attempt waits the same way for about two hours and keeps its attempt ([#2845](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2845)). A job cut off by a deploy or a platform restart starts again within 15 s without using up one of its 3 attempts. A sweep every 10 minutes (`*/10 * * * *` in api-videos) queues again any job queued for over 1 hour or transcoding for over 6 hours, and flags it on the Errors page ([#1409](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1409); `apps/api-videos/src/lib/media/r2-delivery.ts` `sweepMediaJobs`). Background: on 2026-11-14/15 a transcoder image missing one file crashed at every start; stage jobs never ran and two production jobs waited 4 to 7 minutes.
- **Releases leave running transcodes alone.** The container image is named by a hash of its own files, so a release that does not change the transcoder deploys the same image and Cloudflare replaces nothing ([#2844](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2844); `scripts/release/transcoder-image.ts`).
- **A stopped long encode goes on where it was** ([#2846](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2846)). When the container does change, Cloudflare tells the running ones to stop and ends them 15 minutes later.
  - A source of 10 minutes or more (MP4, MOV, MKV or WebM) is encoded in 5-minute windows, with its sound in one pass beside them. Each finished window is saved in the private bucket under `transcode-work/`.
  - A container told to stop finishes and saves its window, then ends. The next attempt takes what is saved and encodes the rest. If a container is killed without warning, only the window it was in is lost.
  - An attempt that got further than any before it does not use up one of the 3 attempts, so any number of interruptions still ends in a finished video.
  - The joined files are what one pass writes: the same frames, times and keyframes, and the same sound file. Nothing serves the saved windows; they are deleted when the job ends, and after 7 days at the latest.
  - Shorter sources, and those that cannot be cut exactly, are encoded in one pass. If anything goes wrong in cutting or joining, the same attempt goes on as one pass, and a job's last attempt is always one pass.
- **A long video is encoded on several containers at once** ([#2857](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2857)). The encode sets how long a long video takes, and it keeps all four vCPU of its container busy.
  - The 5-minute windows are shared out: the job's own container and its helpers each take one after the other. The job's own container joins them once, in order, and does the rest of the job.
  - Helpers only take places of the transcode range that no job uses or waits for. When a short upload needs a place, the newest helper stops at once. With the default range (4–4) a lone long video gets three helpers, so raising the range's maximum makes long videos faster.
  - The job's Durable Object keeps the table of who has which window. A container that stops or goes silent loses only the window it was in. If the table fails, the job goes on in one container, and one pass is still the last resort.
  - An admin switch and a maximum per video (on, 8 machines) are under Media pipeline › Providers › Cloudflare R2 settings, **Long videos on several machines**. The troubleshooting page shows windows done, machines and time left.
  - Every window is encoded once, so the cost stays about that of one container. Measured on 73 minutes of 1080p film: 35.6 minutes with one container on the old code, 9.1 minutes with four, for about 18% less compute cost (the saving comes from the next point), with the same frames at the same times.
- **Review frames and speech** are taken from our own rendition, not from a second decode of the original, and the original's hash is read while the encode runs ([#2857](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2857)).

## Which source a play uses

**The API decides. Players never choose; they follow the list they are given** (owner decision 2026-11-12, [#1013](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1013); provider model in [`docs/media-delivery/PROVIDERS.md`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/PROVIDERS.md)).

- `GET /api/videos/:id` and playlist `videoItems` return `sources`: every ready provider's signed playlist, in the order to try. `playUrl` is `sources[0]`, for clients that only know one URL, and `thumbnailUrl` is its frame. `delivery` is `{ source }`, a label only. A creator's custom or legacy thumbnail stays as it is (`apps/api-videos/src/lib/media/playback.ts`).
- The order comes from the delivery rules in `global_settings` `ops/media-delivery.json`, merged global → channel (up to 200 channel overrides) → video (`mediaOverride` on the record). Each field an override sets replaces the global one. Playback is a priority order or a weighted split. A provider that is failing moves to the end of the list but is never dropped. A video with extra audio tracks plays R2 first. Production plays Bunny first until an admin changes it.
- The web player plays `sources` in order. On a decode error on the watch or Shorts page, it first reloads the same source once, one second past the failure. If that fails, or on another fatal error or a 15-second stall, it moves to the next source and reports the failure to `GET /api/videos/:id/playback?exclude=<provider>[,…]&reason=<code>` (`apps/web/src/lib/video/delivery.ts`). Players that keep only one URL call the same route and play the address it returns. That route decides again without the excluded providers, counts the failure against the provider's health and in `playback_fallback_daily`. Reasons: `manifest_4xx`, `manifest_5xx`, `network`, `cors`, `decode`, `unsupported`, `stall_timeout`, `other` ([#895](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/895), [#1006](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1006), [#2607](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2607)).
- Each decision is logged, fallbacks are counted per day, and players send QoE beacons per source. The admin **Delivery** page compares Bunny and R2 side by side: plays, fallbacks, QoE, transcoder load and daily cost inputs, with a realtime view of the last 60 minutes ([#896](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/896), [#897](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/897), [#1007](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1007)).
- Editors still get Bunny's `playUrl`, so Studio's thumbnail picker can find its frames ([#1031](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1031)).

**Rollback** for viewers is the delivery switch set to Bunny, which is immediate. "Transcode new uploads" in the same setting stops new R2 jobs.

## Signed URLs

- Bunny CDN token authentication is on in every library. R2 private paths carry a path token.
- **Signed URLs are made per response and never stored.** A stored signed URL expires and breaks. A thumbnail chosen in Studio used to be saved with its token and returned 403 hours later; the API now strips tokens on write and signs the unsigned form on every read. `scripts/release/repair-signed-bunny-urls.ts` (dry run by default) rewrites stored copies ([#1038](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1038)).
- **Share images are stable.** Every image that leaves our pages (`og:image`, `twitter:image`, oEmbed `thumbnail_url`, embed posters) is `https://videos.alummahnow.net/thumb/<videoId>.jpg` on our own domain. The route loads the public video and streams its current thumbnail from a freshly signed source. Social networks cache what they fetch, so a signed URL in a meta tag would break the preview a few hours later.
- "Block Direct Url File Access" must stay off in every Bunny library: with it on, Firefox and other no-referrer players get 403.

## Bunny libraries and collections

- **Production** uploads go to a new primary Bunny library (498994) since 2026-11-12. The older library (400189) is kept for existing videos only ([#954](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/954)).
- **QA and stage** share one test library (553336), told apart by a `[stage] ` title prefix.
- Every upload records its `bunnyLibraryId`. A video's library comes from that field, else from the host of its URLs, else the primary library. Every Bunny call for an existing video (signing, thumbnails, processing checks, deletes, TUS resume, R2 transcode sources) uses that library's keys.
- **Collections.** Every video is in a collection in its own library: its channel's collection, or its owner's collection for a channel-less upload. Collections are created on the first upload, renamed with the channel or display name, kept on soft delete and removed on purge.
- Deleting a channel record now removes its Bunny collections, in every deletion path ([#1086](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1086)). The [`bunny-orphan-collections.yml`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/.github/workflows/bunny-orphan-collections.yml) workflow finds older orphans ([#1092](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1092)).
- A queued backfill files existing videos into their collections. It has a dry run, and lists unreferenced Bunny videos without deleting them.

## Processing and readiness

- A video is ready at its **first encoded resolution**, not after 1080p ([#600](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/600)). While it processes, the watch page shows "Processing, ready soon", and public lists show only ready videos ([#596](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/596)).
- A processing-check queue loop checks new uploads every minute for the first ten minutes, with a sweep and repair endpoints ([#580](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/580), [#655](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/655)).
- Thumbnails keep the video's real aspect, and a daily check flags wrong-shape ones ([#614](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/614), [#654](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/654)).
- The admin video page's **Processing** card shows Bunny and R2 side by side, with per-rendition R2 progress and "Transcode again" ([#970](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/970), [#1011](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1011)). The owner also sees the R2 state ([#961](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/961)).

- **Why a transcode waits or fails** shows on the videos admin **Delivery** page, without Cloudflare access ([#1414](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1414), in review):
  - each job's state, attempt n of max, times, the reason in plain words, the raw error and its container;
  - containers in use and their health, and the transcode queue and its dead-letter backlog;
  - the media Worker's and the transcoder container's log lines, filtered by video or job id;
  - Retry now and Cancel, both audited and queued;
  - Errors page items for stalled jobs, with Retry now.

  Containers, queues and logs need a read-only Cloudflare token that a super admin sets in the panel. Without one, the panel shows the jobs from our own records and says the token is missing. It adds no running cost.

- **Media pipeline › Processing** (videos admin; [#2222](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2222)) lists the videos that are not ready, stuck or failed:
  - **One status per video, in words:** Uploading, Waiting for upload, Transcoding 62%, Queued for 12 minutes, Stalled since …, Failed (and why), Needs re-upload, Ready on Bunny only, or R2 failed but plays from Bunny.
  - **One next step per video:** Retry, Check Bunny again, Mark failed (with the reason the uploader sees), or Open logs.
  - **Details per row:** Bunny's state, the R2 job and the check loop.
  - **Filter chips with counts:** All, Transcoding, Queued, Stalled, Failed, Needs re-upload and Flagged. They apply at once and stay in the URL.
  - **Transcode history** keeps the list of transcodes.
  - **Summary at the top:** transcoding now, queued, the oldest wait, and failed in the last 24 hours. It updates while videos transcode.
- **Retry processing redoes the stuck work on each video's own path**, and the page shows the result for each video at once:
  - **R2 transcode failed, stalled, queued for over 30 minutes, or no Bunny copy:** the transcode is queued again, through the same queued, idempotent path as "Transcode again".
  - **A Bunny copy that is processing or failed:** Bunny is checked again.
  - **Otherwise:** the page says why, for example "waiting for the upload", "the file was not kept, ask the uploader", or "the stored file is not the one sent".

  Before this fix, Retry only restarted Bunny's check. That did nothing for R2-only or stalled videos, but the page still said "Retried".
- **Retry all in this view** shows the number of videos and asks first. It runs as the admin job `processing.retry-all` (retries, a dead-letter queue, and Errors with Retry).
- **Audit:** each retry that queued work is audited with its outcome.

## Embeds

- Embeds play the `playUrl` the API chose, like every other player ([#1013](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1013)).
- Shorts embed at the video's own ratio, with matching card and oEmbed sizes. `gesture=1` starts with sound after a click ([#1041](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1041)).
- The embed player fills its frame on the theme's night colour ([#1034](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1034)).
- Playlist embeds play the playlist's saved order from the queue API ([#858](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/858)).

## Public MP4

Each R2 rendition also has one progressive MP4, `pub/<id>/<rev>/video.mp4` (a stream copy of the 360p rung with the shared audio; renditions from before the three-rung ladder keep their 480p), which public videos give search engines as `contentUrl` ([D-SEO-11](../epics/AUN-SEO-search-visibility.md#d-seo-11-a-stable-contenturl), [#1181](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1181), [#1201](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1201)). Renditions made before it got the MP4 from a remux-only backfill on 2026-11-13 ([#1243](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1243), `scripts/release/mp4-backfill.ts`). Downloads are limited per IP by a zone rate-limit rule kept in `scripts/media-cdn/apply.ts` (10 per 10 s, block), which goes live once the release token has Zone WAF Edit. The Operations page shows the MP4 reads as their own R2 line.

## Rendition layout

Since ENCODE_LADDER v3 ([#2401](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2401)), the transcoder writes:

- **Rungs 360p, 720p and 1080p**, never above the source. 480p was dropped.
- **One file per rung, whatever the length.** Each rung is `<rung>/index.m3u8` plus one byte-range fMP4, `<rung>/stream.mp4` (`EXT-X-BYTERANGE`), instead of an init file and one file per 6 s segment. Until [#2554](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2554), a rung that could pass 4 GiB (one R2 upload; about 1 h 49 min at 1080p) fell back to init + segments. Now a file above 1 GiB goes to R2 in parts: see [Multipart uploads](#multipart-uploads).
- **One shared audio rendition.** The rungs are video only. The sound is encoded once, as `audio/index.m3u8` plus `audio/stream.mp4` (AAC stereo, 128 kb/s), and every rung points at it with `#EXT-X-MEDIA TYPE=AUDIO,GROUP-ID="aud"`. Each rung's `BANDWIDTH` in the master includes the audio.

Older renditions (init + segments, sound in every rung, 480p) keep playing unchanged.

**Size.** Every rung is encoded for constant quality up to its maximum rate, whatever the size of the source. The renditions of a strongly compressed video can together be several times its size. That is the owner's decision: best quality, no cap by source size ([TP-D6](../epics/decisions.md#tp-d6-renditions-are-not-capped-by-the-size-of-the-source)).

### Multipart uploads

The transcoder (`apps/media/container/multipart.mjs`) sends a file above 1 GiB through the media Worker as an R2 multipart upload in 512 MiB parts, the last one shorter ([#2554](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2554)). The steps are create, one PUT per part, then complete. The Worker side is `apps/media/src/multipart.ts`.

- **Retries.** Each step is retried on its own, so a failed part is resent alone, not the whole file.
- **No leftovers.** When the upload finally fails, the container aborts it. Abort is free in R2. The Transcoder also records every upload it opens and aborts any still open when the attempt ends, so a container that dies mid-upload leaves no parts behind.
- **Job retries.** A retried job encodes again and starts a new upload. The queue's retry, backoff, DLQ and Errors page rules are unchanged.
- **Failure details.** A failure carries where the upload stopped: the file, parts sent of all, the part that failed, and whether it was aborted. It shows as "Upload in parts" in the video's Delivery failure details and on the Errors page item.
- **Long videos never have to fit the disk** ([#2851](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2851)). Our container type has 20 GB of disk. A 1080p video at the ladder's maximum rates takes 4.5 GB an hour there with its MP4, so a long, detailed one did not fit. Now a video that could take more than half of the free disk (from about 1.7 hours of 1080p), or that does not say its length, is uploaded while it is encoded, in 64 MiB parts, and its renditions are never on the disk.
  - The file exists in R2 only once its upload is complete. Playlists come after it, then the master, then the ready state.
  - The MP4 is made from the uploaded 360p and sound. It is the largest file ever on the disk: about 10 GB for 24 hours. If it does not fit (from about 35 hours), the video is ready without it.
  - A retried job starts new uploads and fills them from the windows it saved.
  - A source that cannot fit fails before the encode, and the error says how much disk it needs.
- **Existing videos.** Videos already stored with segment files keep them and keep playing. Nothing is rewritten.
- **Checked past 4 GiB.** A 6 h 20 min, 6.85 GB rendition has 1,417 segments past 4 GiB. Its byte ranges tile the file, its last 40 s decode through the media Worker's range reads, and it uploads as 13 parts, 15 Class A operations.

### Pre-encoded uploads (D11)

Renditions encoded on the creator's computer (Desktop Studio, Tools) are accepted in the same layout, so they get the same storage saving. The older layout (init + segments, sound in every rung) is still accepted from clients that have not updated.

- **What the server checks.** It checks the single-file layout as strictly as the segment layout:
  - the playlist's byte ranges start at 0, follow each other with no gap or overlap, and end at the file's last byte (`byte_ranges`);
  - no file is over 40 GiB, the whole upload's own bound (`file_too_large`; 4 GiB before [#2554](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2554));
  - every rung is video only, and the audio rendition is AAC stereo with no video, within its bitrate;
  - the codecs, durations, keyframes, bitrates, colours and the ladder match;
  - the pictures and the sound match the original.

  Anything else is refused with its reason, and the server encodes the file itself.
- **Large files are uploaded in parts.** A `stream.mp4` over 32 MiB is uploaded in 32 MiB parts (`?part=1` … `?part=n`). The media Worker serves the parts to the container as one file.
- **Clients.** Tools uses the new layout when the server's `/encoding` settings include `hls.singleFile` and `hls.sharedAudio`. Desktop uses it once its Core pin includes `hls_package_rendition`. Apple and Android do not pre-encode.

**Objects stored per 1-hour pre-encoded video** (3 rungs, 6 s segments):

| | Objects | Audio stored |
|---|---|---|
| Before (init + segments per rung) | about 1,810 (600 segments + init + playlist per rung, plus the master) | 3 times, once in each rung |
| After (single file + shared audio) | 9 (playlist + `stream.mp4` for 3 rungs and the audio, plus the master) | once |

R2 charges every upload as one write. Uploading parts does not change the number of objects stored.

## Costs

Container seconds per job, R2 storage and operations, and media-host requests and cache status all show on the admin's Media pipeline › Delivery tab. Existing videos are backfilled into R2 by an admin from the videos admin **Media pipeline › R2 backfill** tab, which shows the estimated cost before anything runs and stops at a budget cap ([#1395](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1395), [#1399](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1399), in review). It costs nothing while no backfill runs.

## 2026-11-30 production transcode incident

The large-upload release discarded the FFmpeg result before the worker could mark the video ready. The container exited with code 1 when its completion handler read `result.timings`. Import sidecar jobs retried the terminal video failure and amplified notifications. The transcode queue was already limiting concurrent starts. [Read-only Media diagnostics](https://github.com/Al-Ummah-Now/AlUmmahNow/actions/runs/46538338787)

After [the fix](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2169) is released, open **Videos admin → Processing health**, select **Retry all failed R2 videos**, and confirm. This queues eligible failures from all pages and uses the existing transcode limit. Use **Retry** on a single row or **Transcode again** on its Errors flag. A successful retry resumes blocked import sidecars from the stored payload.

Stage stayed green because the R2 delivery and audio-track tests treated a job that still showed `transcoding` during retries as a slow encode and skipped. The release-gate follow-up makes QA and stage fail on media job retries, timeouts and required skips, and extends PR CI to verify the container's actual completion for downloaded and large ranged sources. [Release-gate fix](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2170)
