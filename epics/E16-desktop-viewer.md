[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Epic 16: Desktop viewer (Windows, macOS, Linux)

| | |
|---|---|
| **ID** | `E16` |
| **Owning repos** | [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-25 |

> Windows (WinUI 3) and Linux (GTK 4) viewer projects proven in CI; macOS viewer target in Apple.

## Goal

Native desktop viewers: macOS (Swift), Windows (WinUI 3), Linux (GTK 4).

The [native viewer web parity matrix](native-viewer-web-parity.md) tracks the shared browsing surfaces.

## Scope

- Depends on: 10, 11, 13

## Stories

| Story | What | Status / acceptance notes |
|---|---|---|
| 16.1 | Native desktop shells | Done — both audits agree: AlUmmahNowApple#11 (merged): macOS viewer shell; AlUmmahNowDesktop#6 and #10 (merged): GTK 4 and WinUI 3 viewer shells; AlUmmahNowDesktop#6; AlUmmahNowDesktop#10; AlUmmahNowApple#11 |
| 16.2 | Distribution (Mac App Store, MSIX/winget, Flathub) | In Progress — both audits agree: AlUmmahNowApple#19, #38 (merged): notarized Mac downloads and store release infrastructure; AlUmmahNowDesktop#6, #27, #44 (merged): Flatpak, MSI/deb and Microsoft Store infrastructure; AlUmmahNowDesktop issue #15 (open): Flathub source build and signing inputs; AlUmmahNowDesktop#27; AlUmmahNowDesktop#44; AlUmmahNowApple#19. Since 2026-12-23 every Apple app ships through its store, with no Mac download ([APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)) |
| 16.3 | Mini-player, media keys, notifications | In Progress — both audits agree: AlUmmahNowDesktop#6 (merged): Linux MPRIS; AlUmmahNowDesktop#10 (merged): Windows SMTC; AlUmmahNowDesktop#6; AlUmmahNowDesktop#10 |
| 16.4 | Downloads & Listen mode on desktop |  |

Full story text and acceptance criteria are in the source spec. Bilingual (en/ar, RTL) and Epic 1 accessibility are implicit ACs for every UI story.

## Windows and Linux viewer parity

The original viewer opens a video feed and has a native watch page, live browsing and playback, settings, and a signed-in library for personal playlists and Watch later.

| Surface | Windows and Linux implementation |
| --- | --- |
| Search | Header search, on-device recents, suggestions, paginated results, and type filters for videos, Shorts, channels, playlists, and posts. Videos play in the viewer. [Desktop PR 217](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/217) |
| Explore | Ranked Trending and its popular-this-month fallback, content-language selection, category counts with filtered Search links, seasonal rails, Live now, and new channels. [Desktop PR 218](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/218) |
| Sidebar and browsing | Native Subscriptions, Events, and channel pages. Events follows the `eventCalendar` feature. Inside Library, Manage playlists contains Remove duplicates for eligible personal playlists and Watch later. Channel tabs respect configured order and hide empty Shorts, playlist and Live tabs. Search adds date, duration, language, verification, sort and channel scope. Secondary informational pages open on the localized videos site. [Desktop PR 219](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/219) |
| Home | Featured video, server-ordered Home discovery rails with their actual ranking labels, and latest videos. [Desktop PR 220](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/220) |
| Live on the channel page | A live-now card before the videos, a Live tab (live, upcoming, past with a recording), live and post cards in Home sections, and **Your channels** and **Channels you manage** in the account menu, which open the channel page and leave the acting identity alone. F5 refreshes the page. The rules are the same as in the [mobile viewers](E12-viewer-mobile.md#live-on-the-channel-page). In review: [Desktop PR 307](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/307) |
| Collections and playback | Native History with playback checkpoints and resume, Liked, Watch later, ordered playlist playback, and a dedicated Shorts player. Channel Home uses populated sections in server order, and About shows profile details and links. The sidebar collapses into the header menu on narrow windows. [Desktop PR 222](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/222) |
| Act as | The account button shows the acting identity's avatar and opens the only menu where the identity is chosen. The menu lists the person first (name + **Personal**), then the channels they own or help run (name + **Channel**, with their role when they are not the owner). Comments, likes and subscriptions go out as that identity through the `channelId` header, like the website. Action UIs, such as the Shorts comment box, show only the acting avatar, whose accessible name is "Acting as {name}". They have no picker. The choice is kept per account and falls back to the person when the channel is no longer listed. The rows are shared with Studio's identity menu. [Desktop PR 229](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/229) |

The viewer uses thumbnail cards for search results, stacked artwork for playlists, and avatar cards for channels. Explore uses grouped thumbnail grids and marks live streams on their cards. Channel pages show the channel banner, avatar, handle, and subscriber information when the API provides them, with horizontal tabs. Shorts play in a portrait frame with compact actions and previous and next navigation. [Desktop presentation updates](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/222)

All of these PRs were merged on 2026-12-18, together with notifications ([desktop bell PR](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/221)).

## Decisions and constraints

- [D9](decisions.md#d9-linux-ui-toolkit-for-c): Linux UI toolkit for C# (decided)
- [D1](decisions.md#d1-app-stack): App stack (decided)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence


GitHub issues and PRs that name this epic (org-wide sweep, 2026-11-10):

| Repo | # | Type | Title | State | Updated |
|---|---|---|---|---|---|
| AlUmmahNow | [#309](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/309) | PR | docs: native apps epics (9–24), embeds/discussions/tiers (25–27), AI moderation (28) — onto main | MERGED | 2026-11-08 |
| AlUmmahNowApple | [#9](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/9) | issue | Viewer stories after the first slice (Epics 12-17, 20-22) | OPEN | 2026-11-08 |

### Reconciled 2026-11-21

- **E16 / Native desktop shells (AUN-333): Done** — both audits agree: AlUmmahNowApple#11 (merged): macOS viewer shell; AlUmmahNowDesktop#6 and #10 (merged): GTK 4 and WinUI 3 viewer shells; AlUmmahNowDesktop#6; AlUmmahNowDesktop#10; AlUmmahNowApple#11
- **E16 / Distribution (Mac App Store, MSIX/winget, Flathub) (AUN-334): In Progress** — both audits agree: AlUmmahNowApple#19, #38 (merged): notarized Mac downloads and store release infrastructure; AlUmmahNowDesktop#6, #27, #44 (merged): Flatpak, MSI/deb and Microsoft Store infrastructure; AlUmmahNowDesktop issue #15 (open): Flathub source build and signing inputs; AlUmmahNowDesktop#27; AlUmmahNowDesktop#44; AlUmmahNowApple#19
- **E16 / Mini-player, media keys, notifications (AUN-335): In Progress** — both audits agree: AlUmmahNowDesktop#6 (merged): Linux MPRIS; AlUmmahNowDesktop#10 (merged): Windows SMTC; AlUmmahNowDesktop#6; AlUmmahNowDesktop#10
## Open questions

- None recorded in the sources.

## Conflicts between sources

- Chat: Epic 16 was "PWA + Tauri" before D1 (2026-11-08).

## Sources

- [docs/epics.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics.md)
- [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)
