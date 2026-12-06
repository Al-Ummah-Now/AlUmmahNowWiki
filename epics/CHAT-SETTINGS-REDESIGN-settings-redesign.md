[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Settings pages redesign (channel-style header, in-place editing)

| | |
|---|---|
| **ID** | `CHAT-SETTINGS-REDESIGN` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-06 |
| **Origin** | Chat only: no repo doc defines this epic |

> [#441](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/441) (channel header, edited in place) and [#444](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/444) (profile and account settings headers) merged on 2026-12-04. The channel settings pages had moved into the web Creator Studio, so [#2282](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2282) moved the channel editor into Studio → Customisation → Profile and removed the unreachable `/settings/channel` pages (see [Web Creator Studio](AUN-CREATOR-STUDIO-web-creator-studio.md#editing-the-channel-profile)). Following owner feedback on 2026-12-05, [#2342](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2342) replaced the separate avatar trash badge and banner Remove button with a single entry point per image: pressing an existing avatar or banner opens a Change / Remove menu (and pressing an empty one opens the file picker directly), keeping the pre-hydration file-picker behaviour, queued uploads and in-app remove confirmation.

## Goal

Owner request 2026-11-08 19:49 UTC: settings pages with a channel-style header and in-place editing.

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Uploads and channel creation are invite-only through admin-assigned creator tiers until subscriptions exist ([O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- Merged: [AlUmmahNow#441](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/441), [AlUmmahNow#444](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/444) (2026-12-04), [AlUmmahNow#2282](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2282) (2026-12-05), [AlUmmahNow#2342](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2342) (2026-12-06, single action menu per editable avatar and banner)

## Open questions

- None recorded in the sources.

## Conflicts between sources

- Recorded as rejected on 2026-11-08 because chat said the web Creator Studio superseded it. The owner merged both PRs on 2026-12-04, so the epic is in progress again; it ships with the next release.

## Sources

- [AlUmmahNow#441](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/441), [AlUmmahNow#444](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/444)
