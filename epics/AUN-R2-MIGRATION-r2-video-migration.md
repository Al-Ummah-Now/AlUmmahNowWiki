[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Move video delivery to R2 + Cloudflare CDN

| | |
|---|---|
| **ID** | `AUN-R2-MIGRATION` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md), [AlUmmahNowTools](../repos/AlUmmahNowTools.md) |
| **Status** | **in progress**: Bunny and R2 run side by side behind the admin switch (v2026.11.12); providers v2 with per-video pins and player fallback shipped in v2026.11.14.3 (AlUmmahNow #1331, #1335, #1340, #1341, #1342). Production still plays Bunny first. The admin R2 backfill (estimate, queued copy → transcode → verify, R2-first flips, Bunny library retirement) is merged and waits for a release tag (AlUmmahNow #1395); its admin page is held for owner screenshots (#1399) |
| **Last updated** | 2026-11-14 |

> Filed as AlUmmahNow#687 ("a new epic", no number) right after D2 was decided, 2026-11-10. Side-by-side delivery live in every environment since 2026-11-12; viewers move only when an admin changes the delivery switch. How it works: [Video delivery](../guides/video-delivery.md).

## Goal

Infrastructure, transcoding into R2 and migration off Bunny, including the legacy library.

## Scope

- Cache-everything rule, Smart Tiered Cache, custom media hostname (see [D2](D2-video-delivery.md)): **done**, applied as code by releases
- Transcoder on Cloudflare Containers (`apps/media`): **done** ([#893](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/893))
- Dual write beside Bunny, playback switch with fallback to Bunny, QoE per source, daily cost inputs, Delivery comparison page: **done** ([#894](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/894), [#895](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/895), [#896](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/896), [#897](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/897))
- One file per rendition at any length: files above 1 GiB go to R2 as multipart uploads (512 MiB parts, aborted on failure, no orphan parts), so long videos no longer fall back to one object per 6 s segment: **in review** ([#2554](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2554))
- Keep our own originals; transcodes start at upload: **done** ([#972](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/972))
- API picks the source and returns one URL: **done** ([#1013](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1013))
- Release gate for R2 delivery: **done** ([#1016](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1016))
- Backfill of existing videos into R2, run by an admin from the videos admin **R2 backfill** page (owner 2026-11-14: "build backfill infra, admin does it, dont do scripts"): engine **merged**, waits for a release ([#1395](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1395)); page **in review** ([#1399](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1399)). Scope (all, channel, dates, video list, only missing), a cost estimate from real sizes, then Start; queued, resumable copy → transcode → verify per video with throttle, pause/resume/cancel, Retry, DLQ, Errors page and a budget cap. Videos under a hold are never copied or deleted
- Moving viewers off Bunny and retiring the legacy library: **in review** on the same page: Play R2 first per verified video, per channel or everywhere, through the provider settings; retiring a Bunny library deletes only verified videos after a grace period, with a typed confirmation and step-up, and never changes the library's "Block Direct Url File Access"

## Decisions and constraints

- [D2](decisions.md#d2-video-delivery): Video delivery (decided), see the [D2 page](D2-video-delivery.md)
- [D3](decisions.md#d3-live-provider): Live provider (decided 2026-11-11: both, round-robin), see the [D3 page](D3-live-provider.md)
- [D11](decisions.md#d11-who-encodes-renditions): Who encodes renditions (decided 2026-11-14: server by default, optional desktop pre-encode verified server-side)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Uploads and channel creation are invite-only through admin-assigned creator tiers until subscriptions exist ([O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- Issue [AlUmmahNow#687](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/687)
- Decision PR [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686) (merged 2026-11-10 as `f4cca7db`)
- Live in stage and production with release `v2026.11.12.3` ([#948](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/948))
- [R2 backfill design](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/BACKFILL.md) ([#1395](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1395))
- [Media delivery runbook](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/RUNBOOK.md), [R2 delivery plan](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/media-delivery/R2-DELIVERY-PLAN.md)

## Open questions

- None recorded in the sources.

## Conflicts between sources

- No epic number assigned.

## Sources

- [AlUmmahNow#687](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/687)
- [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686), [AlUmmahNow#892](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/892)
