[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Live streaming plan, Phases 1–3 (`[Phase 2] Task 2.N` issues)

| | |
|---|---|
| **ID** | `LIVE-PHASES` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-11-14 |

> **Superseded by D3's live layer for Phase 2.** Studio Live / Go live / the watch page replace the go-live wizard (#126–#140). Phase 1 browse exists.
> - **Working on QA end to end with real video** ([#1372](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1372)).
> - **Creator-tier limits** ([#1373](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1373)).
> - **Real-time viewer count**, task 2.11 / #136, AlUmmahNow#30 ([#1387](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1387)).
>
> The live host is attached in production since `v2026.11.14.6` ([#1367](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1367)); whether a creator's stream has played there is **Unverified**. See [D3](D3-live-provider.md#production-status-checked-2026-12-23).

## Goal

39-task plan (Nov 2025): browse live streams, go-live creator tools, real-time features.

## Scope

- Phase 1 Browse experience (12 tasks)
- Phase 2 Go-live creator tools (15 tasks, Bunny Stream assumed)
- Phase 3 Real-time features (12 tasks)

## Decisions and constraints

- [D2](decisions.md#d2-video-delivery): Video delivery (decided), see the [D2 page](D2-video-delivery.md)
- [D3](decisions.md#d3-live-provider): Live provider (pending), see the [D3 page](D3-live-provider.md)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- Issues #126–#140 (`[Phase 2] Task 2.N`, label `live-streaming`), all open
- Update on D3: [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686) (merged 2026-11-10 as `f4cca7db`)

GitHub issues and PRs that name this epic (org-wide sweep, 2026-11-10):

| Repo | # | Type | Title | State | Updated |
|---|---|---|---|---|---|
| AlUmmahNow | [#126](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/126) | issue | [Phase 2] Task 2.1: GoLiveForm Wizard Structure (4 Steps) | OPEN | 2026-01-21 |
| AlUmmahNow | [#127](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/127) | issue | [Phase 2] Task 2.2: Stream Details Form with Zod Validation | OPEN | 2026-01-21 |
| AlUmmahNow | [#128](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/128) | issue | [Phase 2] Task 2.3: Thumbnail Upload to Bunny.net | OPEN | 2026-01-21 |
| AlUmmahNow | [#129](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/129) | issue | [Phase 2] Task 2.4: RTMP Server/Key Setup Display | OPEN | 2026-01-21 |
| AlUmmahNow | [#130](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/130) | issue | [Phase 2] Task 2.5: Review & Confirm Step with Preview | OPEN | 2026-01-21 |
| AlUmmahNow | [#131](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/131) | issue | [Phase 2] Task 2.6: StreamSetup Component (Wizard Controller) | OPEN | 2026-01-21 |
| AlUmmahNow | [#132](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/132) | issue | [Phase 2] Task 2.7: StreamControls Component (Start/Stop/Pause) | OPEN | 2026-01-21 |
| AlUmmahNow | [#133](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/133) | issue | [Phase 2] Task 2.8: /en/go-live Page (English) | OPEN | 2026-01-21 |
| AlUmmahNow | [#134](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/134) | issue | [Phase 2] Task 2.9: /ar/go-live Page (Arabic RTL) | OPEN | 2026-01-21 |
| AlUmmahNow | [#135](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/135) | issue | [Phase 2] Task 2.10: Stream Dashboard (Live Status & Analytics) | OPEN | 2026-01-21 |
| AlUmmahNow | [#136](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/136) | issue | [Phase 2] Task 2.11: Real-time Viewer Count (WebSocket) | OPEN | 2026-01-21 |
| AlUmmahNow | [#137](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/137) | issue | [Phase 2] Task 2.12: Real-time Stream Status Updates (WebSocket) | OPEN | 2026-01-21 |
| AlUmmahNow | [#138](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/138) | issue | [Phase 2] Task 2.13: Error Handling (Network, Validation, RTMP) | OPEN | 2026-01-21 |
| AlUmmahNow | [#139](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/139) | issue | [Phase 2] Task 2.14: Success States & Notifications | OPEN | 2026-01-21 |
| AlUmmahNow | [#140](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/140) | issue | [Phase 2] Task 2.15: Testing & Validation (E2E + Integration) | OPEN | 2026-01-21 |

## Open questions

- Phase 2 assumes Bunny Stream Live; D3's recommendation is self-hosted RTMP/SRT → HLS in R2. The plan needs rewriting once the owner decides D3.

## Conflicts between sources

- `Task 2.N` ids look like Epic 2 stories but are not.
- Overlaps native Epic 17 and Epic 29.17; neither doc references the other.
- Chat: D3 was "Bunny Stream Live, best fit" on 2026-11-07 02:04 UTC, before D2; after D2 the recommendation is self-hosted RTMP → R2.

## Sources

- [docs/live-streaming/phases-overview.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/live-streaming/phases-overview.md)
- [docs/live-streaming/FINAL_STATUS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/live-streaming/FINAL_STATUS.md)
