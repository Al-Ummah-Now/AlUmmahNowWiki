[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Epic 18: Studio mobile (iOS / iPadOS / Android)

| | |
|---|---|
| **ID** | `E18` |
| **Owning repos** | [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md), [AlUmmahNowCore](../repos/AlUmmahNowCore.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-23 |

> Studio MVP shipped on iPhone, iPad and Android phone and tablet (2026-11-11 to 11-12): sign-in with several accounts, channel picker, resumable single and batch upload, manage videos, bulk edit, soft delete and restore, analytics. Releases: Apple goes to TestFlight on a tag (latest `v0.1.25`, 2026-12-23); Android goes to the GitHub release and to Google Play testing. Both apps have the notifications inbox (Android since 2026-12-18, Apple since 2026-12-19), and since 2026-12-22 a person can create their first channel in the app. Going live from the phone is in TestFlight on iPhone and iPad; the Android part ([AlUmmahNowAndroid#188](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/188)) is still open.

## Goal

Manage, upload, edit and go live from a phone.

## Scope

- Depends on: 9, 10, 11, 30, D3

## Stories

| Story | What | Status / acceptance notes |
|---|---|---|
| 18.1 | Dashboard | Partly shipped: account and channel picker, content tabs with counts ([AlUmmahNowApple#16](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/16), [AlUmmahNowAndroid#7](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/7)). |
| 18.2 | Upload from phone (TUS, background) | Shipped: resumable single and batch upload with set-for-all values ([AlUmmahNowApple#17](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/17), [AlUmmahNowAndroid#8](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/8)). |
| 18.3 | Edit details | Shipped: single and bulk edit, soft delete and restore ([AlUmmahNowApple#18](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/18), [AlUmmahNowAndroid#9](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/9)). |
| 18.4 | Comments & community |  |
| 18.5 | Analytics | Basic charts shipped ([AlUmmahNowApple#25](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/25), [AlUmmahNowAndroid#9](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/9)). The separate Android value-axis PR ([AlUmmahNowAndroid#12](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/12)) was closed without merging. |
| 18.6 | Channel management | Partly shipped: a signed-in person without a channel creates their first one in the app, and the server decides whether the form shows. Apple [AlUmmahNowApple#238](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/238) (TestFlight, `v0.1.19`), Android [AlUmmahNowAndroid#187](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/187) ([`v2026.12.22`](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/releases/tag/v2026.12.22)). |
| 18.7 | Go live from phone (D3) | In progress. **iPhone and iPad:** go live with the device's camera, in TestFlight since `v0.1.19` (engine [AlUmmahNowApple#230](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/230), screens [AlUmmahNowApple#232](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/232)). **Android:** [AlUmmahNowAndroid#188](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/188) is open, not merged. The apps send HTTPS HLS to the self-hosted provider, not RTMP or SRT; server contract [AlUmmahNow#2692](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2692) (`v2026.12.22`, [APP-GO-LIVE](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/live-broadcast/APP-GO-LIVE.md)). |
| 18.8 | Notifications | Android: the bell and inbox are in [`v2026.12.18.3`](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/releases/tag/v2026.12.18.3) ([AlUmmahNowAndroid#141](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/141)). Apple, in TestFlight since `v0.1.13` and `v0.1.14`: Studio on iPhone, iPad and Mac opens the viewer's notifications bell and inbox from its toolbar, with the web's badge count, seen and read handling, per-row Mark as read / unread and quiet-hours controls ([AlUmmahNowApple#179](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/179), [#199](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/199), [#201](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/201), [#207](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/207); registry `apple-studio-notifications-inbox`). |
| 18.9 | Mobile video editor (EDL from Epic 30) | In Progress — both audits agree: AlUmmahNowAndroid#33, #34, #35 (merged): import, timeline, trim/split/undo and MP4 export/share/upload; AlUmmahNowApple#12 (merged): iOS editor spike; AlUmmahNowAndroid#33; AlUmmahNowAndroid#34; AlUmmahNowAndroid#35 |

Full story text and acceptance criteria are in the source spec. Bilingual (en/ar, RTL) and Epic 1 accessibility are implicit ACs for every UI story.

## Decisions and constraints

- [D3](decisions.md#d3-live-provider): Live provider (decided 2026-11-11: both), see the [D3 page](D3-live-provider.md)
- [D10](decisions.md#d10-transcription-location): Transcription location (decided 2026-11-14: server by default, on-device option in desktop Studio)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- D2/D3 update: [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686) (merged 2026-11-10 as `f4cca7db`)

- Studio MVP, Apple: [AlUmmahNowApple#16](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/16), [AlUmmahNowApple#17](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/17), [AlUmmahNowApple#18](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/18), [AlUmmahNowApple#19](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/19) (TestFlight on a tag), [AlUmmahNowApple#25](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/25) (merged 2026-11-12)
- Studio MVP, Android: [AlUmmahNowAndroid#7](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/7), [AlUmmahNowAndroid#8](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/8), [AlUmmahNowAndroid#9](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/9), [AlUmmahNowAndroid#10](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/10) (GitHub Releases, Play internal when configured) (merged 2026-11-11)
- Core used by both: [AlUmmahNowCore#30](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/30) (`v0.3.0-rc.1`)

GitHub issues and PRs that name this epic (org-wide sweep, 2026-11-10):

| Repo | # | Type | Title | State | Updated |
|---|---|---|---|---|---|
| AlUmmahNow | [#309](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/309) | PR | docs: native apps epics (9–24), embeds/discussions/tiers (25–27), AI moderation (28) — onto main | MERGED | 2026-11-08 |
| AlUmmahNow | [#476](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476) | PR | docs(spec): web Creator Studio | OPEN | 2026-11-09 |
| AlUmmahNowApple | [#10](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/10) | issue | Studio stories after the spikes (Epics 18, 19, 30) | OPEN | 2026-11-08 |

### Since 2026-12-16

- **Upload again** for a failed video: Apple [AlUmmahNowApple#159](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/159).
- First channel, notifications and go live: see 18.6 to 18.8 above.

### Reconciled 2026-11-21

- **E18 / Mobile video editor (EDL from Epic 30) (AUN-352): In Progress** — both audits agree: AlUmmahNowAndroid#33, #34, #35 (merged): import, timeline, trim/split/undo and MP4 export/share/upload; AlUmmahNowApple#12 (merged): iOS editor spike; AlUmmahNowAndroid#33; AlUmmahNowAndroid#34; AlUmmahNowAndroid#35
- **E18 / Go live from phone over RTMP/SRT (D3) (AUN-350): Backlog** — both cross-checks agree: Android feature-live has only ModuleInfo.kt; #1373 is web Studio and supplies no phone RTMP/SRT camera ingest.; feature-live is a module marker on Android and iOS has nothing; the shipped go-live (#1373/#872) is web Studio, not "from phone".
## Open questions

- None recorded in the sources.

## Conflicts between sources

- In EPICS.md, story 18.9 is listed before 18.8.
- Chat 2026-11-09 15:51: the owner asked whether Epic 18 was the web Studio spec. It is Studio **mobile**; the web Creator Studio (PR #476) has no epic number.

## Sources

- [docs/epics.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics.md)
- [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)
- [AlUmmahNowApple/docs/research/live-broadcast.md](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/e1777cba481c31a0967befa9e25ac5672125a092/docs/research/live-broadcast.md)
