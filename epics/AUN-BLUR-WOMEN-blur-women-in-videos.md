[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# AUN-BLUR-WOMEN: Women are blurred in videos, with a switch on the video

| | |
|---|---|
| **ID** | `AUN-BLUR-WOMEN` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (`apps/media`, `apps/processor`, `apps/api-videos`, `apps/web`, `apps/admin-api`, `apps/admin-web`), [AlUmmahNowCore](../repos/AlUmmahNowCore.md), [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md), [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md) |
| **Status** | **proposed**: draft, nothing built, waiting for the owner's decisions (§13) |
| **Last updated** | 2026-12-31 |

> Owner, 2026-12-31: "can we do this, blur women photos realtime in videos on site and apps, and only allow non blur with a switch on the video itself?"

## 1. Goal

- Women shown in videos are blurred for every viewer, on the website and in every app, signed in or not.
- The only way to see them unblurred is a switch on the video player. There is no Settings entry, and no creator option that turns the blur off for viewers. This differs on purpose from the other religious features, which are opt-in through Settings.

## 2. What exists today

Read from `origin/main` on 2026-12-31 (AlUmmahNow `5e3f9236`, Android `285595f0`, Apple `3dcbb101`, Desktop `e2393ae2`).

| Area | Today | Source |
|---|---|---|
| Encode | FFmpeg on Cloudflare Containers: 360p, 720p and 1080p, one fMP4 file per rung, 6 s pieces, shared audio | `apps/media/container/ladder.mjs:105`, instance `standard-4` in `apps/media/wrangler.jsonc` |
| Long videos | Encoded in 5-minute windows that can be resumed and shared between machines | `apps/media/container/windows.mjs:12`, `split-encode.mjs` |
| Second host | Bunny Stream holds a copy too; the API orders the sources and players follow the list | `apps/api-videos/src/lib/media/playback.ts:191` |
| Review frames | Sampled every 2 s and at scene cuts, for checks before publishing | `apps/media/container/review.mjs:29` |
| Pictures | Poster (1280, 640), a 4 s animated preview, and thumbnail choices, all cut from the video | `ladder.mjs:323`, `ladder.mjs:346`, `thumbnail-choices.mjs:17` |
| Storyboard | None of our own: no scrubbing pictures in any app | code search |
| Downloads, X cards, search engines | One MP4 per video, `video.mp4` | `apps/api-videos/src/endpoints/downloads/downloads.ts:6`, `r2-delivery.ts:1217` |
| Live | Encoder at the creator's side pushes 1–2 s pieces to the edge, or Bunny; no server decodes the picture | `apps/api-videos/src/lib/live/providers.ts:140` |
| Web | Video.js 8; the system player in iPhone full screen | `apps/web/src/lib/video/videojs-setup.ts:49`, `fullscreen-pip.ts:99` |
| Android phone, TV | Media3 ExoPlayer, Chromecast through `CastPlayer` | `player/.../AunPlaybackService.kt:49`, `ui/AunVideoPlayer.kt:418` |
| iPhone, iPad, Apple TV, Mac | `AVPlayer`; system controls on iPhone and Apple TV, AirPlay, picture in picture | `AUNPlayer/PlayerSurface.swift:64`, `:119` |
| Windows, Linux, Samsung TV | Media Foundation, GStreamer, Tizen's own player | `WindowsMediaPlayer.cs`, `GstMediaPlayer.cs`, `TizenMediaPlayer.cs:88` |

## 3. The three ways, compared

- **Drawn by the player:** each video is checked once, a small timed track of areas is stored, and each player draws the blur over the picture.
- **Blurred version:** each video is checked once and a blurred version is made. The switch picks the version.
- **Checked on the device:** the viewer's own device looks for women while the video plays.

| Where it plays | Drawn by the player | Blurred version | Checked on the device |
|---|---|---|---|
| Web, desktop browsers | Works with a canvas over the video; late by a frame or more at cuts | Works | Heavy: about 180 MB of models to download, battery, late at every cut |
| iPhone browser, full screen | **Leaks**: the system player shows the bare video | Works | **Leaks** |
| Picture in picture (all) | **Leaks**: only the bare video goes into the small window | Works | **Leaks** |
| AirPlay, Chromecast | **Leaks**: the TV gets the original file | Works | **Leaks** |
| Android phone and TV app | Needs the frame effects path in ExoPlayer; slow TV sticks are a risk | Works | Too heavy for TV sticks |
| iPhone, iPad, Apple TV, Mac app | Apple's per-frame compositing is not offered for HLS streams; an overlay leaks in AirPlay and PiP | Works | Same limits |
| Windows, Linux | Possible with custom drawing in each | Works | Possible, heavy |
| Samsung TV | **Not possible**: the player draws to a hardware layer | Works | **Not possible** |
| Embeds, X cards, downloads, search engines | **Leaks**: they read the file | Works | **Leaks** |
| Older app versions already installed | **Leaks** until updated | Works: the address they are given is the blurred one | **Leaks** |
| Seeking, cuts, quality changes | A few clear frames are possible while the track loads or lags | None: the blur is in the picture | Clear frames until the check catches up |
| Original picture reaches the device | Always | Only after the switch | Always |

**Choice: the blurred version.** It is the only way that covers every place a video plays, including apps already installed.

### Making it cheap: only the pieces with women are made twice

The blurred stream is a playlist, not a second full copy. Pieces without a woman point at the clear file already stored. Only the 6 s pieces that show a woman are encoded again.

Tested on 2026-12-31 with pieces made by our own encoder settings and a playlist that goes clear → blurred → clear (`EXT-X-MAP` per change, byte ranges into two files):

| Player | Result |
|---|---|
| AVPlayer on macOS (the engine of our Apple apps) | Played to the end, no stalls, longest gap between frames 45 ms |
| Video.js 8.23.4 (the site's version), Chromium | Played to the end, no errors |
| Video.js 8.23.4, Firefox | Played to the end, no errors |
| FFmpeg | Decoded without errors |
| ExoPlayer, Media Foundation, GStreamer, Tizen, Chromecast | **Not tested yet**: story BW-1 |

If one engine refuses the mixed playlist, that engine gets a full blurred copy; nothing else changes.

The saving depends on the video. In the trial clips, chosen because they are full of women, all but the animated clip had a woman in every piece, so every piece was made twice (30–93% extra bytes; blurred pictures compress well). A talk with only men needs no second copy.

## 4. The trial

Run on 2026-12-31 on a Mac, on ten clips of 20–60 s (7.2 minutes in all) from the Internet Archive and the Blender open films. No footage left the machine, no one was identified and no face measurements were kept.

**How it was counted:** 12 evenly spaced frames per clip, labelled by eye. Only people easy to see were counted (roughly a fifth of the picture height or more). One reviewer; the check was tuned on the same clips, so these numbers are likely better than on new video.

| Clip | Shows | Licence | Women or girls missed | Men or boys blurred by mistake |
|---|---|---|---|---|
| panel | One woman speaking, 2015 | CC BY 3.0 (SPNN) | 0 of 12 | none shown |
| gathering | Hall and dinner crowd, 2024 | Public domain (VOA) | 0 of 22 | 8 of 33 |
| prayer | Prayer, speech, crowd, 2024 | Public domain (VOA) | 0 of 36 | 4 of 47 |
| lowlight | Film scenes, effects and dark rooms (Tears of Steel) | CC BY 3.0 (Blender) | 0 of 9 | 4 of 23 |
| drawn | Animation (Sintel trailer) | CC BY 3.0 (Blender) | 0 of 3 | none shown; an empty desert and a dragon were partly blurred |
| lecture | Small group, small old video | CC BY 2.0 | 0 of 36 | 8 of 30 |
| meeting | Women in headscarves, 400×300 | Public domain | 9 of 49 | none shown |
| street | Face-covered women, crowd, 400×300 | Public domain | 2 of 20 | 23 of 27 |
| school | Girls, boys, dissolves, 400×300 | Public domain | 4 of 37 | 6 of 14 |
| classroom | Girls, men on a stage, 400×300 | Public domain | 5 of 31 | 2 of 13 |
| **All** | | | **20 of 255 (8%)** | **55 of 187 (29%)** |

- **Clear, modern video (first five):** 0 of 82 women missed, 16 of 103 men or boys blurred by mistake.
- **Older, low-quality video (last five):** 20 of 173 missed, 39 of 84 blurred by mistake.
- **Why women were missed:** mostly small seated figures, people seen from behind in shadow, and people cut by the picture edge.
- **Flicker:** 19 times a clearly visible blur went away and came back within a second, in 7.2 minutes; 10 of them in the street clip.
- **Size of the track:** 0.1 to 1.4 MB per hour of video, compressed.
- **First version of the check** averaged one score over a whole track and was fooled by dissolves: a man's track carried over to a woman, who was then missed. Breaking tracks at dissolves, scoring in windows of 2.5 s each side, and blurring from 40% instead of 50% fixed that case.
- **Not tested:** men in a ghutra or thobe at a distance, women in a black niqab in modern video, sport, vertical video, sign-language insets. No clearly licensed clip was found for the first.

## 5. Speed and cost

Prices read on 2026-12-31: [Cloudflare Containers](https://developers.cloudflare.com/containers/pricing/) (about $0.40 an hour for a fully used `standard-4`), [R2](https://developers.cloudflare.com/r2/pricing/) (up to $0.0185 per GB a month, no delivery charge).

| | Value | Measured or estimated |
|---|---|---|
| Finding people, one picture, 4 processor threads | 0.22 s | Measured on a busy Mac |
| Woman or man, one person: full model / reduced model | 0.11 s / 0.04 s | Measured on a busy Mac |
| Whole check, reduced model | 1.3× the video length (one speaker), 1.9× (average clip), 3× (crowd) | Calculated from the measured parts |
| Whole check, full model | 1.6×, 2.9×, 6× | Calculated from the measured parts |
| Whole check on the Mac's graphics chip, full model | 0.6× the video length | Measured |
| Our container compared with the Mac | same speed to twice as slow | Estimated, not measured |
| Check and blurred pieces, per hour of video | about $1 to $2.50 | Estimated |
| Extra storage, per hour of video | up to 1.5 GB, about $0.03 a month | Estimated |

- The accuracy numbers in §4 come from the **full** model. The reduced one must pass the same test before it is used.
- For the existing library, a Mac with a graphics chip can do the check with no container cost: about 25 days of machine time for 1,000 hours.
- Fewer pictures a second in still shots, or a smaller person finder, would cut the cost. Neither is tested.

## 6. Behaviour

### 6.1 What is blurred

- Recommended: the whole person, girls included. The owner decides (§13).
- When the check is unsure whether a person is a woman, the person is blurred.
- The blur starts at the first frame of the shot: the whole video is checked before it is published, so a person can be recognised from later pictures too. In the trial this looked 2.5 s ahead, not over the whole shot.
- The blur is strong enough that a face cannot be made out, with soft edges.

### 6.2 Every other place a picture appears

| Place | Rule |
|---|---|
| Automatic poster, thumbnail choices, animated preview | Cut from the blurred version |
| Thumbnail a creator uploads, channel banner, community post pictures | Checked the same way; a blurred copy is shown. No switch there: the switch is only on the video |
| Profile pictures and channel pictures | Same check, blurred copy |
| Share cards, link previews, search engines, X player | Blurred copies only |
| Shorts | Same switch, in the column of buttons |
| Downloads and offline | The blurred file. A download made with the blur off saves the clear file |
| Embeds | Blurred, with the same switch inside the embedded player |
| Live | Recommended: the creator says beforehand whether women may appear. If yes, the whole picture is blurred until the viewer uses the switch. The recording is checked like any video. The owner decides (§13) |
| Storyboards | None exist; if added, cut from the blurred version |

### 6.3 The switch

- **Where:** in the player's control bar, beside captions. In phones' native full screen and on a cast TV, the choice made before stays in force.
- **When it shows:** only on videos where something is blurred. A video without women has no switch.
- **Look:** computer: a small switch with the words. Phone: an icon button (an eye; crossed out while the blur is on). TV: a round button in the row above the timeline, reached with the arrows, pressed with OK.
- **Words**

| | English | Arabic |
|---|---|---|
| Switch label | Blur women | تمويه النساء |
| Turned off (short message) | Women are shown in this video | النساء ظاهرات في هذا المرئي |
| Turned on again | Women are blurred | النساء مموّهات |
| Screen reader, on | Blur women, on | تمويه النساء، مفعّل |

- **How long:** this video only. The next video, a replay after leaving, and the next item of a playlist start blurred. Nothing is stored about the viewer's choice.
- **How it changes:** the player loads the other version at the same second. Until it is ready, the last blurred picture stays, so no clear picture appears by accident.
- **No extra question** is asked before the blur is turned off.
- **Keyboard:** the switch is a real switch control in the tab order, with a visible focus ring; state is said, not only shown by colour.

### 6.4 New videos

Recommended: a new video goes public only after its check. Studio shows "Checking the video" / «نفحص المرئي». Long videos are checked in the same 5-minute windows as the encode, so several machines can share one video. The owner decides (§13).

### 6.5 Creators

- Upload and Studio say once: "Women in videos are blurred for viewers. Viewers can turn this off on the video." / «تُموَّه النساء في المرئيات، ويستطيع المشاهد إيقاف ذلك من المرئي نفسه.»
- Studio's video page shows the blurred version with a list of the blurred people as positions on the timeline, never as named people.
- **Report a mistake:** the creator marks a stretch as "This is not a woman" or "A woman is not blurred here". A missed woman is blurred at once. Removing a blur waits for a moderator, because it shows someone to every viewer.
- Videos made by women, for women or about a woman get the same treatment. Sound is never changed.
- Viewers can use the same two reports from the video's Report menu.

### 6.6 When the check fails

- The check is a queued job with retries, backoff and a dead-letter queue, like every other job.
- The admin's **Media pipeline › Processing** lists it with the reason in words and a **Retry** button.
- A video whose check failed stays waiting; it is never published unblurred. A failed check on an older video leaves the video with its whole picture blurred.

### 6.7 Feature switch

`blurWomen` on the admin Features page, default off, until the library has been checked. While off, nothing about it is visible.

## 7. Data and API

- `video_blur` (D1): `video_id`, `rev`, `state` (`queued`, `running`, `ready`, `none`, `failed`), `model_version`, `reason`, `updated_at`; `none` means no woman was found.
- `blur.json` (private bucket, next to the rendition): for each stretch, times and rectangles. No pictures, no face measurements, no description of the person, no identity, no link between two videos.
- `blur/` beside the rungs: the second file per rung and its playlist; `video.mp4` gets a blurred twin.
- `GET /api/videos/:id`: `playUrl` and `sources` are the **blurred** version, so every client, old or new, is right by default. A new field `clear: { sources }` is present only when something is blurred; new clients show the switch when they see it.
- Clear addresses are signed and short-lived, also for public videos, so the clear file is not found by guessing a path.
- Bunny cannot hold a mixed playlist. A video with women plays blurred from R2; Bunny may still serve the clear version and videos without women. This is the rule extra audio tracks already follow ([MA4](AUN-MULTI-AUDIO-multiple-audio-tracks.md)).

## 8. How the check works

1. Decode the finished 720p rung (not the original a second time), 5 pictures a second, plus the first and last picture of every shot.
2. Find people (D-FINE-M).
3. Follow each person through the shot, and start again at every cut or dissolve.
4. About every 0.6 s per person, compare the picture with short descriptions of women, men, girls and boys (SigLIP 2), and average over 2.5 s each side. From 40% woman or girl, the person is blurred. Gaps of up to 2 s are closed so the blur does not flicker.
5. Write times and rectangles; throw every picture and every number about a person away.

It runs in our own container; no picture leaves our systems. It is a separate job from review ([AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md)) and shares its container work with [AUN-PRIVATE-MODERATION](AUN-PRIVATE-MODERATION-private-moderation-models.md).

| Part | Licence of code | Licence of weights |
|---|---|---|
| D-FINE-M, Objects365 (`ustc-community/dfine-medium-obj365`) | Apache-2.0 | Apache-2.0 |
| SigLIP 2 base 224 (`google/siglip2-base-patch16-224`) | Apache-2.0 | Apache-2.0 |
| ONNX Runtime | MIT | n/a |

Not used: Ultralytics YOLO (AGPL-3.0) and InsightFace's trained models (non-commercial research only).

## 9. Accessibility

- The switch works by touch, mouse, keyboard, remote and screen reader, with at least 48 px of touch area on phones.
- Captions and sign-language insets: a woman interpreting in sign language is blurred by the same rule, which removes the interpretation for deaf viewers until the switch is used. The switch is therefore never hidden in a menu.
- Text inside a blurred area becomes unreadable; the blur follows the person closely to limit this.

## 10. Law and store rules

Checked on 2026-12-31. This is a reading of the sources, not legal advice.

| Topic | What the source says | State |
|---|---|---|
| GDPR, special data | Biometric data is special when used to identify a person uniquely ([Art. 4(14)](https://gdpr-info.eu/art-4-gdpr/), [Art. 9](https://gdpr-info.eu/art-9-gdpr/)). The EDPB's example of a system that only classes people by gender, without templates that identify them, falls outside Art. 9 ([Guidelines 3/2019, consultation text](https://edpb.europa.eu/sites/edpb/files/consultation/edpb_guidelines_201903_videosurveillance.pdf); wording of the final version to be confirmed) | Fairly clear. It is still personal data: a legal basis, a notice and an impact assessment are needed |
| EU AI Act, ban | Sorting people by biometrics to infer race, politics, religion or sexual orientation is banned ([Art. 5](https://artificialintelligenceact.eu/article/5/)); sex is not in that list | Clear, as long as we never infer those |
| EU AI Act, high risk | Annex III lists biometric categorisation "according to sensitive or protected attributes" ([Annex III](https://artificialintelligenceact.eu/annex/3/)). Sex is a protected attribute in EU law. Those duties start on 2 December 2027 after the 2026 changes ([Orrick](https://www.orrick.com/en/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes)) | **Needs a lawyer** |
| EU AI Act, telling people | People exposed to biometric categorisation must be told ([Art. 50(3)](https://artificialintelligenceact.eu/article/50/)), in force since 2 August 2026 ([Goodwin](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force)). Whether people in someone else's video count, and how to tell them, is open | **Needs a lawyer** |
| Illinois BIPA | The Ninth Circuit held that face data that cannot identify a person, even if it predicts age and gender, is outside BIPA ([Zellmer v. Meta, 2024](https://blog.ericgoldman.org/archives/2024/06/facebook-defeats-bipa-face-scanning-lawsuit-zellmer-v-meta.htm)); an Illinois federal court let a similar claim proceed (Rivera v. Google) | Lower risk with no face measurements; **confirm with a lawyer** |
| Equal treatment | Showing women and men differently by default may be challenged under equal-treatment and public-accommodation laws | **Needs a lawyer** |
| Apple | No rule against blurring. Guideline 1.1.1 bars content that is discriminatory or demeaning about gender ([guidelines](https://developer.apple.com/app-store/review/guidelines/)) | No clear bar; a reviewer may ask |
| Google Play | No rule found against blurring; the hate-speech policy concerns content that demeans a group ([policy](https://support.google.com/googleplay/android-developer/answer/9878810)) | No clear bar; a reviewer may ask |

**Privacy notice, new paragraph:** "Videos are checked automatically by our own systems to find women, so that they can be blurred. We keep only where and when in the video the blur is drawn. We do not recognise who anyone is, and we do not keep face measurements." The check can be wrong, and the notice says how to report it.

## 11. Stories

| Story | What | Depends on |
|---|---|---|
| BW-1 | Play the mixed playlist on ExoPlayer (phone, TV stick), Windows, Linux, Samsung TV and Chromecast; fall back to a full copy where it fails | none |
| BW-2 | A larger labelled test set with clear licences (niqab, headdress, girls and boys, dark scenes, drawings) and a pass mark | none |
| BW-3 | Check job in the media container: queue, retries, dead letters, admin list with reason and Retry | BW-2 |
| BW-4 | Blurred pieces, playlist, MP4, poster, preview, thumbnail choices | BW-1, BW-3 |
| BW-5 | API: blurred by default, `clear` sources signed | BW-4 |
| BW-6 | Web player, Shorts and embed switch | BW-5 |
| BW-7 | Android phone and TV; Apple phone, TV and Mac; Windows, Linux, Samsung TV | BW-5 |
| BW-8 | Uploaded pictures: thumbnails, banners, post pictures, profile and channel pictures | BW-3 |
| BW-9 | Studio: preview and report a mistake; moderator queue | BW-4 |
| BW-10 | Live | BW-5 |
| BW-11 | Privacy notice, Help pages in both languages, legal review | none |
| BW-12 | Check the existing library, newest and most watched first, then turn the feature on | BW-4 to BW-9, BW-11 |

## 12. Tests

- Fixed clips with known people run on every change to the check: misses and wrong blurs may not get worse.
- End to end: a video with a woman has no clear address in the page, the API answer, the embed, oEmbed, the share image, the sitemap or the download before the switch is used.
- Player tests per app: switch on, off, seek, quality change, next video, cast, picture in picture, full screen.

## 13. Decisions for the owner

Asked on the [approval page](https://lawh.hamzalabs.dev/p/al-ummah-now/blur-women-in-videos). None is answered yet.

| Question | Recommended | Other choices |
|---|---|---|
| How much of a woman should the blur cover? | The whole person | Head and hair; face only |
| Should girls be blurred too? | Yes, treat girls like women: the check often mixed up the two | No, show young girls |
| What happens to a new video until it is checked? | Publish it after the check | Publish at once, fully blurred |
| What should live video do? | The creator says if women may appear | Check live on our servers; leave live unblurred for now |
