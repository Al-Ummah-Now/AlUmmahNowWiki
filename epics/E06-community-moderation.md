[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Epic 6: Community & moderation platform

| | |
|---|---|
| **ID** | `E06` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-28 |

> 26 ACs: 2 done, 3 partial, 3 not done, 18 owned by Epics 17, 21.3, 26, 28 (Epic 21.3 is admin-granted only).

## Goal

Safer, more engaged community: scholar verification, moderation tools, engagement features.

## Scope

- Scholar verification
- Moderation tools (→ Epic 28)
- Community engagement

## Stories

| Story | What | Status / acceptance notes |
|---|---|---|
| 6.1 | Scholar verification | Partial: admin verification endpoint (#367) and verified badge (#382); Epic 21.3 adds a required reason and a scholar/institution kind; there is no application flow (E21-D4). |
| 6.2 | Community moderation tools | Owned by Epic 28. |
| 6.3 | Community engagement | Partial: community guidelines page (#346); live streams & chat → Epic 17; forums/Q&A → 26; reputation, similar users → queue issues. |

## Content reports

Since 2026-11-25 ([AlUmmahNow#1947](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1947), [#1934](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1934)).

- **Who reports.** Signed in: the report buttons (videos, channels, live streams, chat messages, posts, comments) and `/report`. Signed out: `/report`, which the apps open with `type`, `id`, `stream` and `message`. A signed-in person may raise an earlier report to child safety once.
- **Signed-out reports** store nothing about the person. Every well-formed report is answered the same way. They are limited per network and per item.
- **What a moderator can decide** depends on the item. An outcome that would do nothing is not offered and says why; a report never closes as acted on when nothing happened. Banning over an item that is gone needs its reports to name one person whose account is not erased.
- **Child safety** comes first in the queue, raises an Errors page item, and keeps the item's records. A super admin opens a case from the report. Details: AlUmmahNow `docs/specs/CSAM-RESPONSE.md` §7a.
- **Decided (2026-11-25).** Guest reports are deleted a year after their decision. Kept child safety records stay at least a year and while a case is open, and are exempt from account erasure ([Data lifecycle](../guides/data-lifecycle.md)). Media is not copied before a case opens. Items under a takedown are shown to super admins only, also after the case closes; a channel (a case about one of its images) only while the case is open. Reports are answered within 24-48 hours, as the dialog says. The bot check is used when it is configured and never required of signed-in people. Guests leave no contact details. Alerts go to the Errors page, where only super admins see them, and by email to each super admin in their language, never to a shared address.
- **Reporters** find the outcome of their own reports, and its date, in their data export ([RPT-2](decisions.md#rpt-2-the-data-export-has-the-outcome-of-ones-own-reports)). A report with no recorded owner says nothing about whom to ban once its item is gone ([RPT-1](decisions.md#rpt-1-a-ban-over-an-item-that-is-gone)).

## All comments need channel approval

Since 2026-12-28 ([AlUmmahNow#2866](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2866)).

**State on 2026-12-29: released everywhere, on Apple devices on TestFlight. The switch is off until an admin turns it on.**

| Where | State |
|---|---|
| Website, videos admin and API: the switch | released in `v2026.12.28.2` ([AlUmmahNow#2866](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2866)) |
| Website, videos admin and API: changed comments, and decisions on the text that was read | released in `v2026.12.28.4` ([AlUmmahNow#2873](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2873), [AlUmmahNow#2877](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2877)) |
| Website and API: polls and quizzes as typed, and restoring a post comment | released in `v2026.12.28.9` ([AlUmmahNow#2881](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2881), [AlUmmahNow#2882](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2882)) |
| Android | released in `v2026.12.28.3` ([AlUmmahNowAndroid#240](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/240)); reading a waiting comment to its end in `v2026.12.28.4` ([AlUmmahNowAndroid#243](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/243)) |
| Studio on Windows and Linux | released in `v2026.12.54` ([AlUmmahNowDesktop#318](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/318)) |
| iPhone, iPad and Mac | on TestFlight in `v0.1.37` ([AlUmmahNowApple#307](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/307)) |

An app older than these versions still decides on the text of that moment. That includes the iPhone, iPad and Mac apps from before `v0.1.37`.

- **One switch**, off by default: videos admin → Comments → Settings. While it is on, every new comment and reply, on videos and community posts, on every channel, waits until that channel approves it. Changing it needs the settings permission and is in the audit log.
- **Nothing is overwritten.** The switch is applied when a comment is posted. The strictest setting wins: off stays off (made for kids too), held stays held, on becomes held. Turning it off brings every channel's own settings back at once.
- **Approval** is where it always was: Studio → Comments → Held for review, one by one or in bulk. The channel owner's own comments do not wait, as on a video set to held.
- **While a comment waits**, only its writer sees it, marked "Held for review". It is not counted or broadcast; the first approval does that once. The channel's owner is notified that it waits, on videos and on posts. Community posts gained this state with the switch.
- **A changed comment** waits too, where approval applies (the switch, or a video set to held) and for the same people. The approved text stays public, with its likes and replies, until the channel approves the new one; the writer sees the new text marked "Edit held for review". Held for review shows both texts: approve the new one, or keep the current one. A comment that was never public simply takes the new text and keeps waiting.
- **Approving is for the text that was read** ([AlUmmahNow#2877](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2877)). If the writer changes a waiting text before the channel's decision arrives, nothing is published: the row shows the new text with a note, and the channel decides again. In bulk only the changed rows stay. The API takes this as an optional `textVersion` (from the Held list) on Approve and on Keep current text; an app that does not send it acts on the text of that moment.
- **In the apps** ([AlUmmahNowApple#307](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/307), [AlUmmahNowAndroid#240](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/240), [AlUmmahNowDesktop#318](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/318)). Studio on every device, and the owner's Approve in the iPhone, iPad, Mac and Android viewers, send `textVersion` with each decision. On a changed text nothing is approved: the new text is shown and the creator decides again. Studio can keep the current text of a changed comment. The desktop viewer and the TV apps show no comments to approve.
- **Notifications**: "Comment waiting for approval" for a new one, on videos and posts, and "Changed comment waiting for approval" for an edit, once until the channel decides. Both open Held for review.
- **The writer's open page** follows the decision without a reload, on the website and in the phone, tablet and Mac viewers. The apps listen only while one of the person's own comments on screen waits.
- **Post comments show what was typed**, `&`, `<`, `>` and quotes included. They are stored escaped and are plain text everywhere; earlier ones are converted when read. Poll and quiz questions, options and explanations work the same way ([AlUmmahNow#2881](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2881)).
- **Hidden by site moderation while it waited**: when it is restored it waits for the channel again.
- **A post comment hidden after a report can be restored** ([AlUmmahNow#2882](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2882)), where video comments are: from its report, from AI moderation or on appeal, with the same permission and audit record.
- **The count** on the watch page is the public one, also for the writer of a waiting comment.
- **Already public** comments stay public. Comments that wait stay waiting after the switch goes off.
- **If the switch cannot be read**, the comment is held and the failure is logged. A change reaches every server within 30 seconds.
- **Live chat** is not included.

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- [docs/epics/STATUS-5-8.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics/STATUS-5-8.md)
- PRs [AlUmmahNow#346](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/346), [AlUmmahNow#367](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/367), [AlUmmahNow#382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/382)
- Follow-up [AlUmmahNow#380](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/380)

GitHub issues and PRs that name this epic (org-wide sweep, 2026-11-10):

| Repo | # | Type | Title | State | Updated |
|---|---|---|---|---|---|
| AlUmmahNow | [#332](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/332) | PR | docs(epics): Epics 5–8 status audit (STATUS-5-8.md) | MERGED | 2026-11-08 |
| AlUmmahNow | [#346](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/346) | PR | feat(web): community guidelines page, en/ar (Epic 6.3) | MERGED | 2026-11-08 |
| AlUmmahNow | [#356](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/356) | issue | Community reputation and recognition of positive contributions — Epic 6.3 | OPEN | 2026-11-08 |
| AlUmmahNow | [#357](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/357) | issue | Discover users and creators with similar interests — Epic 6.3 | OPEN | 2026-11-08 |
| AlUmmahNow | [#367](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/367) | PR | feat(admin-api): channel verification endpoint with audit log (Epic 6.1) | MERGED | 2026-11-08 |
| AlUmmahNow | [#382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/382) | PR | feat: verified badge on the watch page; localized VerifiedBadge component (Epic 6.1) | MERGED | 2026-11-08 |
| AlUmmahNow | [#385](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/385) | PR | feat(entitlements): plans schema, Free seed, catalogue and resolver (Epic 27, 1/6) | MERGED | 2026-11-08 |
| AlUmmahNow | [#389](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/389) | PR | test(release): Epics 5–8 release regressions (shorts, history channel, related, chapters, guidelines) | MERGED | 2026-11-08 |
| AlUmmahNow | [#390](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/390) | PR | feat(api-videos): resolve entitlements and add GET /api/entitlements (Epic 27, 2/6) | OPEN | 2026-11-09 |
| AlUmmahNow | [#391](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/391) | PR | feat(api-videos): enforce Free plan limits with grandfathering (Epic 27, 3/6) | OPEN | 2026-11-08 |

## Open questions

- Admin-web UI for verification not built (endpoint usable from admin-api).

## Conflicts between sources

- In the archive, Epic 6's stories sit under a duplicate **"Epic 7"** heading; STATUS-5-8 maps them by story number.
- EPIC-29-PLAN says 29.3 (creator comment moderation) is owned by "Epic 5–8 (Epic 6)", while STATUS-5-8 says 6.2 moderation is owned by Epic 28. Neither doc claims creator-side comment moderation as done.

## Sources

- [docs/epics.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics.md)
- [docs/archive/epics-original.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/archive/epics-original.md)
- [docs/epics/STATUS-5-8.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics/STATUS-5-8.md)
