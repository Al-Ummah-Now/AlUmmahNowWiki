[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Web Creator Studio

| | |
|---|---|
| **ID** | `AUN-CREATOR-STUDIO` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **in progress**: Studio shipped in `v2026.11.11.4`; completing it (Comments, and Posts, Playlists, Customisation and Settings moved into Studio) is open in [AlUmmahNow#1382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1382), held for the owner's screenshots |
| **Last updated** | 2026-11-30 |

> Spec merged ([#476](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476)); the Studio stack #478–#498 merged 2026-11-11 as [#498](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/498). Since then: bulk rename and edit ([#765](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/765), [#809](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/809), [#812](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/812)), creator trash ([#764](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/764)), Studio Live ([#872](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/872)), and the Videos list from cache ([#794](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/794)). In review (WEB-6, 2026-11-14): Studio **Comments** ([#771](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/771)): one inbox for a channel's video and post comments with Inbox, Held and Removed (kept 90 days), search and filters, bulk approve, remove, restore, pin and heart, replies as the channel and per-channel blocks, all by channel role (`comment.moderate`), backend [#1388](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1388); Posts, Playlists, Customisation and Settings moved into Studio with 301s from `/settings/channel/*` ([#772](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/772)) and the scholar Write article / My articles links ([#744](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/744)), [#1382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1382), held for owner screenshots; channel editors and managers without a tier of their own upload under the owner's tier ([#759](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/759), [#1369](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1369)). The native Studio apps are tracked in [Epic 18](E18-studio-mobile.md) and [Epic 19](E19-studio-desktop.md).

## Goal

A dedicated Studio area of the web app for creators.

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Uploads and channel creation are invite-only through admin-assigned creator tiers until subscriptions exist ([O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Editing a video

The editor uses the shared site header and a sticky Save and Back to videos bar in English and Arabic. The bar shows unsaved changes and asks before discarding them. The Videos list is the return destination, and its Upload action remains available there. Add to playlist lives in the Playlists section of the form.

A saved caption title suggestion appears inside the matching language fields when the editor opens. Accept fills the fields for review before Save. Dismiss persists for that video and removes its ready badge from the Videos list. Suggest appears when captions are available and the video has no stored suggestion or dismissal. The workflow applies to placeholder titles. [Editor follow-up](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2168) · [Title suggestions in Studio and Tools](TOOLS-ADMIN-admin-import-tool.md#suggestions-from-transcripts-owner-2026-11-21)

## Replacing suggested titles in bulk

Use **Has title suggestion** to filter the Videos list, then select individual videos or choose **Select all with suggestions**. **Replace titles with suggestions** shows the current and suggested titles by language before confirmation. Rows with a creator-set title require a separate opt-in, and selections with no stored suggestion count as skipped.

The confirmed replacement runs in the jobs queue and shows progress and per-video results. Retry reprocesses technical failures. Replacements clear their ready badges. The operation records the previous title for each replacement, with Undo available until another title edit changes the video. [AlUmmahNow#2172](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2172) · [TA-18](https://linear.app/hamzalabs/issue/AUN-589/ta-18-suggest-on-the-site-studio-and-videos-admin)

## Recover a failed video

In Studio, open **Content → Videos → Failed**. Each processing failure explains what happened in the page’s language. **Process again** queues the same video from its stored original and keeps its metadata. The same action is available in the video editor. **Upload again** is available when the original is missing or the file needs replacement.

**Process all failed again** visits the whole channel, including videos outside the current filters. It queues eligible videos and reports which need another action. Both Studio and admin retries use the same transcode queue and share its active job limit. Once a retry is queued, the video appears under **Processing** with its current job status and leaves the **Failed** count.

Channel owners, admins, and editors can request a retry through their channel upload permission. Studio audits the attempts, with a five-minute cooldown per video and rolling 24-hour limits of three accepted retries per video and 20 per channel. At the limit, Studio tells the creator that staff will review the failure and adds a Retry action to the admin Errors page.

## Status evidence

- Merged: [AlUmmahNow#476](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476) (spec), [AlUmmahNow#498](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/498) (Studio stack)
- Open (WEB-6): [AlUmmahNow#1382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1382), [AlUmmahNow#1388](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1388), [AlUmmahNow#1369](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1369)

- Open for review. [Creator self-service reprocessing (AlUmmahNow#2176)](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2176) · [AUN-32](https://linear.app/hamzalabs/issue/AUN-32/aun-creator-studio-web-creator-studio)

## Open questions

- Spec not merged; scope as in the PR.

## Conflicts between sources

- No epic number. Overlaps native Studio epics 18/19 and Epic 26.10 Studio surfaces.

## Sources

- [CREATOR-STUDIO.md (PR #476)](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476)
- [AlUmmahNow#476](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476), [AlUmmahNow#482](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/482)
