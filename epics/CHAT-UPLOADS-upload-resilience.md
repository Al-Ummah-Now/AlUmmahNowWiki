[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Uploads survive deploys; upload rate limits

| | |
|---|---|
| **ID** | `CHAT-UPLOADS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **shipped** |
| **Last updated** | 2026-12-29 |
| **Origin** | Chat only: no repo doc defines this epic |

> Merged 2026-11-10 (#578, #583, #592, #606, #612, #613, #634, #680; rate limits #522, #623).

## Goal

Uploads resume after deploys and failures, never from 0; stuck uploads are flagged and repairable from admin; orphan Bunny videos are reaped; admin-configurable rate limits where retries don't count.

## Decisions and constraints

- [O26](decisions.md#o26-always-async-with-admin-visible-errors): Always async, with admin-visible errors (decided)
- **A finished file picked again is never a silent duplicate** (owner, 2026-11-13). The single uploader and the batch uploader both show **Already uploaded** with a link to the video. A second video is created only through the explicit **Upload again as a new video** action, which is in-page with no browser prompt. An unfinished file still resumes at its offset ([AlUmmahNow#1126](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1126)).

- **Uploads work over very slow and broken internet** (owner, 2026-12-28). When a line breaks, only the piece on its way is lost, so a client sizes its pieces to the line: at most 10 seconds of sending, never below the `minChunkSize` the server names ([#2932](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2932)). The website and each app do so from their own next release. The server cannot keep part of a piece, because Cloudflare hands a request over only when its last byte is there. How it works, what it costs and what was measured: [SLOW-UPLOADS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/SLOW-UPLOADS.md).
  - **Studio on Android, Windows and Linux has it.** Uploads that go on over slow and broken internet came with Android [`v2026.12.29`](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/releases/tag/v2026.12.29) ([AlUmmahNowAndroid#246](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/246)) and Desktop [`v2026.12.59`](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/releases/tag/v2026.12.59) ([AlUmmahNowDesktop#326](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/326)).
  - **A publish time that passes during the upload.** Studio asks for a new one, and the video stays private until the creator chooses: Android [`v2026.12.29.2`](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/releases/tag/v2026.12.29.2) ([AlUmmahNowAndroid#249](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/249)), Desktop [`v2026.12.61`](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/releases/tag/v2026.12.61) ([AlUmmahNowDesktop#332](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/332)). One setting the server refuses does not hold the others back.
  - The server and website parts below came with [#2937](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2937).
  - **An unfinished upload stays 14 days after its last piece.** Any piece that arrives whole starts the 14 days again. Waiting is not failing: nobody is told until the notice 2 days before. The server names the last day (`finishBy`) only while automatic deletion is on.
  - **An upload Bunny loses goes on.** It continues into our own storage and Bunny gets the whole file from there, in a queued job. The creator sees normal processing.
  - **A stopped upload says what to do next.** While its first bytes are in our storage: "Choose the same video file to continue". Only when nothing stored can be used: "Upload it again".
  - **Admins see every upload** in Media pipeline › Uploads: [help page](../help/videos-admin/en/media/uploads.md).
  - **Stale uploads** reads one page of results from the database, however many there are, and gives each reason in the page's language ([#2941](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2941)). The history of deleted uploads keeps a copy of the video's record only as long as its owner's account exists, or a case needs it ([#2942](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2942)).

- **Accepted video files** (issue [#1938](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/1938)). The web upload forms (single, batch, and a file dropped on either drop zone) accept **MP4, M4V, MOV, WebM, MKV and AVI** since [AlUmmahNow#1944](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1944), and **WMV and FLV** since [AlUmmahNow#1970](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1970): the list is MP4, M4V, MOV, WebM, MKV, AVI, WMV and FLV. A file is taken by the type the browser reports (MOV is `video/quicktime`, AVI is `video/x-msvideo` or `video/avi`) or, when the type is empty or generic, by its extension in any case; a type that names another kind of file is refused. The type sent to the server is the format's own, whatever name the browser used. One list feeds the file picker, the help text and the error messages in English and Arabic. The server's multipart upload checks the file's first bytes: an MP4-family file by its brand (HEIC, AVIF and M4A are refused), WebM and MKV by their EBML header, AVI by its RIFF form type, WMV by its ASF header (only with a video stream, so WMA audio is refused) and FLV by its signature.
  - **Real uploads on QA** ("Upload formats on QA" workflow, by hand, run 45531275468): every format of the list, plus WMV and FLV sent through the API, was encoded by Bunny and by our transcoder, and the 10 videos were deleted. That is what put WMV and FLV on the list.
  - Our ffmpeg transcoder was also run on 3GP, MPEG-2 and OGV (all transcode) and on MPEG-TS: a 30 s clip is fine, a 5 s clip fails at the stills step ([AlUmmahNow#1946](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/1946)). Those four stay off the web list.
  - Other surfaces: Desktop Studio takes mp4, mov, mkv, webm, avi, m4v, mts, ts, wmv, flv, 3gp, mpg and mpeg. Tools takes mp4, mkv, avi, mov, wmv, m4v, flv and webm. Android's picker is `video/*`. Apple Studio's picker takes `.movie` types, which leaves out MKV ([AlUmmahNowApple#101](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/101)).

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- PRs [AlUmmahNow#522](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/522), [AlUmmahNow#578](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/578), [AlUmmahNow#592](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/592), [AlUmmahNow#606](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/606), [AlUmmahNow#612](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/612), [AlUmmahNow#613](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/613), [AlUmmahNow#623](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/623), [AlUmmahNow#634](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/634), [AlUmmahNow#680](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/680), [AlUmmahNow#1126](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1126)

## Open questions

- None recorded in the sources.

## Sources

- [AlUmmahNow#578](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/578), [AlUmmahNow#592](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/592), [AlUmmahNow#522](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/522), [AlUmmahNow#2932](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2932), [AlUmmahNow#2937](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2937)

An upload with nothing stored is removed after 14 days without a notice. An upload that actually started and needs a re-upload still appears in the admin Errors page with Retry.
