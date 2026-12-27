[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Epic 12: Viewer mobile apps (iOS / iPadOS / Android)

| | |
|---|---|
| **ID** | `E12` |
| **Owning repos** | [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-20 |

> iOS/iPadOS viewer (Apple step 3) and Android phone/tablet viewer (Android step 3, PR #4) merged. The Android phone and tablet viewer signs in (merged 2026-12-15, see [Signed-in Android viewer](#signed-in-android-viewer)). Apple viewer sign-in and every signed-in web action are merged (AlUmmahNowApple#157, #158, #160; in the next Apple release); see [Apple viewer: signed in](#apple-viewer-signed-in-2026-12-15).

## Goal

Native viewer apps at parity with the core web experience plus mobile strengths.

The [native viewer web parity matrix](native-viewer-web-parity.md) tracks the shared browsing surfaces.

## Scope

- Depends on: 9, 10, 11, 13

## Stories

| Story | What | Status / acceptance notes |
|---|---|---|
| 12.1 | Onboarding |  |
| 12.2 | Home | Done — both audits agree: AlUmmahNowApple#4 (merged): iOS/iPadOS home rails; AlUmmahNowAndroid#4 (merged): phone/tablet/foldable home rails; AlUmmahNowApple#4; AlUmmahNowAndroid#4 |
| 12.3 | Watch page (autoplay off by default) | In Progress — both cross-checks agree: Android WatchScreen.kt:103-116 sets playWhenReady=true when a video loads, violating EPICS.md:266-270 autoplay-off acceptance.; WatchScreen.kt PlayVideoEffect sets playWhenReady=true (autoplay ON), and the spec's watch ACs (subscribe, like, playlist, share, comments) are absent — acceptance not met. |
| 12.4 | Lamahat (short reflections) |  |
| 12.5 | Subscriptions feed |  |
| 12.6 | Library | Merged (Android, in the next release): history (pause, remove, clear all), liked videos, Watch later, playlists and subscriptions in You, AlUmmahNowAndroid#111. See [Signed-in Android viewer](#signed-in-android-viewer). Merged (Apple, in the next release) — AlUmmahNowApple#158: history, Watch later, liked videos, playlists, subscriptions |
| 12.7 | Search (Arabic diacritics-insensitive) | In Progress — both audits agree: AlUmmahNowCore#24 (merged): search suggestions, grouping, recent searches and Arabic normalisation; AlUmmahNowApple issue #15 and AlUmmahNowAndroid issue #6 (open): native search UI; AlUmmahNowCore#24; AlUmmahNowApple Packages/AUNCoreKit/Sources/AUNCoreKit/CoreSearchService.swift |
| 12.8 | Channel page | Merged (Apple, in the next release) — AlUmmahNowApple#160: Videos and Posts tabs with Subscribe and bell. In review (AlUmmahNowApple#297, AlUmmahNowAndroid#235): the channel page shows when the channel is live, see [Live on the channel page](#live-on-the-channel-page) |
| 12.9 | Community posts | Merged (Android, in the next release): posts open in the app; like, vote in polls, comment and report, AlUmmahNowAndroid#117. Merged (Apple, in the next release) — AlUmmahNowApple#160: like, poll vote, comment, report, block |
| 12.10 | Comments | Merged (Android, in the next release): read, write and reply; like; edit and delete your own; report; block, with Terms before the first post, AlUmmahNowAndroid#115. Merged (Apple, in the next release) — AlUmmahNowApple#160: write, reply, like, edit and delete own, report, block |
| 12.11 | Profile & accounts (incl. deletion 9.7) | In review (AlUmmahNowApple#297, AlUmmahNowAndroid#235): **Your channels** in the account sheet, see [Live on the channel page](#live-on-the-channel-page). Merged (Apple, in the next release) — AlUmmahNowApple#157: viewer sign-in, account sheet, sign-out and deletion. Merged (Android, in the next release): native PKCE sign-in with the shared account session, the account sheet (Edit profile, Privacy & data, Sign out, Delete account), AlUmmahNowAndroid#109 and #120. Earlier audit: In Progress — split one step: partially built, acceptance not fully met: Kimi: Android AppContainer.kt:13-16 installs GuestOnlyAuthBridge and Apple viewer has no account UI; Core/Desktop auth does not complete the mobile story.; GLM: aun-auth (Core#14) is built and used by mobile Studio, but neither mobile viewer signs in and #433 (deletion orchestration) is open. |
| 12.12 | Tablet & foldable layouts | Done — both cross-checks agree: Android WatchScreen.kt:157-177 implements expanded-width two-pane watch and Apple#4 supplies the iPadOS viewer.; Android#4: "Two-pane layout on expanded widths (tablets, unfolded foldables)" with a phone+tablet en/ar screenshot matrix; Apple#4 covers iOS+iPadOS. |
| 12.13 | Widgets & shortcuts |  |
| 12.14 | Deep links | In Progress — both cross-checks agree: Apple AppLink.swift and ViewerRootIOS.swift route video links, but ViewerBootstrap.swift:15-22 says playlists/posts/channels have no screen and Android routing is absent.; AASA + assetlinks.json verification shipped (#411 closed), but in-app deep-link routing is open (Apple#6). |

Full story text and acceptance criteria are in the source spec. Bilingual (en/ar, RTL) and Epic 1 accessibility are implicit ACs for every UI story.

## Decisions and constraints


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

- **E12 / Home (AUN-291): Done** — both audits agree: AlUmmahNowApple#4 (merged): iOS/iPadOS home rails; AlUmmahNowAndroid#4 (merged): phone/tablet/foldable home rails; AlUmmahNowApple#4; AlUmmahNowAndroid#4
- **E12 / Search (Arabic diacritics-insensitive) (AUN-296): In Progress** — both audits agree: AlUmmahNowCore#24 (merged): search suggestions, grouping, recent searches and Arabic normalisation; AlUmmahNowApple issue #15 and AlUmmahNowAndroid issue #6 (open): native search UI; AlUmmahNowCore#24; AlUmmahNowApple Packages/AUNCoreKit/Sources/AUNCoreKit/CoreSearchService.swift
- **E12 / Watch page (autoplay off by default) (AUN-292): In Progress** — both cross-checks agree: Android WatchScreen.kt:103-116 sets playWhenReady=true when a video loads, violating EPICS.md:266-270 autoplay-off acceptance.; WatchScreen.kt PlayVideoEffect sets playWhenReady=true (autoplay ON), and the spec's watch ACs (subscribe, like, playlist, share, comments) are absent — acceptance not met.
- **E12 / Profile & accounts (incl. deletion 9.7) (AUN-300): In Progress** — split one step: partially built, acceptance not fully met: Kimi: Android AppContainer.kt:13-16 installs GuestOnlyAuthBridge and Apple viewer has no account UI; Core/Desktop auth does not complete the mobile story.; GLM: aun-auth (Core#14) is built and used by mobile Studio, but neither mobile viewer signs in and #433 (deletion orchestration) is open.
- **E12 / Tablet & foldable layouts (AUN-301): Done** — both cross-checks agree: Android WatchScreen.kt:157-177 implements expanded-width two-pane watch and Apple#4 supplies the iPadOS viewer.; Android#4: "Two-pane layout on expanded widths (tablets, unfolded foldables)" with a phone+tablet en/ar screenshot matrix; Apple#4 covers iOS+iPadOS.
- **E12 / Deep links (AUN-303): In Progress** — both cross-checks agree: Apple AppLink.swift and ViewerRootIOS.swift route video links, but ViewerBootstrap.swift:15-22 says playlists/posts/channels have no screen and Android routing is absent.; AASA + assetlinks.json verification shipped (#411 closed), but in-app deep-link routing is open (Apple#6).
## Signed-in Android viewer

Built 2026-12-15 as a stacked set of PRs in AlUmmahNowAndroid, all merged into main the same day (#120 at 6bba8155); it reaches users in the next Android release. The phone and tablet viewer (`net.alummahnow.app`) now signs in and does what a signed-in viewer does on the website.

| PR | What |
|---|---|
| [#109](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/109) | Sign-in: native PKCE in a Custom Tab with the same account session as Studio (shared in `core-bridge`), no web view and no shared secret. The account sheet has the avatar, name, Sign out and Delete account (Studio's deletion flow). Includes an instrumented QA sign-in test |
| [#111](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/111) | Subscribe and the bell, like, save to Watch later and playlists, watch history, the You library, and notifications |
| [#115](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/115) | Comments and replies: write, like, edit and delete your own, report, block. The Terms come before the first comment, chat message or post |
| [#116](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/116) | Live chat sending with the web's rules (slow mode, bans), and moderator actions for channel moderators |
| [#117](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/117) | Community posts in the app: read, like, vote, comment, report |
| [#120](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/120) | Edit profile (names and bio in English and Arabic, timezone, profile and cover photos cropped on the device) and Privacy & data (diagnostics switch, download your data, delete your data) |

Rules:
- **TV stays guest.**
- The Terms are accepted per account before the first user-generated content, as Play's UGC policy needs.
- Every web action is listed in the PRs with ✅, or ↗ where it still opens on the website (channel pages, articles, card sets and link posts).

Store answers:
- The viewer's content rating now answers "Users interact: Yes".
- Data safety declares Name, Photos (avatar and cover), user-generated content, and the opt-in crash logs and diagnostics.
- Account creation is "Username and password" plus "Username and other authentication".
- Delete-account URL: `https://profile.auth.alummahnow.net/delete-account`. Delete-data URL: `https://videos.alummahnow.net/en/settings/privacy`.
- The same opt-in crash logs and diagnostics are declared for TV, Studio and Admin too, so TV now answers Yes to collecting data (#120, closing [AlUmmahNowAndroid#119](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/issues/119)).

The Apple viewer signs in (merged); see [Apple viewer: signed in](#apple-viewer-signed-in-2026-12-15).

## Live on the channel page

In review for iPhone, iPad, Mac and Apple TV (AlUmmahNowApple#297), Android phones, tablets and TV (AlUmmahNowAndroid#235), and [Windows and Linux](E16-desktop-viewer.md) (AlUmmahNowDesktop#307).

- **Live-now card.** While a channel is live, its page shows the live stream at the top, before the videos, signed in or not. The card opens the app's live player. When a section on the channel's Home tab already shows the same live stream, the card is left out.
- **Live tab.** Live now, then upcoming (soonest first), then past live streams that have a recording. The tab is there only when it has something to show. Cancelled streams, and scheduled ones more than six hours past their time, are left out.
- **Staying current.** The app reads the live state when the page opens, on pull to refresh or F5, on return to the app, and once a minute while the page is on screen. The one-minute read asks only for streams on air.
- **When the read fails.** Videos and posts stay as they are. The Live tab shows the usual error with Retry. When live streams are switched off, nothing live is shown.
- **One source.** Every app reads `GET /api/live-streams?channelId=…&status=live|scheduled|ended`, for both the card and the tab.
- **Home sections.** Live streams in a section show the picture, title and a live badge or start time, and open the live stream. Community posts in a section open the post.
- **Your channels.** The account sheet or menu lists **Your channels** (قنواتك) and then **Channels you manage** (القنوات التي تديرها), as on the website. Choosing one opens its page in the app. It does not change **Acting as**. Android TV has the same list; Apple TV has no sign-in. An account with no channels does not see the groups.

## Apple viewer: signed in (2026-12-15)

Owner, 2026-12-15: the viewer apps must match the website fully when signed in, sign-in plus every signed-in action, with no write carved out. iPhone, iPad and Mac are covered. Apple TV stays guest-only (device-flow sign-in is Epic 15).

**PRs (merged in order, in the next Apple release):** AlUmmahNowApple#157 sign-in and account · #158 watch-page and library actions · #160 comments, community and live chat · #169 acting identity and profile photo.

| Area | Signed-in action | PR |
|---|---|---|
| Account | Sign in (Auth PKCE web authenticator, the Studio flow), avatar, name, Sign out, Delete account (erase + Auth delete, resumes if interrupted) | #157 |
| Notifications | Bell, list, unread count; Mac gains the bell | #157 |
| Watch | Like; Save to Watch later and playlists, New playlist; in-app Report (video, channel) | #158 |
| Channel | Subscribe, bell level (all / highlights / none) | #158 |
| Library | History (list, remove, clear, pause), Watch later, liked videos, playlists (rename, privacy, delete, reorder), subscriptions | #158 |
| Comments | Write, reply, like, edit and delete own, report, block the author | #160 |
| Community | Channel page with Posts: like, poll vote, comment, report, block | #160 |
| Live | Chat with the web's rules (500 characters, slow mode, subscribers-only, duplicates, links, blocked words), remove own message, moderator pin/unpin/remove/restore/block, reminders. The chat opens on its newest message; once scrolled from its top, its top edge fades under the pinned message instead of cutting a line | #160 |
| Identity | Profile photo from the videos profile; the account sheet's **Acting as** row (Personal tag) switches between yourself and the channels you manage. Comments, replies, chat and posts go out as that identity, with its avatar beside each input | #169 |

**Decisions**

- **Shared session code.** Studio's sign-in and account-deletion code moved into a shared `AUNAccount` package rather than being copied; Studio and the viewer use the same flow and sheets.
- **OAuth clients.** The viewer uses the native clients that Auth already registers (`0013_native_clients`, redirect `alummahnow://auth/callback`); no Auth change was needed.
- **One account at a time,** as on the web. Signing out unregisters push before the token is dropped.
- **Reports from guests** keep the web report page, so reporting never needs an account (App Store guideline 1.2). Signed-in viewers report in the app through `POST /api/moderation/reports`.
- **Blocks are local for now.** Blocked channels, chat users and comment authors are stored on the device behind a sync hook, so a server list can replace it without UI changes. Account blocks on the server (`/api/blocked-channels`, AlUmmahNow#2565) are on QA; syncing the app's list with them goes through that hook.
- **Community terms are accepted locally.** Before the first comment, reply, post comment or chat message, the app shows the community guidelines (report, block, filtering, contact) and stores the acceptance per account and terms version behind a hook. The server has creator terms only.
- **App Store privacy.** The viewer now declares Email Address, Name, User ID, Product Interaction and Other User Content, all linked to the person, App Functionality only, no tracking (`store/apple/app-privacy.md` in AlUmmahNowApple).

## Open questions

- None recorded in the sources.

## Sources

- [docs/epics.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics.md)
- [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)
- [AlUmmahNowApple/docs/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/e1777cba481c31a0967befa9e25ac5672125a092/docs/PLAN.md)
- [AlUmmahNowAndroid/docs/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/blob/4e7eb38a5a18a3f255ca83697e5c806b3a524160/docs/PLAN.md)
