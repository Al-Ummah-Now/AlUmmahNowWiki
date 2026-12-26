[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Epic 19: Studio desktop (Windows, macOS, Linux)

| | |
|---|---|
| **ID** | `E19` |
| **Owning repos** | [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md), [AlUmmahNowCore](../repos/AlUmmahNowCore.md), [AlUmmahNowTools](../repos/AlUmmahNowTools.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-23 |

> Studio MVP shipped on Mac, Windows and Linux (2026-11-11 to 11-12): sign-in with several accounts, channel picker, upload of files or a folder with set-for-all values, manage videos, bulk edit, analytics. MSI, portable zip, `.deb` and Flatpak come from the Desktop release workflow. Studio for Mac ships through the Mac App Store and TestFlight since 2026-12-23 ([APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store), [AlUmmahNowApple#244](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/244)); its first upload to App Store Connect was `v0.1.25`. The screens for captions, analytics, institution mode, the editor and pre-encode are merged: Mac [AlUmmahNowApple#37](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/37), [AlUmmahNowApple#39](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/39), [AlUmmahNowApple#43](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/43); Windows and Linux [AlUmmahNowDesktop#45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45), [AlUmmahNowDesktop#46](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/46), in Desktop releases since `v0.1.5`. Going live from the computer's own camera is in [`v2026.12.36`](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/releases/tag/v2026.12.36) for Windows and Linux ([AlUmmahNowDesktop#256](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/256)) and in `v0.1.25` for the Mac ([AlUmmahNowApple#232](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/232)).

## Goal

Encoding, transcription, batch upload and video editing on the desktop.

## Scope

- Depends on: 9, 11, 30

## Stories

| Story | What | Status / acceptance notes |
|---|---|---|
| 19.1 | Content library, bulk edit | Shipped: manage videos, live search, single and bulk edit ([AlUmmahNowApple#18](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/18), [AlUmmahNowDesktop#26](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/26)). |
| 19.2 | Batch upload for creators | Batch and folder upload shipped ([AlUmmahNowApple#17](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/17), [AlUmmahNowDesktop#25](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/25)). This is the creator's batch upload, within their tier's limits. Admin bulk import is a separate app, AlUmmahNowTools ([TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md)); Studio does not replace it (owner, 2026-11-21). |
| 19.3 | Local encoding (hardware encoders) | Building (D11). Studio can encode the server's own ladder on the creator's computer and upload the rungs before the server transcodes. The server checks every rung (ladder, codecs, segments, every segment decoded, picture and sound matched against the source) and encodes itself when anything is off. Server contract: [AlUmmahNow#1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386). Core ladder (matches the server across 30 sizes) and HLS packaging: [AlUmmahNowCore#43](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/43). Mac uploader: [AlUmmahNowApple#36](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/36). Server encoding stays the default. Screens: [AlUmmahNowApple#43](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/43), [AlUmmahNowDesktop#45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45), [AlUmmahNowDesktop#46](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/46); Core adapters [AlUmmahNowApple#42](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/42). |
| 19.4 | Transcription & caption editor | Building (D10). Captions are transcribed on the server by default, or free on the creator's computer with whisper.cpp; on-device drafts go through the same Quran layer and spend no caption minutes. The editor splits, merges, nudges and deletes cues and keeps Quran segments as the server sent them. [AlUmmahNow#1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386) (on-device transcript route), [AlUmmahNowCore#43](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/43) (whisper in the desktop builds, caption segmenting), [AlUmmahNowApple#36](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/36) (caption clients, cue editing). Screens: [AlUmmahNowApple#37](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/37), [AlUmmahNowDesktop#45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45); on-device engine [AlUmmahNowApple#42](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/42), [AlUmmahNowDesktop#46](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/46). |
| 19.5 | Video editor | Building. Trim, cut, join, move and append on Core's EDL as atomic edits with undo/redo, flattened for playback and export ([AlUmmahNowCore#43](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/43); Mac composition and export in [AlUmmahNowApple#36](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/36)). Editor timeline: [AlUmmahNowApple#43](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/43), [AlUmmahNowDesktop#46](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/46) (GES export on Linux, MediaComposition on Windows). Titles and lower thirds: Core edits `addTitle`, `setTitle` and `removeTitle` ([AlUmmahNowCore#46](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/46), v0.4.0-rc.2); desktop editor [AlUmmahNowDesktop#48](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/48), Mac editor [AlUmmahNowApple#44](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/44) (same rules and layout): add, reword, move, retime and remove with undo; Arabic and English lines, each shaped in its own direction; previewed over the picture and drawn into the export (Core Image on the Mac). |
| 19.6 | Analytics deep dive | Basic charts shipped ([AlUmmahNowApple#25](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/25), [AlUmmahNowDesktop#32](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/32)); deep dive building: summary, daily metrics over any range, retention curve and CSV export (UTF-8 with BOM so Excel opens Arabic) in [AlUmmahNowApple#36](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/36). Screens: [AlUmmahNowApple#39](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/39), [AlUmmahNowDesktop#45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45). |
| 19.7 | Live control room (D3) | Windows and Linux: stream settings, health, Go live and End stream, chat and moderation, start times, event types and premieres ([AlUmmahNowDesktop#162](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/162)), with OBS or another encoder. **Go live from this device**, with the computer's own camera and microphone: Windows and Linux [AlUmmahNowDesktop#256](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/256) ([`v2026.12.36`](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/releases/tag/v2026.12.36), 2026-12-22); Mac [AlUmmahNowApple#230](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/230) and [AlUmmahNowApple#232](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/232) (first uploaded to App Store Connect with `v0.1.25`, 2026-12-23). Server contract: [AlUmmahNow#2692](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2692) (`v2026.12.22`). OBS stays available everywhere. |
| 19.8 | Teams & roles | Channel roles spec (PR #462) supersedes "uses auth RBAC". |
| 19.9 | Institution mode | Building. Until organisations exist (AUN-SUBS S10), each account has one brand kit and one shared asset library (50 assets, 1 GB) used by all its channels and their teams; only the owner changes them; both are in the data export and erased with the account. [AlUmmahNow#1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386), [AlUmmahNowApple#36](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/36). Screens: [AlUmmahNowApple#39](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/39), [AlUmmahNowDesktop#45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45). The editor's titles take the saved kit's colours (bar, box or minimal template), side and logo ([AlUmmahNowDesktop#48](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/48), [AlUmmahNowApple#44](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/44)). |

Full story text and acceptance criteria are in the source spec. Bilingual (en/ar, RTL) and Epic 1 accessibility are implicit ACs for every UI story.

The owner approved web parity for 19.5 and 19.9 on 2026-12-04. See the [Web Creator Studio delivery plan](AUN-CREATOR-STUDIO-web-creator-studio.md#desktop-studio-parity-on-web).

## Web Studio parity on Windows and Linux

Windows and Linux Studio are being brought to parity with web Studio, one page at a time. Each page gets en/ar and light/dark review frames in CI, and the header, language, theme and account controls stay the same as in the other apps.

| Web page | Desktop PR | Notes |
|---|---|---|
| Move from YouTube (§6) | [AlUmmahNowDesktop#161](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/161) | The five-step wizard; see [Move from YouTube](AUN-YT-IMPORT-move-from-youtube.md#windows-and-linux-studio). |
| Live: start times, event types, chat settings and premieres (§5) | [AlUmmahNowDesktop#162](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/162) | An optional start and event type for new streams, a Settings card to change or clear them, and premieres scheduled from a video, with reschedule, swap, start now, end and cancel; see [E17 §6](E17-live-in-apps.md#6-platforms). |
| Social (§12) | [AlUmmahNowDesktop#163](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/163) | Connected accounts (Telegram by code; X, Bluesky and Mastodon in the browser while Studio waits), each account's rules, the Post text with the per-network preview, recent posts with Try again, feeds and webhooks; see [AUN-SOCIAL](AUN-SOCIAL-social-media-management.md#windows-and-linux-studio). |
| Site (§13) | [AlUmmahNowDesktop#164](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/164) | The site's address, status and checklist; theme, name, logo and icon, languages, menu, About, home page, search engines and redirects, saved with the site's ETag; pages with the block editor, versions, publish and preview; own domains with their DNS records; see [AUN-SCHOLAR-SITES](AUN-SCHOLAR-SITES-scholar-sites.md#75-windows-and-linux-studio). |
| Settings: General and Permissions (§14) | [AlUmmahNowDesktop#165](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/165) | General: ownership, Move channel (the new owner from the channel's admins, the typed @handle, a fresh sign-in when the server asks, the open offer with Withdraw), upload limits, the account's upload defaults with their editor and variable guide, and Delete channel; Permissions: invite by email or @handle with suggestions, change role, remove, pending invitations, leave and the team's activity; Brand's shared files gain Download; see [AUN-CHANNEL-ROLES](AUN-CHANNEL-ROLES-channel-roles.md#what-is-built) and [AUN-CHANNEL-CLAIM §8](AUN-CHANNEL-CLAIM-channel-claim-transfer.md#8-platforms). |
| Upload form (§15) | [AlUmmahNowDesktop#168](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/168), [AlUmmahNowCore#83](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/83) | Each file's own English and Arabic title and description (under Details), the account's upload templates (the default one on load, None, and the values a template asks for, such as the surah), the AI's category from the form's text before the video exists, Auto, Short or video, Unlisted and Save as draft, a frame of the video (10 to 90 %) or an image of the uploader's own as the thumbnail (JPEG, PNG or WebP, 2 MB at most, 320×180 at least, the video's shape), and the comments setting. Format, comments and the thumbnail are sent once the video exists; Save as draft starts private until a Core release carries `isDraft`. |

## Bulk upload like the Tools importer (owner-approved 2026-12-09)

Windows and Linux Studio's Upload page gets the AlUmmahNowTools bulk importer's features for the creator's own channels, within tier limits. Admin import into other people's channels stays in Tools. macOS is not part of this work.

| Part | Desktop PR | What it adds |
|---|---|---|
| Sidecars, metadata, files uploaded before | [AlUmmahNowDesktop#175](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/175) | Files named after a video are matched as Tools matches them: captions `name.<lang>.srt/.vtt/.sbv`, chapters `name.chapters.txt/.json`, a thumbnail (`name.jpg`, `.thumb.jpg`, `.cover.jpg`, `.thumbs/`) and yt-dlp `info.json` or, when no file has a description, `name.description`. Values from `metadata.csv` and a video's `name.json` (Tools' `ImportMetadata` columns) replace the "Set for all" ones, and each row shows them before upload. A title or description without its language goes into the Arabic or English field by its letters ([rules](TOOLS-ADMIN-admin-import-tool.md)); beside an Arabic title the file's name is not used as the English one, and the row names the Arabic title. A caption without a language in its name takes it from offline detection (Tools PR #147); when the text doesn't settle it, the person picks Arabic, English or leave it out. Files this account already uploaded are left out: the server's upload fingerprint (name, size, last change, SHA-256 of the first and last MiB) and the existing resume endpoint tell finished, unfinished and gone apart. No new endpoint. |
| Transcription and upload speed | [AlUmmahNowDesktop#176](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/176) | Optional per batch: each uploaded video is transcribed on this computer (whisper.cpp through Core, with a choice of model) and sent as the language's caption draft. A file with its own captions keeps them. The server can then translate the captions into the other site language from the plan's caption minutes; running out is shown to the person. Settings → Upload speed sets how many files are checked (default 2, up to 8), pre-encoded (4, up to 4) and uploaded (3, up to 5) at once, the Tools caps. Transcription runs one video at a time. Quran recognition is not part of it, because Core does not expose it. |

| Pause new uploads | [AlUmmahNowDesktop#225](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/225) (in `v2026.12.21`); encodes and the YouTube move wait too, and **Pause everything now**, in [AlUmmahNowDesktop#232](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/232) (`v2026.12.24`) | One control on the Uploads card: **Pause new uploads**, which is the same as "stop after the current files". Files that are sending finish. Every file that hasn't started (queued, or waiting for the network with nothing sent) is paused in the queue and shows "Waiting: new uploads are paused". These files are not failed or removed. Files added meanwhile wait too, by hand or from a watched folder, and so do dub tracks not yet sent. The button becomes **Resume new uploads**, an outlined "on" toggle rather than the main action. It resumes only the files it held, in queue order. A file paused by hand stays paused. "Start now" on a held row starts that one file. The pause belongs to the account and is saved, so it is still on after the app is closed and opened again. The files that were sending then continue. Held files don't count as active uploads in the quit warning. The wording matches the Tools importer, which has the same control. Sizes in Studio now keep their number and unit together (no-break space). |

Follow-up ([AlUmmahNowCore#93](https://github.com/Al-Ummah-Now/AlUmmahNowCore/issues/93)): Core's upload engine doesn't send the `fingerprint` on initiate yet, so the server's own claim only covers uploads from the web. Studio keeps a per-account record of what it has uploaded in the meantime.

## AlUmmahNowTools is not retired

An earlier version of this page planned to retire AlUmmahNowTools once Studio had folder watch and duplicate checks. The owner withdrew that on 2026-11-21: AlUmmahNowTools is the **admin** import app (bulk import into any channel without tier limits, social import and sync, captions and translation requests), signed in through Auth and working only through admin-api. See [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md). Studio's batch upload stays the creator's tool. Folder watch with approvals and SHA-256 duplicate checks are still worth adding to Studio for creators, as Studio stories in their own right.

## Desktop design: Lantern Glass (owner-approved 2026-11-18)

The Windows and Linux Studio share one design language with the web and phone apps, built from the
Fawanees entry of the shared native theme registry (`packages/fanous-tokens`; vendored into
`AlUmmahNowDesktop/src/AlUmmahNow.App/Theme/fanous` by `scripts/sync-fanous.sh`, including the native registry `FanousThemes.cs`). Proposal and mockups:
[review page](https://claude.ai/artifact/H4C79akpcL19v7qm2f5iUV). Rules:

- **The header is the web Fawanees header, colour for colour** (owner rule 2026-11-18), from the shared
  native registry (`FanousThemes`, `feat/native-theme-generators`): 90° gradient `#0b1d2a → #30342d →
  #0b1d2a` (Light: `#0e2b3d → #33403d → #0e2b3d`; dark in both), a `#184456` line then a gold rule
  (`#f4ae3a` at 66 %), text `#f7f1e8`/`#fbefd0`, icons `#d6dfe2`/`#f5cf92`, nav hover/active/search
  colours. No art and no glow in the header; one header across the window. The page is the registry's
  solid page colour (`#f3eee5` / `#09151e`, AlUmmahNow#1596).
- **Depth, not a recolour.** The owner's lantern-string art (crop/resize only) hangs over the sign-in
  card; frosted cards with a gold-tinted edge, a top
  sheen and a gold glow; gold for primary actions, the selected nav item, selected cards, progress and the
  playhead only.
- **Platform materials.** Windows 11: Mica window, in-app Acrylic sidebar/cards/menus; the gold glow is a
  coloured composition shadow (ThemeShadow is grey only). Linux: libadwaita, solid surfaces with the same
  edge, sheen and glow (GTK has no backdrop blur).
- **Shell.** A sidebar headed by the one identity menu (channels: name + Channel and role; people: name +
  Personal; Add another account, Add a passkey, Sign out) replaces the tab strip, the Channel picker and the
  Account menu. Settings sits at the sidebar's foot. Below 1200 px the sidebar is an icon rail; the window's
  minimum is 1024x700.
- **Cards.** Buttons go in the card's footer, end-aligned (left in Arabic). Layouts fill the window (two
  columns at 1440, more grid columns at 1920).
- **Light or Dark only**, saved in Studio's settings (Dark by default); no System option anywhere (an old
  saved System reads as Dark). Studio starts in the saved language (Arabic by default).
- **Never fatal.** A theme that fails to load is reported to the crash file and Studio keeps the stock look.
- **Studio opens at rest.** No field takes focus on start; Ctrl+K or "/" jumps to the header search, and the
  Tab order is unchanged. The header search is the web's pill (`nav-search-*` radius and colours).
- **Media time never mirrors** (owner 2026-11-19; Apple HIG, Material, and our web and mobile players). In
  Arabic, the Studio Timeline's ruler, lanes, clips and playhead, the viewer's seek bar, and its
  rewind/play/forward group run left to right with their LTR icon shapes. Only the chrome around them
  (tools, lane labels, time readouts, pickers) and lists such as Clips follow the page direction.
- **File sizes read the same on every platform**, as the web upload page does (shared-types `formatBytes`:
  1024 steps, Intl short units, at most one decimal; upload rows and progress show exactly two, "1.43 MB" /
  «١٫٤٣ م.ب»). The OS's own size format is never used. A plural "bytes" waits on AlUmmahNow#1645 and
  AlUmmahNowDesktop#64.
- **Search suggestions show the card's title** in the page language (owner 2026-11-19). The API's
  suggestions carry only the original title (AlUmmahNow#1648), so Studio names a video suggestion from that
  video's card when it is on the page.
- **Encode shows the time left**, estimated from the pace so far ("Encoding, 62%, About 2:28 left").

PRs (stacked; each merges after the owner approves its frames): shell and identity menu
[AlUmmahNowDesktop#55](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/55), Upload
[#56](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/56), Videos grid
[#57](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/57), Analytics
[#58](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/58), Timeline and Encode
[#59](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/59), Settings and sign-in cards
[#60](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/60), viewer tokens and no System theme
[#61](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/61). #55–#58 are merged (2026-11-19); #59–#61 passed
review and wait for the owner. Review frames come from the `review-shots` job (Linux) and the
"Lantern Glass review frames" step (Windows) in the Studio CI workflows.

**Review frames show realistic content, never test data.** Studio frames run on the demo backend (real
tags, a search that narrows, a running and a finished encode). The viewer's frames use the demo catalog
(`AUN_DEMO=1`) with committed title-card thumbnails (`tests/fixtures/viewer-thumbs`). Its watch frames play
a committed fixture (`tests/fixtures/watch`: a title-card video with in-story English and Arabic captions,
`AUN_FIXTURE_MEDIA`), so the playback gate never depends on a remote stream (#65). The QA-catalog runs stay
as tests, with their screenshots in the `*-scenarios` artifacts. The Windows CI installs ffmpeg with
retries and stops at that step if it is missing (#66).

## Agents

An approved AI agent can drive the running desktop Studio (files, upload queue, encode and pre-encode, editor, titles, offline captions) through the `aun` CLI (`aun studio`, `aun mcp`). The CLI talks to Studio over a same-user pipe or socket, and Studio makes the server calls with its own sign-in: [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md) (planned; `AGT-D14`–`AGT-D23` decided, `AGT-D18` on 2026-12-03).

## Decisions and constraints

- [D3](decisions.md#d3-live-provider): Live provider (decided 2026-11-11: both), see the [D3 page](D3-live-provider.md)
- [D9](decisions.md#d9-linux-ui-toolkit-for-c): Linux UI toolkit for C# (decided)
- [D10](decisions.md#d10-transcription-location): Transcription location (decided 2026-11-14: server by default, on-device option in desktop Studio)
- [D11](decisions.md#d11-who-encodes-renditions): Who encodes renditions (decided 2026-11-14: server by default, optional desktop pre-encode verified server-side)
- [D1](decisions.md#d1-app-stack): App stack (decided)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- D2/D3 update: [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686) (merged 2026-11-10 as `f4cca7db`)

- Studio MVP, Desktop: [AlUmmahNowDesktop#24](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/24), [AlUmmahNowDesktop#25](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/25), [AlUmmahNowDesktop#26](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/26), [AlUmmahNowDesktop#27](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/27) (release packages), [AlUmmahNowDesktop#32](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/32) (merged 2026-11-11)
- Studio MVP, Mac: [AlUmmahNowApple#16](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/16) to [AlUmmahNowApple#19](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/19) (its plan for notarized downloads was replaced by the Mac App Store on 2026-12-23), [AlUmmahNowApple#25](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/25) (merged 2026-11-12)
- NAT-S2 (2026-11-14): [AlUmmahNow#1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386), [AlUmmahNow#1378](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1378) (media container build fix), [AlUmmahNowCore#43](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/43), [AlUmmahNowApple#36](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/36), Core `v0.4.0-rc.1` ([AlUmmahNowCore#44](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/44)), [AlUmmahNowApple#42](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/42), [AlUmmahNowDesktop#43](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/43); screens held for owner review: [AlUmmahNowApple#37](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/37), [AlUmmahNowApple#39](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/39), [AlUmmahNowApple#43](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/43), [AlUmmahNowDesktop#45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45), [AlUmmahNowDesktop#46](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/46)
- Core: loopback sign-in for desktop and upload resume fix, [AlUmmahNowCore#27](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/27), [AlUmmahNowCore#29](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/29), released as `v0.3.0-rc.1` ([AlUmmahNowCore#30](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/30))

GitHub issues and PRs that name this epic (org-wide sweep, 2026-11-10):

| Repo | # | Type | Title | State | Updated |
|---|---|---|---|---|---|
| AlUmmahNow | [#309](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/309) | PR | docs: native apps epics (9–24), embeds/discussions/tiers (25–27), AI moderation (28) — onto main | MERGED | 2026-11-08 |
| AlUmmahNow | [#462](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/462) | PR | docs(specs): per-channel roles spec and plan (cites 19.8) | OPEN | 2026-11-10 |
| AlUmmahNowApple | [#10](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/10) | issue | Studio stories after the spikes (Epics 18, 19, 30) | OPEN | 2026-11-08 |
| AlUmmahNowCore | [#15](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/15) | PR | feat(aun-upload): resumable TUS upload engine, folder watching, FFI facade | MERGED | 2026-11-08 |

### Since 2026-12-16

- **Notifications bell and inbox** in Studio and the viewer on Windows and Linux: [AlUmmahNowDesktop#221](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/221), in [`v2026.12.22`](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/releases/tag/v2026.12.22).
- **Desktop widgets** for a channel's numbers in Studio for Windows: [AlUmmahNowDesktop#267](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/267), merged 2026-12-23, not in a release yet.
- **Studio for Mac** through the Mac App Store and TestFlight: [AlUmmahNowApple#244](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/244), `v0.1.25`.

### Reconciled 2026-11-21

- **E19 / Live control room (D3) (AUN-361): Backlog** — both cross-checks agree: #1373 is web Studio Live; desktop Studio has no stream keys/OBS export/health/chat control room.; Web Studio Live shipped (#872/#1373) but the desktop Studio app has no live surface (open PRs Desktop#45/46/48 are captions/editor/brand kit).
## Open questions

- None recorded in the sources.

## Conflicts between sources

- Epic 29 and STATUS-5-8 refer to team roles as "native 19.6"; EPICS.md numbers Teams & roles **19.8** (19.6 is analytics).
- Chat: Epic 19 was Tauri-based before D1.

## Sources

- [docs/epics.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics.md)
- [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)
- [AlUmmahNowDesktop/docs/D9-FINDING.md](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/blob/0bc3371825c4533b416d77293bf3a55e33e92c75/docs/D9-FINDING.md)
