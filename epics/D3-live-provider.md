[← Decision log](decisions.md) · [Epics](README.md) · [Home](../README.md)

# D3: Live provider

| | |
|---|---|
| **Status** | **Decided**, 2026-11-11 |
| **Decision** | **Both** providers ship to production together. New streams are assigned round-robin, and the choice is made on data |
| **Earlier recommendation** | Self-hosted RTMP/SRT ingest, packaged to HLS in the same R2 bucket as VOD |
| **Depends on** | [D2](D2-video-delivery.md), decided 2026-11-10 |
| **Source** | [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686) (merged 2026-11-10), [`docs/native-apps/EPICS.md`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md) §9 |

## Options

| Option | Notes |
|---|---|
| Bunny Stream Live | In preview. The 2025 live-streaming plan (Phase 2) assumed it. |
| Self-hosted RTMP/SRT → HLS in R2 | **Recommended.** Uses the R2 + CDN delivery decided in D2, so live and VOD share a bucket and a delivery path, and the replay becomes VOD without copying. |

The earlier recommendation was "follows D2", then the self-hosted option. On 2026-11-11 the owner decided to run both and compare them on real streams.

## Implementation (merged 2026-11-12)

- A provider-neutral live layer with a Bunny Live adapter and a self-hosted adapter ([#867](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/867)). Assignment modes: round-robin (default), weighted split, only Bunny, only self-hosted. A per-stream move beats a channel override, which beats the mode. A provider that is disabled, draining, at its concurrency cap, over its monthly budget or not configured hands the stream to the other.
- An admin **Live streaming** page: provider routing, overrides, sessions and a side-by-side comparison ([#871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/871)).
- **Studio Live** and **Go live** on the web, the live watch page, and QoE beacons tagged with the provider ([#872](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/872)). Encoders push RTMP or HTTPS HLS, whichever provider was assigned.
- Bunny Live is in preview with Bunny ([#874](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/874), open); see the open issues in the monorepo for its state.

## Production status (checked 2026-12-23)

**The self-hosted path is in production.** Checked from the release workflow and merged pull requests, not on the site itself.

- **The live host is attached.** Releases since [`v2026.11.14.6`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.11.14.6) attach `live.alummahnow.net` to api-videos ([#1367](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1367)), and the production smoke checks that the live edge answers. It passed in [`v2026.12.23.4`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.23.4).
- **Every release proves a real stream on stage** before production: ffmpeg pushes video, a viewer watches it live, the stream ends and the recording plays. In `v2026.12.23.4` it passed on its second try.
- **Creator tiers** ([#1373](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1373)) and the **viewer count** ([#1387](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1387)) are in production since `v2026.11.15`.
- **Going live from the Studio apps** uses the self-hosted path: a stream Bunny was given moves there when an app asks for HTTPS HLS and nothing has been sent yet ([#2692](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2692), `v2026.12.22`). See [E18](E18-studio-mobile.md) and [E19](E19-studio-desktop.md).
- **Still open:** Bunny's preview access ([#874](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/874)) and the server for [RTMP](#rtmp-for-self-hosted-streams-2026-12-24) ([#875](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/875)).
- **Unverified:** whether a creator's stream has played in production. Until that is known, the feature registry keeps `live-streams` as `rolling`.

## History: production status on 2026-11-14

**Built, rolling out, not live yet** on that date. The code has been in every production release since v2026.11.12.9.

**Why the owner saw nothing in prod Studio.** Live was only the second sub-tab of Studio → **Content** (Content opens on Videos), with no rail item and no dashboard link. It was not a permission (the channel owner holds `live.manage`/`live.moderate`), not a missing translation, and not a tier: no live tier gate existed until [#1373](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1373). Checked on QA as a seeded creator: rail Dashboard, Content, Analytics, Playlists, Customisation, Settings; quick links Upload, New post, Customise; tabs Videos | Live | Posts. [#1373](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1373) adds **Go live** to the rail and to the dashboard quick links.

Production also could not take a stream then:

- **Bunny Stream Live**: the live API returns 403 for the production library (400189) until Bunny grants closed-preview access. This is an **owner/vendor step** ([#874](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/874)). Meanwhile the router sends every stream to self-hosted, which works on its own.
- **Self-hosted host**: the production worker declared no `live.alummahnow.net` route, and no release step attached one. [#1367](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1367) makes the release attach `live.alummahnow.net` (and `live.stage.alummahnow.net`) to api-videos when it is missing. It also adds a release smoke check that the live edge answers `/time`. It reached production in `v2026.11.14.6`.
- **Ingest protocol**: the self-hosted edge takes **HTTPS HLS push**: ffmpeg directly, or OBS through *Custom Output (FFmpeg) → Output to URL* with `method=PUT`. Studio's Go live page and Help give the steps: see [Going live with OBS](#going-live-with-obs-the-steps).
  - Cloudflare takes no RTMP (OBS's default) without **Spectrum** (Enterprise or beta), so a small relay of our own takes it: see [RTMP](#rtmp-for-self-hosted-streams-2026-12-24).
  - The edge itself costs nothing when idle: it is the api-videos Worker plus R2. The relay is one small server.

**Proven end to end on QA.** [#1372](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1372) adds `apps/web/e2e/release/live-stream.player.spec.ts`:

1. Create a stream in Studio and read the server and key from Go live.
2. ffmpeg pushes real video (HLS fMP4 over HTTPS PUT).
3. Studio flips to "You're live", and a viewer's `/live/{id}` plays.
4. End the stream; the recording becomes a VOD and plays.

QA run 43655762702: live in about 4 s, VOD with 22 segments. The old `live-go-live.spec.ts` never sent video.

**Creator tiers** ([#1373](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1373), search migration 0054)
- Each tier has *Live streaming: allowed* plus hours a month, streams at once and longest stream.
- Defaults: Free (then called None) off; Creator 20 h / 1 / 240 min; Unlimited and super admins without limits.
- api-videos enforces the channel **owner's** tier: create and ingest 403 `live_not_in_tier`; start 402 `live_hours_used` or 403 `live_concurrent_limit`.
- The 5-minute live sweep ends a session past its limit. It also ends, per owner, streams over the at-once cap and every stream once the month is used, because the self-hosted edge goes live on the first segment even without Go live.
- Studio shows the month's usage, or why the owner can't go live with **Request access** → `/{lang}/upgrade`.

**Who may fetch a self-hosted stream's media** ([#1949](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1949)): the stream's record decides at the edge, [E17 §5.1](E17-live-in-apps.md#51-streams).

**Viewer count** ([#1387](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1387), AlUmmahNow#30)
- The watch page beats every 20 s with a random per-tab id, through api-videos, to a memory-only `liveviewers:<streamId>` object in the realtime worker. No D1, KV or storage writes.
- A viewer counts while beating (75 s time to live, for background tabs) and is counted out at once on `pagehide`.
- Abuse is bounded by a 60-beats-a-minute edge limit per IP and 50 counted viewers per network.
- The count shows on `/live/{id}` ("Watching now: N") and on Studio's Go live page.

## RTMP for self-hosted streams (2026-12-24)

**Works on QA with OBS and ffmpeg, moving to production** ([#875](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/875), [AlUmmahNow#2755](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2755)). On 2026-12-24 the owner approved a small Hetzner server for it. One server serves one environment, never two.

- **What a creator does:** the four RTMP steps in [Going live with OBS](#going-live-with-obs-the-steps).
- **How it works:** OBS → RTMPS → relay (`services/rtmp-relay`, a small Go program) → 2-second HLS pieces, not re-encoded → HTTPS PUT to the live edge → R2 → viewers through Cloudflare. The relay serves no viewers, stores no video and holds no platform secret; the edge checks every stream key before OBS is accepted.
- **Only the encrypted address** (`rtmps://`) is offered. Plain RTMP would send the stream key in clear.
- **Reconnects:** the stream goes on and the recording has every part, also when the picture size changed in between.
- **On and off:** `LIVE_RTMP_URL` in api-videos. Unset: Studio shows the HTTPS settings as before and RTMP appears nowhere. Apps ask for `?protocol=https-hls` and are not affected.
- **Watching it:** a check every minute opens an item on the admin Errors page after three failures.
- **Updates run from CI** ([AlUmmahNow#2798](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2798)), on the owner's request of 2026-12-24, so that nobody signs in to the server for them. A release that changed the relay puts it on the server; Actions → "RTMP relay: deploy" does it by hand, and also rolls back and moves the server between QA and production. It does not cut off a live stream unless told to, and goes back by itself when the new relay does not work. CI's key can start one fixed deploy program and nothing else; changing that program still needs a sign-in as root.
- **Set-up, update, rollback and what to do when it fails:** [`services/rtmp-relay/README.md`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/services/rtmp-relay/README.md).
- SRT is not offered.

## Going live with OBS: the steps

Studio's Go live page numbers these steps ([AlUmmahNow#2783](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2783)), and the site's Help repeats them under **Uploading and Studio → Go live with OBS**. The page shows only the steps for the address the stream has. The words are in `packages/shared-types/src/i18n-studio.ts` (`live.goLive.steps`). Change this section, Help and the page together.

### The server URL starts with `rtmps://`

1. In OBS, open Settings, then Stream. Choose the service “Custom”, then paste the server URL and the stream key.
2. In OBS, open Settings, then Output. Set “Output Mode” to “Advanced” and “Keyframe Interval” to 2 s, so viewers see your stream sooner.
3. On the stream's page in Studio, press **Go live**.
4. In OBS, press Start Streaming.

### The server URL starts with `https://`

1. In OBS, open Settings, then Output. Choose the output mode “Advanced” and open the Recording tab. Fill it in with the values under “OBS recording settings” on the stream's page.
2. On the stream's page in Studio, press **Go live**.
3. In OBS, press Start Recording. That sends your stream to the site. Don't press Start Streaming.

Keep the stream key private: anyone with it can stream to the channel.

### In Arabic

<div dir="rtl">

**إذا كان عنوان الخادم يبدأ بـ rtmps:**

1. في OBS افتح «الإعدادات» (Settings) ثم «البث» (Stream). اختر الخدمة «مخصّص» (Custom)، ثم الصق عنوان الخادم ومفتاح البث.
2. في OBS افتح «الإعدادات» (Settings) ثم «المخرجات» (Output). اجعل «وضع المخرجات» (Output Mode) «متقدم» (Advanced)، و«الفاصل بين الإطارات الرئيسية» (Keyframe Interval) ثانيتين، ليصل بثك إلى المشاهدين أسرع.
3. في صفحة البث في الاستوديو اضغط **ابدأ البث**.
4. في OBS اضغط «بدء البث» (Start Streaming).

**إذا كان عنوان الخادم يبدأ بـ https:**

1. في OBS افتح «الإعدادات» (Settings) ثم «المخرجات» (Output). اختر وضع المخرجات «متقدم» (Advanced) وافتح تبويب «التسجيل» (Recording)، ثم املأه بالقيم التي تحت «إعدادات التسجيل في OBS» في صفحة البث.
2. في صفحة البث في الاستوديو اضغط **ابدأ البث**.
3. في OBS اضغط «بدء التسجيل» (Start Recording)، فهو الذي يرسل بثك إلى الموقع. لا تضغط «بدء البث» (Start Streaming).

احفظ مفتاح البث سرًّا: من يملكه يستطيع البث إلى قناتك.

</div>

## Blocks

- [Epic 17](E17-live-in-apps.md): live in the apps (watch, chat, premieres).
- [Epic 18](E18-studio-mobile.md) story 18.7: going live from a phone.
- [Epic 19](E19-studio-desktop.md) story 19.7: the live control room.
- [Epic 29](E29-core-web-experience.md) story 29.17: live chat on the live watch page.
- [Epic 28](E28-ai-moderation.md) story 28.12: the live chat fast path.
- [Live streaming plan](LIVE-PHASES-live-streaming-phases.md), Phase 2: the go-live wizard (#126–#140), which needs rewriting if D3 isn't Bunny.
