[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Production video player (themed, token-driven)

| | |
|---|---|
| **ID** | `AUN-VIDEO-PLAYER` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-17 |

> Spec and plan merged 2026-11-10 (#472); player fixes and release tests merged the same day (#536, #538, #556, #561); native theme registry PR #500 open.

## Goal

One production web player on Video.js with every colour from fanous-tokens, so each theme (Lantern, Zujaj, Nahas, Fawanees) gets its own player.

## Scope

- Player tokens per theme
- Build-time theme selection
- Defect fixes from the theme-demo comparison

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Watch page behaviour (2026-11-13)

How the player behaves on the watch page, after the owner's reports of 2026-11-13.

- **Seamless next ([AlUmmahNow#1122](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1122)).** The watch page lives in the `/[locale]/video` layout (`components/video/WatchShell.tsx`), above the `[id]` segment. Moving to another video keeps the same `<video>` element and only swaps its source. That covers Next, the end-of-video advance, a playlist item, a related card (`/video?vid=`) and Back.
  - Details, comments and the playlist pane's highlight update in place; the previous video stays on screen until the next one's details arrive, so there is no blank frame.
  - The URL is pushed to history, so Back works. The tab title and, on `/video/<id>`, the Open Graph tags follow the video.
  - The next video's details are preloaded after 5 s of playback; in a playlist its stream manifest is prefetched too.
  - Unchanged: autoplay with the muted fallback, captions and quality preferences, one view and one QoE session per video.
  - The release spec `seamless-next.player.spec.ts` checks the same element across Next, auto-advance and Back, and that no frame is blank.
- **Mini player ([AlUmmahNow#1118](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1118)).** From 640px wide, a playing video floats in the end corner once less than a quarter of it shows.
  - Below 1024px it floats above the tab bar. Before this fix it floated under the tab bar and lost its controls.
  - A vertical video (Short) floats in a 9:16 box; its bar keeps play, mute, time, settings and fullscreen on one row.
  - `e2e/player/mini-player.spec.ts` checks it is on screen, uncovered and painting.
- **Phones ([AlUmmahNow#1122](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1122)).** Portrait phones (under 640px) keep the player pinned to the top while details, comments and related videos scroll beneath it, YouTube-mobile style.
  - The pinned player keeps the frame's own width, so pinning doesn't jump. A vertical video pins at 45svh.
  - Landscape and fullscreen are unaffected. Pinning persists across a seamless next.
- **Autoplay switch ([AlUmmahNow#1119](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1119)).** The thumb shows a play glyph when autoplay is on and a pause glyph when it is off.
  - "Autoplay" / «التشغيل التلقائي» sits beside it on players 760px wide or wider.
  - A themed tooltip "Autoplay is on/off" shows on hover and keyboard focus.

## Caption style window (2026-12-28)

Caption style opens our own window instead of the stock Video.js form ([AlUmmahNow#2864](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2864)). It is used wherever the player has its settings menu: watch, live, premiere and embed.

- A sample caption stays in view, drawn exactly as the video's caption, which changes at the same time.
- First come the ready-made looks (Usual, High contrast, Soft background, No background), the size in nine steps, and the fonts, each name in its own letters. "More options" has the text colour and strength, text edge, background, and the band across the video.
- A choice applies at once and stays on the device. "Reset" goes back to the usual look, white on black in every theme. Done, the X, Escape and a press outside close the window.
- Wide screens have a panel at the side, phones a bottom sheet, phones on their side two columns.
- Video.js still stores the values under the same key, so older choices still load.

The live player's settings button now opens the settings menu. In fullscreen, captions stay above the controls when the screen is taller than the picture. Details are in section 5 of the [player spec](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/specs/VIDEO-PLAYER.md).

## Caption fonts (2026-12-28)

Caption style has two font choices, and one never changes the other ([AlUmmahNow#2865](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2865)):

| Choice | Fonts | Used for |
|---|---|---|
| Arabic captions / «الترجمة العربية» | Usual, "With vowel marks" / «بالتشكيل» | Caption tracks written in Arabic letters |
| English captions / «الترجمة الإنجليزية» | Usual, Classic, Even spacing, Typewriter, Casual, Handwriting, Small capitals | Every other language |

- **The caption decides, not the page.** Switching the caption track switches the font at once. In a line that mixes scripts, each word has the font of its script. Size, colours, background and edges are shared.
- **The sample** shows one line in Arabic and one in English.
- **The Arabic list is short on purpose.** It has only fonts that change Arabic letters on every device. Most of the others have no Arabic letters, and Times New Roman and Courier New have them on a Mac and on Windows but not on Android.
- **Persian and Urdu** follow the Arabic choice, but keep the usual font when it is the vowel marks one: that font puts Arabic grammar's marks on their words.
- **Earlier choices carry over.** Vowel marks become the Arabic choice, with the usual font for English. Any other font stays for English, with the usual font for Arabic. Unknown saved values are the usual font.
- **Storage.** Video.js keeps the English choice where the one font was. The Arabic choice has its own key on the device, so a page still open on the earlier version neither breaks nor removes it.

Studio's caption preview reads and saves the Arabic choice. The vowel marks font came first, as one choice for all captions ([AlUmmahNow#2861](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2861)). Its rules, above all for Quran text, are in [the captions epic](AUN-CAPTIONS-transcription-translation.md#a-font-that-adds-vowel-marks-2026-12-27). The apps have no font list, only the vowel marks option, which touches Arabic letters alone.

## Decode recovery (2026-12-17)

On the watch and Shorts pages, a decode error reloads the same source once from one second past the failure before the normal provider fallback and error reporting apply ([AlUmmahNow#2607](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2607)).

## Status evidence

- PRs [AlUmmahNow#472](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/472), [AlUmmahNow#536](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/536), [AlUmmahNow#538](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/538), [AlUmmahNow#556](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/556), [AlUmmahNow#561](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/561); open [AlUmmahNow#500](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/500), [AlUmmahNow#480](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/480)

## Open questions

- None recorded in the sources.

## Conflicts between sources

- No epic number assigned; it continues Epic 1/2/8 player work and Epic 10 tokens.

## Sources

- [docs/specs/VIDEO-PLAYER.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/VIDEO-PLAYER.md)
- [docs/specs/VIDEO-PLAYER-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/VIDEO-PLAYER-PLAN.md)
- [AlUmmahNow#472](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/472)
