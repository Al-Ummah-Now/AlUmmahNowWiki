[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Channel sections (Home tab)

| | |
|---|---|
| **ID** | `AUN-CHANNEL-SECTIONS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **shipped** |
| **Last updated** | 2026-11-10 |

> Spec #602, build #631, E2E #640, fixes #659, all merged 2026-11-10.

## Goal

Channel Home tab as an owner-curated stack of up to 12 sections, with privacy opt-in for Subscriptions/Liked.

## Channels tab count

The public tabs endpoint counts distinct featured channels and a subscription section with owner consent. It reuses this count in the data centre for up to five minutes. Every read lists the channel’s current R2 section keys and ETags. Adding, editing or removing a section makes the old count ineligible immediately, including a withdrawal of subscription consent. Each API origin and channel has its own entry. The channel visibility check, tab configuration and indexed video, post and playlist counts run on every request.

## Live streams

The Live section and the Live tab follow one rule, described in [E17 §5.1](E17-live-in-apps.md#51-streams). While the channel is live, the page shows a live-now card above the sections, whether or not the owner added a Live section, and the section leaves that stream out.

## Scope

- Fix the 7 existing types; add Spotlight, Shorts, Live, Created playlists, Featured channels, Community posts
- Server-side population (`GET /sections/populated`)

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- PRs [AlUmmahNow#602](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/602), [AlUmmahNow#631](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/631), [AlUmmahNow#640](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/640), [AlUmmahNow#659](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/659)

## Open questions

- None recorded in the sources.

## Conflicts between sources

- No epic number; covers part of Epic 29.18 (channel extras) and the featured-channels gap in CORE-WEB-EXPERIENCE.

## Sources

- [docs/specs/CHANNEL-SECTIONS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/CHANNEL-SECTIONS.md)
- [AlUmmahNow#602](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/602), [AlUmmahNow#631](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/631)
