[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# AUN-BLUR-WOMEN: Women are blurred in videos, with a switch on the video

| | |
|---|---|
| **ID** | `AUN-BLUR-WOMEN` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (`apps/media`, `apps/processor`, `apps/api-videos`, `apps/web`, `apps/admin-api`, `apps/admin-web`), [AlUmmahNowCore](../repos/AlUmmahNowCore.md), [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md), [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md) |
| **Status** | **approved** 2026-12-31 (§13). Phase 1: the server's ground is in review, switched off everywhere. Turning it on waits for the order of work in §12 |
| **Last updated** | 2027-01-02 |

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

### The blurred version is a complete copy, and only part of it is encoded again

The draft let the blurred playlist point at the clear file for pieces without a woman. That does not fit the owner's rule: the clear file's address would stand in the blurred playlist, so anyone could read it there before using the switch.

- The blurred version is a complete set of files in its own folder with its own random name.
- Pieces without a woman are **copied** into it as they are (no quality loss, almost no computing). Only pieces that show a woman are encoded again.
- So the saving is in computing, not in storage: a video with women needs up to a second full copy.
- A video with no woman needs no second copy at all.
- Every playlist is then an ordinary one. The mixed-playlist test on other players (the draft's story BW-1) is no longer needed. The joins between copied and newly encoded pieces still need one test per player.

The draft's test of a playlist that goes clear → blurred → clear (AVPlayer, Video.js in Chromium and Firefox, FFmpeg, all without stalls) still shows that the joins play.

## 4. The trial and the bigger test

### The first trial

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
- **Not tested:** men in a ghutra, women in a niqab, sport, vertical video. The bigger test below covers the first.

### The bigger test

Run on 31 December 2026 and 1 January 2027, on the same Mac, one job at a time, with nothing paid. **18 clips, 77 minutes**, that were not used for tuning; the settings were fixed before on 5 other clips (19 minutes). Sources and licences are in §14.

**How it was counted:** 12 evenly spaced pictures per clip, labelled by eye. The pictures showed numbered boxes around the people the check had found, so the reviewer could see **whom** it found, but not whether it took them for a woman or a man. Only people who are easy to see were counted. One reviewer. The counts are people in pictures, so the same person can count several times.

| Kind | Blurred | Right or wrong |
|---|---|---|
| Women | **144 of 156** | 12 missed (8%) |
| Girls older than 10 | **16 of 19** | 3 missed |
| Girls up to about 10 | 23 of 25 | blurred, as the first version should |
| Girls hard to see or to place | 14 of 27 | 13 missed |
| Women with a covered face, photos | 29 of 29 | none missed |
| Men in a ghutra | 18 of 90 | 20% blurred by mistake |
| Other men | 26 of 221 | 12% blurred by mistake |
| Boys older than 10 | 20 of 64 | 31% blurred by mistake |
| Boys up to about 10 | 7 of 36 | 19% blurred by mistake |
| Not a person (statues, paintings, costumes, shadows) | 6 of 29 | 21% blurred by mistake |

| Clips | Women and girls of known age missed | Men and boys blurred by mistake |
|---|---|---|
| Ghutra, modern (`ghutra_saudi`, `ghutra_whitehouse`) | none shown | 2 of 64 |
| Ghutra, 1994 tape (3 clips) | none of known age shown | 26 of 149 |
| Arab family advertisement (`family_ramadan`) | 3 of 40 | 8 of 41 |
| Afghanistan, 2002, low quality | 1 of 8 | 0 of 4 |
| School film, 1950, black and white | 0 of 8 | 2 of 19 |
| Children and schools, modern (`children_us`, `children_race`, `children_peace`, `school_nepal`) | 5 of 40 | 19 of 61 |
| Crowd of children on a field (`school_field`) | 5 of 20 | 3 of 13 |
| Street festival and crowd (`crowd_riga`) | 2 of 19 | 4 of 24 |
| Dancers in long dresses (`folklorico`) | 1 of 41 | 4 of 6 |
| Meal and hall (`iftar`) | 0 of 17 | 1 of 16 |
| Animation, 1936 and 2021 | 0 of 7 | 2 of 14 |

**Why women and girls were missed (17):** 14 were rightly seen as women or girls and then thrown away by the rule that drops "not a person"; 2 were taken for a man or boy; 1 was not found at all.

**That rule is too strict.** Counted again on the same clips with the rule at 80% instead of 50% sure: 152 of 156 women, 17 of 19 older girls and 24 of 25 young girls are blurred, and 21 of 90 men in a ghutra, 37 of 221 other men and 12 of 29 objects by mistake. This second count was made after seeing the results, so it is a lead and **not** a test result. The new clips below confirm it.

### The check on new clips

Run on 1 January 2027 on **19 new clips, 37 minutes**, used neither for tuning nor in the test above, and counted the same way. Five of them show nobody large enough to count. The comparison was fixed before the results were read.

| Kind | "Not a person" at 50% sure (the test above) | At 80% sure | 80%, and the better man-or-woman decision |
|---|---|---|---|
| Women blurred | 58 of 79 | **68 of 79** | **68 of 79** |
| Men in a ghutra, by mistake | 14 of 25 | 15 of 25 | **5 of 25** |
| Other men, by mistake | 30 of 297 | 44 of 297 | **37 of 297** |
| Not a person, by mistake | 4 of 6 | 4 of 6 | 4 of 6 |

- **The looser rule is confirmed.** It blurs 10 more of the 79 women and, by mistake, 15 more of the 322 men. We take it.
- **What brings the men down:** more descriptions of men (ghutra and agal, keffiyeh, uniform, cap, hood), and a small learned step on the same picture numbers, half and half with the present answer. It was chosen among six ideas on the earlier clips, each clip judged by a step trained without it. There, 77 men and boys were blurred by mistake instead of 95, with the same number of women and girls. It was then measured **once** on the new clips. It adds no model and almost no time.
- **Women in a niqab stay blurred with it:** 29 of 29 in the photos. The lowest score is 65%, against 80% before, so a little of the margin is gone.
- **Why 11 women were still missed:** 7 were not found at all (students standing close together far away, and a dense crowd), 3 times an older woman with short hair was taken for a man, and 1 was a student in the same row.
- **How far to trust it:** 24 of the 25 men in a ghutra are from one black-and-white film of 1968. There were almost no children: no girls and 3 boys. The 80% and the last column were counted by a second program, which gives 46 instead of 44 other men at 80%.

**Against the pass mark:** 14 in 100 women missed (mark: 2), 20 in 100 men in a ghutra and 12 in 100 other men blurred by mistake (mark: 5). **Still not good enough.** Finding small people in crowds was tried next, see below. More examples of older women and of boys for the learned step are still to do.

### Small people in crowds

Run on 1 January 2027. Four ways were compared on 11 of the earlier crowd clips, and one was chosen there: **start following a person when the finder is 30% sure, not 45%**. On those clips it blurred 117 of 118 women instead of 105. Looking at the picture in four parts as well gave the same number of women for much more work, and larger pictures found fewer people.

The choice was written down first. Then the four ways were counted on **14 fresh clips from 14 other videos** (32 minutes; people were counted at chosen moments, each checked with 3 seconds on both sides). People were labelled by eye before any result was read.

| Kind | Now (45%) | **Chosen (30%)** | 30%, and in parts |
|---|---|---|---|
| Women blurred, of those that at least one way found | 119 of 180 | **167 of 180** | 177 of 180 |
| **Women blurred, of all we could see** | 119 of 214 | **167 of 214** | 177 of 214 |
| Men in a ghutra, by mistake | 18 of 101 | **27 of 101** | 32 of 101 |
| Other men, by mistake | 39 of 240 | **65 of 240** | 75 of 240 |

- **It helps, but it is far from enough.** 48 more women are blurred, and 35 more men by mistake. Still **22 in 100 women are missed** (mark: 2), and 27 in 100 men are blurred by mistake, in a ghutra or not (mark: 5).
- **Almost every missed woman was never found.** Of the 168 women the chosen way found, 167 were blurred. Of the 47 missed, 46 were not found, and 34 of those were found by no way at all. 32 of the 34 stand in one school choir filmed from far away; with the chosen way that choir has 38 of the 46.
- **The parts are worth a second look.** On the fresh clips they blurred 10 more women than the chosen way. They were not chosen on the earlier clips, so this is a lead to confirm on other clips, not a reason to switch now.
- **Small people:** of the women between 10% and 20% of the picture's height, 8 of 10 are now blurred instead of 1 of 10. The choir's 32 are not in this line.
- **Children:** only 2 young girls (both blurred) and 3 boys (none blurred). This says nothing about girls.

**Men in a ghutra, by source.** This time they come from six videos, but two of these are from one trip in 2025, and the same men return at several moments.

| Source | Blurred by mistake, chosen way |
|---|---|
| State visit to Saudi Arabia, 2025 | 19 of 53 |
| Arrival in Doha, 2025 | 1 of 26 |
| Meeting with King Salman | 0 of 4 |
| Damascus, 1974 | 1 of 5 |
| Refugee camps, 1950, black and white | 4 of 7 |
| Meeting on a ship, 1945, black and white | 2 of 6 (2 were not found) |

So a clear picture is not always safe: one modern video has 19 of the 27 mistakes. Without it, 8 of 48 are blurred by mistake. Other men are mistaken most in the three old films (34 of 69) and less in the rest (31 of 171).

**How far to trust it:** one person's labels, made by eye; anyone unclear was left out, so the real result may be worse. One moment of a graduation was too crowded to label. These clips were picked because they are hard (crowds and ghutras), so they do not show the rate for ordinary video, and the numbers cannot be compared directly with the 19 clips above. These 14 clips are now used and cannot be the final test. The first count was thrown away, because the label list had been copied wrongly; the numbers here come from the list as it was fixed before any result.

Both leads from this count, the parts and the learned step, were followed next.

### Parts only in crowds, and a better woman-or-man step

Run on 1 January 2027, on the Mac, with nothing paid. Two things were chosen on clips already used, and written down before any new clip was run:

1. **Finding:** start at 30%, and search four parts of the picture as well, only when the whole picture shows 8 people or more.
2. **Woman or man:** ask a larger model (SigLIP 2 So400m, Apache 2.0) when the small one is between 15% and 90% sure, and blur from 34%. On the used clips, leaving out the source being judged, the same 501 of 538 women and girls were blurred, with fewer mistakes: men in a ghutra 28 of 214 instead of 62, other men 69 of 778 instead of 147. More examples alone, a look at the head, or a mirrored look helped little.

Then **one count on 14 new clips** (38 minutes, 8 moments in each, each checked with 3 seconds on both sides). Ten were picked because they are hard; four are ordinary programmes. People were labelled by eye, and the labels were fixed by fingerprint, before any blur result was read.

| Kind | Check before these changes (45%) | 30%, small model | **Chosen way** | Chosen step, always in parts |
|---|---|---|---|---|
| **Women blurred, of all we could see** | 85 of 170 | 108 of 170 | **109 of 170** | 111 of 170 |
| Men in a ghutra, by mistake | 4 of 40 | 6 of 40 | **5 of 40** | 5 of 40 |
| Other men, by mistake | 23 of 179 | 29 of 179 | **19 of 179** | 21 of 179 |

| Chosen way | Women blurred | Ghutra, by mistake | Other men, by mistake |
|---|---|---|---|
| Ten hard clips | 66 of 126 | 5 of 40 | 10 of 144 |
| Four ordinary clips | 43 of 44 | none shown | 9 of 35 |

- **Where women are missed matters more than the total:**

| Women in | Blurred before these changes | Blurred now |
|---|---|---|
| One school choir, filmed from far away in dark coloured light | 25 of 101 | **48 of 101** |
| Four old films (1933 to the 1950s) | 9 of 15 | **7 of 15** |
| Five other modern clips | 51 of 54 | **54 of 54** |

- **The far crowd is a problem of finding.** 49 of the 53 women missed in the choir were not found, 48 of them by no way at all. Searching the parts brought only 3 more there.
- **Old films are a problem of judging.** All 8 women missed there were found, and then taken for men. This is no better than before (two fewer are blurred), so the learned step has not solved old films.
- **The larger model is what helped with men:** 24 of 219 men are blurred by mistake, in a ghutra or not, instead of 35 with the small model at the same start of 30%.
- **The parts hardly helped:** 2 more women and 3 more men by mistake than the same step without them. By calculation they are about a third of the extra work in a crowd, so they are not worth keeping as they are.
- **Ordinary clips are not free of mistakes:** 9 of 35 men, 5 of them in the 1950s feature film and 4 in a talk show.

**Men in a ghutra, by source:** welcome in Bahrain, 2017: 2 of 9. Arrival in Riyadh, 2017: 1 of 13 (the same trip). Meeting in Riyadh, 2019: 0 of 13. Palestine, 1976: 1 of 1. Damascus and Jerusalem, 1936: 1 of 4.

**How far to trust it:** one person's labels by eye, and anyone unclear was left out, so the real result may be worse. The same people return at several moments: **the 54 in other modern clips are only about 14 different women**, so 54 of 54 is a good sign, not proof. Girls of secondary-school age count as women here. Only 2 girls and 2 boys were seen. 6 of 41 things that are not people were blurred. While the labels were being saved, the lines of three clips were first typed wrongly; they were put back from the recorded list before the count. These clips are now used and cannot be the final test again.

**Against the pass mark:** 36 in 100 women missed (mark: 2) and 11 in 100 men blurred by mistake (mark: 5). **Still not good enough.** The share of women missed depends mostly on how many far crowds the test holds, so it must not be compared with the earlier counts.

**Next:** leave the parts out; keep the larger model; try a finder made for small heads in crowds; and teach the learned step with women from old films. Until far crowds can be read, a picture with many small people could be blurred whole. That rule is an idea and has not been tested.

**What was not tested:** modern **video** of women in a niqab. No freely licensed clip was found; the 2002 clip and 25 photos are the only material. Also missing: sport, vertical video and sign-language insets.

**Not good enough to turn on yet.** Proposed pass mark, on new clips: at most 2 in 100 women missed, and at most 5 in 100 men blurred by mistake, in a ghutra or not. Until then, the whole-picture blur stays the only safe state.

### Another finder, and a stricter "nobody"

Run on 2 January 2027 ([#3142](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3142)). Most women the check missed were never found as people, or were taken for "nobody". It now finds people with RF-DETR medium instead of D-FINE medium, and says "nobody" above 90% instead of 80%, never where a woman is 60% likely or more. This was chosen on the 25 earlier clips within two limits: at most 83 of 657 men by mistake, and no more time. Then it was counted once on the 14 final clips and once on **8 fresh clips**, which were labelled by eye before any model ran on them.

| Blurred | Before | Now |
|---|---|---|
| 25 clips, to choose by: women and girls | 305 of 362 | **331** of 362 |
| 25 clips: men, by mistake | 77 of 657 | 80 of 657 |
| 14 final clips: women and girls | 108 of 172 | **148** of 172 |
| of them big enough to recognize / far crowd | 103 of 117 / 5 of 55 | 112 of 117 / 36 of 55 |
| 14 final clips: men, by mistake | 21 of 219 | 22 of 219 |
| 8 fresh clips: women and girls | 91 of 99 | 92 of 99 |
| of them big enough to recognize / far crowd | 79 of 80 / 12 of 19 | 77 of 80 / 15 of 19 |
| 8 fresh clips: men, by mistake | 23 of 137 | **40** of 137 |

- "Far crowd": a person under a fifth of the picture's height, in a picture with 8 or more people.
- **Known weak spot: men in a packed crowd.** In one packed square 32 of 87 men are blurred by mistake, 14 before. It is accepted for now, as missing fewer women comes first and nothing is switched on. Later work on it uses new choosing clips, never these 8, and starts with a plan.
- **The fresh clips do not show the gain, and show more men blurred.** That increase is one packed square: 32 of 87 men instead of 14. The other seven clips have 8 of 50 instead of 9. On the final clips 37 of the 40 women gained are in one concert choir.
- 16 of the 331 and 30 of the 148 are women nobody had found before, marked by eye as points. In a dense choir the blurred one can be the neighbour.
- **Against the pass mark:** on the final and fresh clips together 11 in 100 women are missed (mark: 2) and 17 in 100 men blurred by mistake (mark: 5). Still not good enough to turn on.
- The calculated time is 98%, 98% and 88% of what it was. The real cost is measured on QA.

## 5. Speed and cost

**Measured on our own container** (QA, `standard-4`, 2027-01-01): 62 seconds of each of three clips, with the larger model and the search in parts. It took one try, 3,002 seconds, about $0.33. It is dearer than what was calculated below.

| Clip | Hours of work for an hour of video | Cost for an hour of video |
|---|---|---|
| A talk show (lead17) | 3.18 | **$1.28** |
| Another talk show (mnl08) | 10.13 | **$4.06** |
| A crowded film (pal76) | 32.53 | **$13.05** |

- One look takes 0.135 s with the small model (0.097 s in its int8 form) and 0.755 s with the large one (0.564 s). The large one takes 59% and 73% of the time in the two dearer clips.
- The $30 a month therefore check about 5 to 16 hours of video like the two talk shows, not the 8 to 16 calculated below (production's own part, 70% of $23: 4 to 12).
- Three sizes of a fully blurred version took 10.7 s for 30 s of video. The one small size that is made now takes far less: on a Mac Studio with 4 threads, 2.6 s for 5 minutes of video, and about 40 MB for an hour.
- Still to measure: whether joining the looks at one person, or the int8 form, makes it cheaper without missing more women.

The rest of this section was written before that.

Prices read on 2026-12-31: [Cloudflare Containers](https://developers.cloudflare.com/containers/pricing/) (about $0.40 an hour for a fully used `standard-4`, 4 processor threads) and [R2](https://developers.cloudflare.com/r2/pricing/). Nothing was started and no budget was changed.

**Measured** on a Mac Studio (M3 Ultra) with 4 threads, like our container. The Mac was busy with other work at the time.

| Work | Time |
|---|---|
| Find people in one picture (D-FINE-M) | 0.214 s |
| The same with the smaller finder (D-FINE-S) | 0.108 s |
| Woman or man, one look at one person, full model | 0.102 s |
| The same, reduced model | 0.039 s |
| Encode 360p, 720p and 1080p with a blur, one second of video | 0.29 s (1.16 s of one thread) |
| Make the whole-picture blur, one second of video | 0.04 s (0.16 s of one thread) |
| Pictures looked at, each second of video | about 5.4 |
| Looks at people, each second of video | 5 with one or two people, 11 typical, 21 to 37 in crowds |

**Per hour of video**, with the full models that were tested. The lower number is a container as fast as the Mac, the higher one a container half as fast. Our container was measured later; see above.

| Video | Time on one container | Cost |
|---|---|---|
| One or two people, no woman | 1.8 to 3.5 hours | $0.70 to $1.40 |
| Typical, blurred version included | 2.6 to 5.2 hours | **$1.05 to $2.10** |
| Crowd all the time (37 looks a second) | 5.3 to 10.5 hours | $2.10 to $4.20 |
| Whole-picture blur only | 0.04 to 0.09 hours | about $0.02 to $0.04 |

**The change for small people makes this dearer; the tables here do not include it.** On the fresh clips, all chosen for crowds or ghutras, the looks at people doubled (2.1 times). If they doubled everywhere, a typical hour would cost about $1.55 to $3.10 (100 hours a month: $155 to $310; 250: $385 to $765; 400: $610 to $1,225) and a crowd all the time about $3.80 to $7.50. Checking on the Mac would take about 1.5 times as long. That is calculated, not measured; a video with one or two people should change little. Searching the picture in parts would add about 4.6 seconds of work for each second of video, so it only makes sense for crowded pictures.

**The larger model and the parts make it dearer again.** On the four ordinary clips the larger model was asked for 37% of the looks, on the hard ones for 67%. With both, an ordinary hour would cost about **$1.80 to $3.60** (100 hours a month: $180 to $360; 250: $450 to $900; 400: $720 to $1,445), and a crowd all the time about $7 to $14, live as well. Checking on the Mac would take about twice as long as first measured. All of this is calculated from the times above, not measured, and a larger look is taken as 3.7 small ones.

**Per month and once.** The hours are the planning numbers of `docs/plans/SUBSCRIPTIONS.md` §4, not a count of real videos. The cost is for a typical video.

| | Launch | Growth | Target |
|---|---|---|---|
| New video a month | 100 h: **$105 to $210** | 250 h: **$260 to $520** | 400 h: **$420 to $840** |
| Existing library, once | 500 h: **$520 to $1,050** | 2,500 h: **$2,600 to $5,200** | 5,000 h: **$5,200 to $10,500** |
| Live a month | 50 h: **$50 to $210** | 300 h: **$315 to $1,260** | 800 h: **$840 to $3,360** |
| Extra storage a month, if every video has a woman | up to $32 | up to $160 | up to $315 |

- **Live per hour: $1.05 to $4.20**, the same work as a recorded hour (the top is a crowd all the time) but without a second chance: it needs 3 to 11 containers side by side for one broadcast. **The top is more than the $1 to $3 the owner's answer was based on.** It is calculated, not tried: sending the stream in and out, and the joining of the parts, are not in it.
- The platform's budget is $500 a month. New video alone can pass it in the growth and target cases, and so can live.
- **The library can be checked on a Mac at no charge**: on the graphics chip the 77 test minutes took 49 minutes (0.64 times the length; 0.3 to 1.2 per clip, while the Mac did other work). So 5,000 hours is about 130 days of one Mac running without a break, and 500 hours about 13 days. That excludes encoding the blurred versions.
- **Cheaper, but not tested for accuracy:** the smaller finder with the reduced model costs about half ($0.55 to $1.10 for a typical hour). It must pass the same test first.

## 6. Behaviour

### 6.1 What is blurred

- **The whole person** (owner, 2026-12-31).
- **Women, and girls older than 10.** Girls up to about 10 may be shown (owner, 2026-12-31).
- **When the age is unsure, the girl is blurred.** §8 shows that the check can't tell the age well enough in ordinary video, so the first version **blurs every girl**. A girl of 10 or younger is shown only after an admin marks her (§6.5).
- When the check is unsure whether a person is a woman, the person is blurred.
- The blur starts at the first frame of the shot and covers the gaps up to 2 s in which a person is lost.
- The blur is strong enough that a face cannot be made out, with soft edges.

### 6.2 Every other place a picture appears

| Place | Rule |
|---|---|
| Automatic poster, thumbnail choices, animated preview | Cut from the blurred version |
| Thumbnail a creator uploads, channel banner, community post pictures | Checked the same way; a blurred copy is shown. No switch there: the switch is only on the video |
| Profile pictures and channel pictures | Same check, blurred copy |
| Share cards, link previews, search engines, X player | Blurred copies only |
| Shorts | Same switch, in the column of buttons |
| Downloads and offline | The blurred file. A download made while the blur is off on that video saves the clear file, and the player starts it blurred only if the blurred file is there too; the download says which one it holds |
| Embeds | Blurred, with the same switch inside the embedded player |
| Live | Checked live on our servers; viewers get the picture later (§6.8). The recording is checked again like any video |
| Captions | Text only: no picture. A caption editor that shows a frame shows the blurred one. Words burned into the picture under a blur are not readable |
| Casting (Chromecast, AirPlay) | The TV is sent the version that is playing: blurred, or clear after the switch. Starting another video on the TV starts blurred |
| Made-for-other-sites player, X, search engines, video sitemap | The blurred stream or file, or none. Never the clear one |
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

- A new video is published **at once, with the whole picture blurred** (owner, 2026-12-31). Sound, title and everything else are as usual.
- This version is made right after the encode, as a job of its own: one small, strongly blurred picture size, so it costs little. An upload never waits for it or fails because of it. Until it is ready the video shows no picture. If it can't be made, that is an item on the admin's Errors page, and it is tried again once a day, three times.
- When the check ends, the video is replaced by the version where only women are blurred, or by the clear one when there is no woman. Someone already watching keeps what is playing; the next start gets the new version.
- While the whole picture is blurred there is no switch: nobody has checked the video yet. The player says "This video is being checked" / «يجري فحص هذا المرئي».
- The cover is blurred in the same way until the check ends, also one the creator uploaded.
- Long videos are checked in the same 5-minute windows as the encode, so several machines can share one video.
- A replaced file or a new encode starts a new check. The version before it stays until the new one is ready: the new encode and its whole-picture blur are put on the record in **one write**. A failed encode changes nothing. This is a condition, not something the rule can repair: a video with women goes on with the blurred version before it, but one **without women** has no blurred version, and without a new whole-picture blur it stops playing.

### 6.4a Videos that exist today

- Order: first the whole-picture blur for every video (cheap), then the check, newest and most watched first.
- The feature is turned on only when **every** public video has either its answer or its whole-picture blur. Until then the admin can't turn it on.
- How many there are: the planning numbers in `docs/plans/SUBSCRIPTIONS.md` §4 are 500 hours at launch, 2,500 in growth and 5,000 as target. The real number is on the admin's **Media pipeline › R2 backfill** page ("This environment"); this task had no access to production.
- Videos that Bunny alone holds are first copied to our own storage, because Bunny can't serve a blurred version.

### 6.5 Creators, mistakes and appeals

- Upload and Studio say once: "Women in videos are blurred for viewers. Viewers can turn this off on the video." / «تُموَّه النساء في المرئيات، ويستطيع المشاهد إيقاف ذلك من المرئي نفسه.»
- Studio's video page shows the blurred version with the blurred stretches on the timeline, never as named people. The editor itself works on the creator's own clear picture.
- **Viewers have no way to say that a blur is wrong**, neither in the Report button nor in the ⋯ menu (owner, 2027-01-02). Mistakes come from the creator, or the team finds them itself.
- **A woman was missed:** the creator reports the time in the video. Nothing changes until somebody on the team draws the area.
- **Someone is blurred by mistake** (a man, a boy, a girl of 10 or younger, an object): the creator appeals with the time in the video. An admin decides, because it shows someone to every viewer.
- **The admin's correction** is a list of stretches, each "blur this area" or "don't blur this person", with who, when and why. It is kept apart from the check's own result, wins over it, and survives a new check of the same file. Saving it makes only the changed pieces again.
- An admin can also blur a whole video, or say that it has no woman.
- Every correction is in the audit log. Creators can't turn the blur off for viewers.
- Videos made by women, for women or about a woman get the same treatment. Sound is never changed.

### 6.6 When the check fails

- The **whole picture stays blurred** and there is no switch on the video.
- The check is a queued job with retries, waiting longer each time, and a dead-letter queue, like every other job.
- After the last retry it is an item on the admin's Errors page and in **Media pipeline › Processing**, with the reason in words and a **Retry** button. It closes by itself when a later check succeeds.
- A job that stopped without saying so is found by the hourly sweep and queued again.

### 6.7 Feature switch and rollback

- `blurWomen` on the admin Features page: super admins only, off by default. While off, viewers and creators see nothing of it and every answer is what it is today. Admins do see its row on the Features page, locked, with the reason.
- The admin page refuses to turn it on until every condition of the lock is met (§12).
- **Rollback:** turning it off gives every viewer the clear version again within 30 seconds on the servers; a player that is open keeps its version until the next start. Blurred versions and corrections are kept, so turning it on again needs no new check.
- Turning it off does not need the clear files to move back: signed addresses work for public videos too. Files that other sites keep by a fixed address (the MP4 for search engines and X) come back when their clear copy is public again, which is a separate admin action.

### 6.8 Live

- The live picture is checked **on our servers while it is broadcast** (owner, 2026-12-31). Today no server of ours decodes a live picture, so this is a new part: receive, decode, find, blur, encode, send on.
- Viewers see everything later. The check needs a look ahead: at least 2.5 s of picture plus one piece on each side of it, so **about 8 to 15 seconds more** than today. This is a calculation, not a measurement.
- Chat and the "live now" count follow the delayed picture.
- If the check falls behind or stops, the whole picture is blurred at once, and the admin gets an item. It never falls back to the clear picture.
- The switch on a live video gives the clear picture, as on other videos.
- It is built after recorded video works, and is not turned on before its own test (§12).

## 7. Data and API

**On the video's own record: `womenBlur`** (so no playback waits on a second read): `of` (the encode it belongs to), `veil` (the whole picture blurred), `result` (`women` or `none`; missing while it waits, runs or has failed) and `blurred`. The rule that reads it, `blurPlay`, is in AlUmmahNow `packages/shared-types/src/blur-women.ts`. Any doubt gives more blur, never the clear version.

| The record says | Viewers get | Switch on the video |
|---|---|---|
| No woman | The clear version | No |
| A woman, blurred version ready | The blurred version | Yes |
| Waiting, running, failed | The whole picture blurred | No |
| About an earlier encode | That encode's blurred version goes on playing; an answer "no woman" about it does not count | As before |
| Nothing, or damaged | Nothing plays | No |

**When a video's visibility changes**, its files move between the public and the private folder. What moves `r2` also moves `veil` and `blurred`, in the same write on the record. Without that, a public video made private stops playing for its owner (a private video never plays a public blurred version), and its public blurred files stay reachable at their old address.

**Jobs and corrections** (D1): `video_blur` (`video_id`, `of`, `state`, `model_version`, `reason`, `attempts`, `updated_at`) and `video_blur_fixes` (`video_id`, `from_ms`, `to_ms`, `area`, `action`, `by`, `reason`, `at`).

**`blur.json`** (private bucket): for each stretch, times and rectangles. No pictures, no face measurements, no description or age of the person, no identity, no link between two videos.

**How long it is kept**

| What | Kept | Removed |
|---|---|---|
| `video_blur` row, `blur.json`, blurred versions | As long as the video. Those of a replaced file go when the new file's check ends | With the video when it is deleted for good, and so with the channel or account it belongs to |
| `video_blur_fixes` rows | As long as the video, also across new checks: they win over the check. `by` is the admin who acted | The same. The audit log keeps its own line, for as long as the audit log keeps any |
| Reports and appeals | As the site's other reports | With them |

A deleted video that can still be restored keeps all of it until the restore time has passed. The jobs that erase a video or an account list both tables and the files, and a test checks that nothing is left.

**The clear version's address**

- `GET /api/videos/:id` and every other answer give the **blurred** version in `playUrl` and `sources`, and `blur.state`: `women` (show the switch) or `all` (no switch).
- **Three answers may name the clear version**, each after its own check: `POST /api/videos/:id/clear-playback`, when the viewer uses the switch; `GET /api/videos/:id?for=edit`; and the source of Studio's timeline. The last two are only for those who may edit the video. A viewer gets it only from the first. The draft put a `clear` field in the normal answer; that gave the address away before the switch. An app must not call it ahead of time or keep the answer.
- **The clear files move to the private folder**, also for public videos. Today a public video's files have a fixed address (`pub/<id>/<rev>/`) that its cover picture already shows, and the stream can be worked out from it. In the private folder every address is signed for one folder and ends after 6 to 7 hours.
- After the move the old addresses are removed from the network's cache. Bunny's copy is not named either; its covers and streams are used only for videos without women.
- A viewer who used the switch can pass the clear address on until it ends. That can't be prevented.

**Apps already installed** play `playUrl` or `sources`, so they get the blurred version without an update. They have no switch until they are updated: in an old app women stay blurred. An old app that kept a clear download keeps it until its next sync, which removes it.

**Downloads made before the feature is turned on** hold the clear file. At the next sync the app replaces them with the blurred one; until the blurred file exists it removes them.

## 8. How the check works

1. Decode the finished 720p rung (not the original a second time), 5 pictures a second, plus the first and last picture of every shot.
2. Find people (RF-DETR medium; D-FINE-M until 2027-01-02).
3. Follow each person through the shot, and start again at every cut or dissolve.
4. About every 0.6 s per person, compare the picture with short descriptions of women, men, girls and boys (SigLIP 2), and average over 2.5 s each side. From 40% woman or girl, the person is blurred. Gaps of up to 2 s are closed so the blur does not flicker.
5. A girl is blurred like a woman. The owner's rule would show girls up to about 10, but the age check is not reliable enough to decide that alone (see below), so the first version blurs **every** girl. An admin can mark a young girl as shown (§6.5).
6. Write times and rectangles; throw every picture and every number about a person away.

### Can the check tell a girl's age?

Measured on face photos that are clear and close, easier than video: a separate age model ([`dima806/fairface_age_image_detection`](https://huggingface.co/dima806/fairface_age_image_detection)) on the FairFace photos, using the half kept apart for testing.

| The girl is shown when the model is | Girls 0 to 9 shown, as wished | Girls and women 10 to 19 shown by mistake | Women 20 to 29 shown by mistake |
|---|---|---|---|
| 50% sure she is under 10 | 249 of 343 | 40 of 321 | 4 of 896 |
| 80% sure | 160 of 343 | 9 of 321 | 0 of 896 |
| 90% sure | 24 of 343 | 0 of 321 | 0 of 896 |

- At the setting without a mistake, 319 of 343 young girls are blurred anyway. At looser settings girls over 10 are shown.
- The photos are sorted in bands of ten years, so "about 10" itself cannot be measured with them.
- In the test **video** it is weaker still: a usable face was seen for only 11 of the 25 young girls. At 50% sure, 6 of 25 young girls and 2 of 155 women would be shown; at 80%, 2 of 25 and no woman; at 90%, nobody.
- **Safe behaviour:** blur every girl.

### Where it runs, and licences

It runs in our own container; no picture leaves our systems. It is a separate job from review ([AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md)) and shares its container work with [AUN-PRIVATE-MODERATION](AUN-PRIVATE-MODERATION-private-moderation-models.md).

| Part | Licence of code | Licence of weights |
|---|---|---|
| RF-DETR medium, COCO (`Roboflow/rf-detr-medium`) | Apache-2.0 | Apache-2.0 |
| D-FINE-M, Objects365 (`ustc-community/dfine-medium-obj365`), used until 2027-01-02 | Apache-2.0 | Apache-2.0 |
| SigLIP 2 base 224 (`google/siglip2-base-patch16-224`) | Apache-2.0 | Apache-2.0 |
| ONNX Runtime | MIT | n/a |
| Age model, tested and not used (`dima806/fairface_age_image_detection`) | Apache-2.0 | Apache-2.0 |
| YuNet, face finder for the age test only | MIT | MIT |

Apache-2.0 and MIT allow our commercial, hosted use. Not used: RF-DETR's Atto, Femto, Pico, XL and 2XL sizes (PML 1.0, not free to host commercially), Ultralytics YOLO (AGPL-3.0) and InsightFace's trained models (non-commercial research only).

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

**Privacy notice, new paragraph:** "Videos are checked automatically by our own systems to find women, so that they can be blurred. We keep only where and when in the video the blur is drawn. We do not recognise who anyone is, and we do not keep face measurements." The check can be wrong, and the notice says how a creator can ask for a correction.



## 11. Tests

- Fixed clips with known people run on every change to the check: misses and wrong blurs may not get worse.
- End to end: a video with a woman has no clear address in the page, the API answer, the embed, oEmbed, the share image, the sitemap or the download before the switch is used.
- Player tests per app: switch on, off, seek, quality change, next video, cast, picture in picture, full screen.

## 12. The order of work

Small pull requests, in this order. Everything stays behind `blurWomen`, off, until the last step.

| # | Repository | What | Needs |
|---|---|---|---|
| 1 | AlUmmahNow | The switch, off and locked; the record on the video; the rule for which version plays. [#3077](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3077) | none |
| 2 | AlUmmahNow | The API gives the blurred version, and the clear one only after the switch on the video. [#3078](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3078) | 1 |
| 2a | AlUmmahNow | Doubt blurs, a new encode never stops a video, Studio edits the clear picture (conditions 4 to 6 below). [#3083](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3083) | 2 |
| 2b | AlUmmahNow | One guard over every answer: covers of the version that plays [#3084](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3084), then no address of a clear stream or file [#3085](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3085) | 2a |
| 3 | AlUmmahNow | Whole-picture blur: one extra small version made right after the encode by a job of its own, its cover, and the same job for existing videos | 1 |
| 4 | AlUmmahNow | Tables for check jobs and corrections; the queue, retries, dead letters, hourly sweep, Errors page item with Retry. The check itself is a stand-in | 1 |
| 5 | AlUmmahNow | The check in a container of its own image: models packed with their licences, `blur.json`, and the fixed test clips run in CI | 4, the pass mark in §4 |
| 6 | AlUmmahNow | The blurred version: copy the pieces without women, encode the others; MP4, sound tracks, cover, preview and thumbnail choices cut from it. The move between the public and the private folder (`moveMedia`) also moves `veil` and `blurred`, and their old public files are deleted (§7) | 3, 5 |
| 7 | AlUmmahNow | The clear files of public videos move to the private folder; the network's cache is emptied. Before this, 2b must be in: its guard keeps clear addresses out of every answer | 2b, 6 |
| 8 | AlUmmahNow | Uploaded pictures: covers, banners, post pictures, profile and channel pictures get a blurred copy | 5 |
| 9 | AlUmmahNow | Admin: the state per video, corrections, appeals and the audit log. New screens go to Lawh first | 6 |
| 10 | AlUmmahNow | Web: the switch on the watch page, Shorts and the embed; "being checked" message; Studio's notice and what the creator asks for. No report screens for viewers (owner, 2027-01-02) | 2, 6 |
| 11 | AlUmmahNowCore | `blur.state` and `clear-playback` in the shared client | 2 |
| 12 | AlUmmahNowAndroid | Switch on phone and TV, casting, downloads. Needs no Core release: its catalogue talks to the server itself | 2 |
| 13 | AlUmmahNowApple | Switch on iPhone, iPad, Mac and Apple TV, AirPlay, downloads (tests on CI) | 11 |
| 14 | AlUmmahNowDesktop | Switch on Windows, Linux and Samsung TV | 11 |
| 15 | AlUmmahNowUI | The home page's hover preview and player follow the blurred stream | 7 |
| 16 | AlUmmahNow | The admin's run over the existing library: an estimate first, then start, pause and a spending limit | 6, 7, the owner's budget |
| 17 | AlUmmahNow, AlUmmahNowWiki | Privacy notice and Help pages in both languages, after legal review | none |
| 18 | AlUmmahNow | Live, fully blurred: a live video and its cover have the whole picture blurred, or don't play, while the feature is on. That covers both ways a live video goes out: our own live edge, which would play clear today, and Bunny, whose address the guard (2b) only leaves out | 3 |
| 19 | AlUmmahNow | End-to-end test that no answer names a clear file; the lock on the switch becomes a real check of the conditions below | 7 to 18 |
| 20 | none | The owner turns it on | 19 |
| 21 | AlUmmahNow | Live: a test on our own streams first (speed, delay, cost), then the live checker | 6, the owner's budget |

Until 21 is done, a live video has the whole picture blurred (step 18); its recording is checked like any video.

**Conditions of the lock.** The switch can't be turned on while one of these is open:

1. Every public video has its answer or its whole-picture blur (steps 3 and 16).
2. No answer names a clear file, and the clear files are private (step 7).
3. Live is fully blurred, through our own live edge and through Bunny (step 18).
4. When the switch can't be read, a server that has just started goes by the last answer kept outside the database; if that can't be read either, it blurs. While the switch is locked that last doubt means off, so that an outage can't stop videos for a feature nobody can turn on: the pull request that removes the lock changes both (`BLUR_WOMEN_LOCKED`).
5. A new encode never stops a video from playing: it is put on the record together with its own whole-picture blur (§6.4).
6. Studio's editor gets the creator's own clear picture (§6.5). With the first code it would get the blurred one.
7. Deleting a video or an account removes everything in §7.
8. The check passes the mark in §4, and the legal review of §10 is done.
9. A change of a video's visibility moves its blurred versions with the clear one (§7, step 6).
10. A correction (§6.5) and the check's own answer update the search index before they report success. Lists take the decision from the index, so an index that still says "no woman" would show a clear cover or stream there. If the write fails, the repair is queued and the admin is told that it isn't done yet.

## 13. Decisions

Asked on the [approval page](https://lawh.hamzalabs.dev/p/al-ummah-now/blur-women-in-videos), answered by the owner on 2026-12-31.

| Question | Answer |
|---|---|
| How much of a woman should the blur cover? | **The whole person** |
| Should girls be blurred too? | **It depends on age: above 10 is blurred.** When the age is unsure, blur |
| What happens to a new video until it is checked? | **Published at once, the whole picture blurred**, then replaced by the version where only women are blurred |
| What should live video do? | **Checked live on our servers**; viewers get more delay |
| The rest of the page | Stands: on for everyone; the switch is per video only; no switch on videos with no women; creators can't turn it off for viewers; covers, previews, shared pictures, Shorts and embeds too; profile and post pictures too; the clear picture reaches the viewer only after the switch |

Answered by the owner on 2027-01-02:

| Question | Answer |
|---|---|
| How can viewers say that a blur is wrong? | **None.** No entry in the Report button or the ⋯ menu. The owner of a picture or video can still ask |

### Still for the owner

| Question | Recommendation |
|---|---|
| Is the check good enough to turn on? | Not yet. The fixed rule was confirmed on new clips and is still short of the pass mark (§4). Turn on only when it gets there |
| Blur every girl at first, since age can't be told? | Yes. It follows "when unsure, blur"; an admin can show a young girl |
| Checking new video: $105 to $840 a month by size, above the $500 platform budget in the larger cases | Decide after one measured hour on our own container |
| The existing library: containers ($520 to $10,500 once) or a Mac (no charge, weeks to months) | The Mac, with containers only if it is too slow |
| Live: about $1.05 to $4.20 an hour, calculated; the approval page said $1 to $3 | Test on our own stream first; whole-picture blur for live until then |
| Legal review of §10, before anything is turned on | Yes, needed |
| A modern video of women in a niqab, for the test | Use footage we own or have permission for |

## 14. Clips of the bigger test

The clips stay on the test machine; they are not published by us. Times are the part that was used.

| Clip | Use | Source | Licence | Creator | Part |
|---|---|---|---|---|---|
| `t_negev1` | tuning | [Bedouin Women Employment](https://archive.org/details/youtube-B6edVDL8EcI) | CC BY 3.0 | החברתית | 0 to 186 s |
| `t_negev2` | tuning | [Increasing the Employment of Bedouin Women](https://archive.org/details/youtube-NbZWU2GEqlo) | CC BY 3.0 | החברתית | 0 to 315 s |
| `t_negev3` | tuning | [Bedouins: They Chose to Live in Shacks](https://archive.org/details/youtube-HKmZOKbOCEQ) | CC BY 3.0 | החברתית | 0 to 420 s |
| `t_kabulclinic` | neither: shares scenes with `afghan2002` | [Healthcare in Afghanistan](https://archive.org/details/healthCare2002) | Public domain | not named | 0 to 187 s |
| `t_riyadh` | tuning | [President Trump arrives in Riyadh, Saudi Arabia, and is greeted by Crown Prince ](https://commons.wikimedia.org/wiki/File:President_Trump_arrives_in_Riyadh,_Saudi_Arabia,_and_is_greeted_by_Crown_Prince_Mohammed_bin_Salman..webm) | Public domain | The White House | 0 to 41 s |
| `t_scouts46` | tuning | [Sportsmanship](https://archive.org/details/cpa_000015) | Public domain | Children's Productions | 25 to 225 s |
| `ghutra_saudi` | test | [President Trump Visits Saudi Arabia- "My Job is to Defend America".webm](https://commons.wikimedia.org/wiki/File:President_Trump_Visits_Saudi_Arabia-_%22My_Job_is_to_Defend_America%22.webm) | Public domain | The White House | 0 to 66 s |
| `ghutra_whitehouse` | test | [President Trump Participates in a Colonnade Walk with the Crown Prince of Saudi ](https://commons.wikimedia.org/wiki/File:President_Trump_Participates_in_a_Colonnade_Walk_with_the_Crown_Prince_of_Saudi_Arabia.webm) | Public domain | The White House | 0 to 109 s |
| `ghutra_1994_day` | test | [Pres. Clinton in Kuwait and Saudi Arabia in Oct. 1994 (FOIA-2016-0242-F).webm](https://commons.wikimedia.org/wiki/File:Pres._Clinton_in_Kuwait_and_Saudi_Arabia_in_Oct._1994_%28FOIA-2016-0242-F%29.webm) | Public domain | clintonlibrary42 | 60 to 190 s |
| `ghutra_1994_night` | test | [Pres. Clinton in Kuwait and Saudi Arabia in Oct. 1994 (FOIA-2016-0242-F).webm](https://commons.wikimedia.org/wiki/File:Pres._Clinton_in_Kuwait_and_Saudi_Arabia_in_Oct._1994_%28FOIA-2016-0242-F%29.webm) | Public domain | clintonlibrary42 | 700 to 1000 s |
| `ghutra_1994_table` | test | [Pres. Clinton in Kuwait and Saudi Arabia in Oct. 1994 (FOIA-2016-0242-F).webm](https://commons.wikimedia.org/wiki/File:Pres._Clinton_in_Kuwait_and_Saudi_Arabia_in_Oct._1994_%28FOIA-2016-0242-F%29.webm) | Public domain | clintonlibrary42 | 1000 to 1180 s |
| `family_ramadan` | test | [Galaxy A50: نوِّر رمضانك وخلي الأحباب بالصورة](https://archive.org/details/youtube-hgXW0VbXgJA) | CC BY 3.0 | Samsung Saudi Arabia | 0 to 18 s |
| `afghan2002` | test | [Progress of Afghan Women](https://archive.org/details/progAfghanWomen2002) | Public domain | not named | 0 to 341 s |
| `school_nepal` | test | [Children in India and Nepal.webm](https://commons.wikimedia.org/wiki/File:Children_in_India_and_Nepal.webm) | CC BY 3.0 | Abhinav Gauba | 12 to 292 s |
| `school_field` | test | [Foundation Day Grade 1-3 School Field Demo 2013 2014](https://archive.org/details/foundationdaygradeschoolfielddemo20132014) | Public domain | St. Francis of Assisi Montessori School of Cainta | 15 to 345 s |
| `school_1950` | test | [Ways to Settle Disputes](https://archive.org/details/WaystoSe1950) | Public domain | Coronet Instructional Films | 30 to 600 s |
| `children_us` | test | [Bus Delivers Meals to Hungry Children During Summer Break](https://archive.org/details/busdeliversmeals) | Public domain | Voice of America News | 0 to 132 s |
| `children_race` | test | [Children Learn about Science from Race Cars](https://archive.org/details/33652) | Public domain | Voice of America News | 0 to 183 s |
| `children_peace` | test | [The Path to Peace at Neve Hanna](https://archive.org/details/youtube-9jHkX_9INnI) | CC BY 3.0 | החברתית | 0 to 350 s |
| `iftar` | test | [US Muslims, Jews, Christians Overcome Threats, Gather Over Iftar Meal](https://archive.org/details/us-muslims-jews-christians-overcome-threats-gather-over-iftar-meal) | Public domain | Voice of America | 0 to 176 s |
| `crowd_riga` | test | [KINO-CHRONICLE #033 23/09/10 Father's day (lv-riga)](https://archive.org/details/kino-chronicle-033_23-09-10_fathers-day_lv-riga) | CC BY-SA 4.0 | papierfilm | 0 to 450 s |
| `folklorico` | test | [Folklórico Lesson (Tumacácori National Historical Park, NPS video)](https://archive.org/details/nps-video-tuma-folkl-rico-lesson) | Public domain | NPS | 8 to 168 s |
| `anim_fright` | test | [Sprite Fright Open Movie 804p](https://archive.org/details/sprite-fright) | CC BY 4.0 | Blender Studio | 10 to 530 s |
| `anim_1936` | test | [Popeye the Sailor meets Sinbad the Sailor](https://archive.org/details/Popeye_meetsSinbadtheSailor) | Public domain | not named | 240 to 540 s |
| `n_arabia68` | new clips | [Farewell Arabia](https://archive.org/details/gov.archives.arc.617151) | CC0 | National Archives | 300 to 480 s |
| `n_desert58` | new clips | [Desert Venture (Part I)](https://archive.org/details/DesertVe1958) | Public domain | Richie (Robert Yarnall) | 400 to 580 s |
| `n_eid23` | new clips | [KINO-CHRONICLE #021 23/04/21 Eid al-Fitr (عيد الفطر). The Saint-Petersburg Mosque \[ru-spb\]](https://archive.org/details/kino-chronicle-021_23-04-21_eid-al-fitr_the-saint-petersburg-mosque_ru-spb) | CC BY 4.0 | papierfilm | 60 to 240 s |
| `n_forces22` | new clips | [KINO-CHRONICLE #008 22/10/24 The Day of Special forces of Russia \[ru-spb\]](https://archive.org/details/kino-chronicle-008_22-10-24_day-of-special-forces_ru-spb) | CC BY 4.0 | papierfilm | 60 to 180 s |
| `n_grad15` | new clips | [MMU High School Graduation 6-13-15](https://archive.org/details/MMU_High_School_Graduation_6-13-15) | CC BY 3.0 | MMCTV | 900 to 1020 s |
| `n_hargeisa` | new clips | [Street scenes from Hargeisa](https://archive.org/details/Flickr-6965582339) | CC BY 2.0 | Michael Ambjorn | 0 to 68 s |
| `n_hussein80` | new clips | [King Hussein of Jordan](https://archive.org/details/gov.archives.arc.652950) | CC0 | National Archives | 200 to 350 s |
| `n_kuwait` | new clips | [Kuwait](https://archive.org/details/Flickr-5226277002) | CC BY 2.0 | Ken Doerr | 0 to 28 s |
| `n_laqiya` | new clips | [Laqiya - Desert Embroidery](https://archive.org/details/youtube-E-PWSZfDRT0) | CC BY 3.0 | החברתית | 20 to 170 s |
| `n_market` | new clips | [Sonoma County Farmer's Market](https://archive.org/details/cstr_000158) | Public domain | Sonoma County (Calif.). Public Information Office | 60 to 180 s |
| `n_mawlid` | new clips | [Mawlid al‑Nabi Celebrations in Ibb, Yemen – August 24, 2026.webm](https://commons.wikimedia.org/wiki/File:Mawlid_al%E2%80%91Nabi_Celebrations_in_Ibb,_Yemen_%E2%80%93_August_24,_2026.webm) | CC BY 4.0 | Fuad Al-Qrize | 0 to 20 s |
| `n_oil50` | new clips | [Oil Across Arabia](https://archive.org/details/gov.archives.arc.645177) | CC0 | National Archives | 240 to 420 s |
| `n_persons73` | new clips | [Middle East Personalities](https://archive.org/details/gov.archives.arc.651912) | CC0 | National Archives | 200 to 350 s |
| `n_samsung2` | new clips | [حبحب أبو دومة تجمد و ماحد سائل فيه](https://archive.org/details/youtube-FXFxJ_Ckvl4) | CC BY 3.0 | Samsung Saudi Arabia | 0 to 47 s |
| `n_school87` | new clips | [Tamarac Middle School 8th Grade Graduation 1987 Troy, NY](https://archive.org/details/tamarac-middle-school-8th-grade-graduation-1987) | CC0 | Taperwayne | 600 to 720 s |
| `n_somaliland` | new clips | [Somaliland's quest for recognition](https://archive.org/details/youtube-hP73Kr9ENog) | CC BY 3.0 | Ely Wananda (#WeAreReading)📚 | 120 to 270 s |
| `n_strike23` | new clips | [KINO-CHRONICLE #035 23/10/13 Strike and manifestations against austerity for wages and gender equality \[fr-paris\]](https://archive.org/details/kino-chronicle-035-23-10-13-strike-and-manifestations-against-austerity-for-wage) | CC BY-SA 4.0 | papierfilm | 60 to 180 s |
| `n_wedding67` | new clips | [8mm Cine Rescue - "Wedding Reception"](https://archive.org/details/wedding-reception) | CC BY 4.0 | not named | 0 to 120 s |
| `n_zanzibar` | new clips | [Zanizbar, Tanzania](https://archive.org/details/Flickr-5746301435) | CC BY-SA 2.0 | Michael Sean Gallagher | 0 to 28 s |
| `f_bedclass19` | fresh clips | [No Budget for Bedouin Women's Education](https://archive.org/details/youtube-HSY8SGASNaA) | CC BY 3.0 | החברתית | 0 to 150 s |
| `f_bidibom12` | fresh clips | [SPNN presents Humboldt High's 2012 Winter Concert - Bidi Bom](https://archive.org/details/SPNN_presents_Humboldt_High_s_2012_Winter_Concert_-_Bidi_Bom) | CC BY 3.0 | Saint Paul Neighborhood Network | 0 to 120 s |
| `f_damascus74` | fresh clips | [President Richard Nixon in the Middle East](https://archive.org/details/gov.archives.arc.1560753) | CC0 | National Archives | 985 to 1110 s |
| `f_doha25` | fresh clips | [President Trump arrives in Doha, Qatar, and is greeted by Emir of Qatar.webm](https://commons.wikimedia.org/wiki/File:President_Trump_arrives_in_Doha,_Qatar,_and_is_greeted_by_Emir_of_Qatar.webm) | Public domain | The White House | 0 to 7 s |
| `f_fasayel11` | fresh clips | [Fasayel Demolition Victims Speak Out- June 18 2011.wmv](https://archive.org/details/youtube-kjlGYCfg00s) | CC BY 3.0 | Jerusalem is Palestine's capital | 0 to 180 s |
| `f_fdr45` | fresh clips | [FDR confers with Middle East Chiefs, 1945/02/21](https://archive.org/details/1945-02-21_FDR_confers_with_Middle_East_Chiefs) | Public domain | not named | 0 to 200 s |
| `f_foxchoir10` | fresh clips | [Foxborough Music: FHS Choir - Lilliburlero (Irish) 2010](https://archive.org/details/FCA-LilliburleroIrishFHSConcertChoir798) | CC BY 3.0 | Neil Kaiser | 0 to 95 s |
| `f_grad18` | fresh clips | [Belmont High School Graduation 06/30/18](https://archive.org/details/snafuinfinitybhs-graduation_060318-CL19) | Public domain | Belmont Media Center | 300 to 420 s |
| `f_huntchoir16` | fresh clips | [2016 Huntington Choral Society - Vivaldi Gloria - Domine Deus](https://archive.org/details/VivaldiGloriaDomineDeus) | Public domain | Huntington Choral Society | 20 to 140 s |
| `f_refugees50` | fresh clips | [Sands of Sorrow](https://archive.org/details/sands_of_sorrow) | Public domain | Council for the Relief of Palestine Arab Refugees | 240 to 420 s |
| `f_salman` | fresh clips | [Secretary of State Mike Pompeo Meets with Saudi King Salman bin Abdulaziz Al Saud.webm](https://commons.wikimedia.org/wiki/File:Secretary_of_State_Mike_Pompeo_Meets_with_Saudi_King_Salman_bin_Abdulaziz_Al_Saud.webm) | Public domain | U.S. Department of State | 0 to 23 s |
| `f_sdmarch17` | fresh clips | [The Creative Good: Woman's March - It Happened In San Diego](https://archive.org/details/PA6818988) | Public domain | David Bruce | 120 to 270 s |
| `f_visit25` | fresh clips | [President Trump Participates in a Saudi State Visit.webm](https://commons.wikimedia.org/wiki/File:President_Trump_Participates_in_a_Saudi_State_Visit.webm) | Public domain | The White House | 380 to 600 s |
| `f_womarch17` | fresh clips | [The Moment the Women's March Took the Streets.webm](https://commons.wikimedia.org/wiki/File:The_Moment_the_Women%27s_March_Took_the_Streets.webm) | CC BY 3.0 | Northampton Community Television | 120 to 340 s |
| `f_air37` | final count | [Air Outpost](https://archive.org/details/AirOutpost) | Public domain | Paul Rotha | 560 to 690 s |
| `f_bahrain17` | final count | [Welcome Ceremony of King Hamad II of Bahrain to President Rodrigo Duterte of the Philippines - 13 April 2017.webm](https://commons.wikimedia.org/wiki/File:Welcome_Ceremony_of_King_Hamad_II_of_Bahrain_to_President_Rodrigo_Duterte_of_the_Philippines_-_13_April_2017.webm) | Public domain | Philippine Government - Radio Television Malacañang | 0 to 111 s |
| `f_cafe16` | final count | [Cafe Improv, April 2016 pt. 1](https://archive.org/details/Cafe_Improv_April_2016_pt._1) | CC BY-SA 3.0 | PCTV | 2600 to 2780 s |
| `f_egypt57` | final count | [Egypt-Israel Disturbances (Reel 2 of 3)](https://archive.org/details/gov.archives.arc.646996.r2) | CC0 | National Archives | 380 to 520 s |
| `f_jerash` | final count | [Struggle in Jerash](https://archive.org/details/StruggleInJerash) | CC BY-SA 3.0 | Eileen Simpson and Ben White | 1480 to 1660 s |
| `f_jokowi19` | final count | [Pertemuan Presiden Jokowi dengan Raja Salman bin Abdulaziz Al Saud, Riyadh, 14 April 2019.webm](https://commons.wikimedia.org/wiki/File:Pertemuan_Presiden_Jokowi_dengan_Raja_Salman_bin_Abdulaziz_Al_Saud,_Riyadh,_14_April_2019.webm) | CC BY 3.0 | Sekretariat Presiden | 0 to 144 s |
| `f_lead17` | final count | [Leading Change, 4.17](https://archive.org/details/Leading_Change_4.17) | CC BY-SA 3.0 | PCTV | 200 to 380 s |
| `f_levy33` | final count | [(Amateur film: Levy collection: Middle East)](https://archive.org/details/Levycoll1933) | Public domain | Levy Family | 420 to 600 s |
| `f_manila_riyadh` | final count | [Reception with the Filipino Community in Riyadh, Saudi Arabia of President Gloria Macapagal Arroyo of the Philippines - 2 February 2009.webm](https://commons.wikimedia.org/wiki/File:Reception_with_the_Filipino_Community_in_Riyadh,_Saudi_Arabia_of_President_Gloria_Macapagal_Arroyo_of_the_Philippines_-_2_February_2009.webm) | Public domain | Philippine Government - Radio Television Malacañang | 60 to 240 s |
| `f_mnl08` | final count | [Monday Night Live 03-03-08: Building Bridges with Dr. Azzam  Kanaan and Shadia Kanaan](https://archive.org/details/MNLBuildBridges03-03-08.mpg) | CC BY-SA 3.0 US | Monday Night Live | 1800 to 1980 s |
| `f_pal76` | final count | [Palestine](https://archive.org/details/gov.archives.arc.643907) | CC0 | National Archives | 1030 to 1160 s |
| `f_riyadh17` | final count | [Arrival at Riyadh, Saudi Arabia of President Rodrigo Duterte of the Philippines - 10 April 2017.webm](https://commons.wikimedia.org/wiki/File:Arrival_at_Riyadh,_Saudi_Arabia_of_President_Rodrigo_Duterte_of_the_Philippines_-_10_April_2017.webm) | Public domain | Philippine Government - Radio Television Malacañang | 0 to 181 s |
| `f_screen36` | final count | [Screen Traveler: Damascus and Jerusalem](https://archive.org/details/ScreenTr1936) | Public domain | Andre de la Varre | 270 to 450 s |
| `f_ths08` | final count | [THS Spring Concert 2008 / 2009](https://archive.org/details/ThsSpringConcert20082009) | Public domain | Robert Wimer, Digitizer | 2000 to 2180 s |
| `g_cairo` | fresh count | [Street Vendors of Cairo.webm](https://commons.wikimedia.org/wiki/File:Street_Vendors_of_Cairo.webm) | CC BY-SA 4.0 | Wex Major 98 | 0 to 284 s |
| `g_calls` | fresh count | [Vietnamese Families Calling Remote Alaskan Islands Home - VOANews.webm](https://commons.wikimedia.org/wiki/File:Vietnamese_Families_Calling_Remote_Alaskan_Islands_Home_-_VOANews.webm) | Public domain | Voice of America | 0 to 217 s |
| `g_khutbah` | fresh count | [Ali Khamenei, Second Khutbah of Jumu'ah, 5 April 2002 (13810116 3843) .webm](https://commons.wikimedia.org/wiki/File:Ali_Khamenei,_Second_Khutbah_of_Jumu%27ah,_5_April_2002_%2813810116_3843%29_.webm) | CC BY 4.0 | khamenei.ir | 0 to 145 s |
| `g_rabat` | fresh count | [Market in the city of Rabat.webm](https://commons.wikimedia.org/wiki/File:Market_in_the_city_of_Rabat.webm) | CC BY 4.0 | Виктор Пинчук | 0 to 29 s |
| `g_square` | fresh count | [People celebrating the fall of Mubarak.ogv](https://commons.wikimedia.org/wiki/File:People_celebrating_the_fall_of_Mubarak.ogv) | CC0 | Popo le Chien | 0 to 46 s |
| `g_tamale` | fresh count | [Tamale Market (No Audio).webm](https://commons.wikimedia.org/wiki/File:Tamale_Market_%28No_Audio%29.webm) | CC BY-SA 4.0 | Salifu Wumpini Hussein | 0 to 26 s |
| `g_tour` | fresh count | [Family Resources Host Nation Tour (966169).webm](https://commons.wikimedia.org/wiki/File:Family_Resources_Host_Nation_Tour_%28966169%29.webm) | Public domain | Sgt. Malik Retemiah | 0 to 53 s |
| `g_village` | fresh count | [A Women-Only Village In Northern Syria Is Home To Needy Families.webm](https://commons.wikimedia.org/wiki/File:A_Women-Only_Village_In_Northern_Syria_Is_Home_To_Needy_Families.webm) | Public domain | Voice of America | 0 to 138 s |

Photos of women with a covered face (counted apart from the video; 25 photos on Flickr): [1](https://www.flickr.com/photos/41071075@N06/4713766141) sittiealiah (CC BY 2.0), [2](https://www.flickr.com/photos/41071075@N06/4842074103) sittiealiah (CC BY 2.0), [3](https://www.flickr.com/photos/32239176@N00/2274867468) kamshots (CC BY 2.0), [4](https://www.flickr.com/photos/41000732@N04/8830744142) Adam Jones, Ph.D. - Global Photo Archive (CC BY 2.0), [5](https://www.flickr.com/photos/60256833@N00/6609508267) Screaming Chicken Studio (CC BY-SA 2.0), [6](https://www.flickr.com/photos/136477533@N06/28962885786) Thijs Paanakker (CC BY 2.0), [7](https://www.flickr.com/photos/24431421@N06/7924939380) 1000zen (CC BY 2.0), [8](https://www.flickr.com/photos/41071075@N06/4738972538) sittiealiah (CC BY 2.0), [9](https://www.flickr.com/photos/66761763@N00/47506810) elif ayse (CC BY 2.0), [10](https://www.flickr.com/photos/24431421@N06/7924944220) 1000zen (CC BY 2.0), [11](https://www.flickr.com/photos/15948105@N00/5265801400) ashi (CC BY 2.0), [12](https://www.flickr.com/photos/21074165@N02/6145614135) Haifeez (CC BY 2.0), [13](https://www.flickr.com/photos/38891071@N00/7988345539) FaceMePLS (CC BY 2.0), [14](https://www.flickr.com/photos/59952459@N08/22296022724) alisdare1 (CC BY-SA 2.0), [15](https://www.flickr.com/photos/38891071@N00/7995892142) FaceMePLS (CC BY 2.0), [16](https://www.flickr.com/photos/61873419@N00/2980939173) zskdan (CC BY 2.0), [17](https://www.flickr.com/photos/54829270@N00/4425207344) Dave_B_ (CC BY 2.0), [18](https://www.flickr.com/photos/32239176@N00/249877169) kamshots (CC BY 2.0), [19](https://www.flickr.com/photos/72356975@N00/405551742) dlisbona (CC BY 2.0), [20](https://www.flickr.com/photos/50979393@N00/8522492785) Christopher.Michel (CC BY 2.0), [21](https://www.flickr.com/photos/44398680@N08/4324680171) AfghanistanMatters (CC BY 2.0), [22](https://www.flickr.com/photos/22399204@N08/2151499127) Ivan Mlinaric (CC BY 2.0), [23](https://www.flickr.com/photos/44124425616@N01/2284052838) Hamed Saber (CC BY 2.0), [24](https://www.flickr.com/photos/91418149@N03/11293055985) M1key.me (CC BY 2.0), [25](https://www.flickr.com/photos/7315942@N07/2795308091) studiospecialplace (CC BY 2.0).

Faces for the age question: [FairFace](https://github.com/joojs/fairface), CC BY 4.0.
