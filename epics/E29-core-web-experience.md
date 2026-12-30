[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Epic 29: Core web experience completion (P0)

| | |
|---|---|
| **ID** | `E29` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md), [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-28 |

> All P0 stories built (Sprint A, merged through #163) and verified on QA 2026-11-08; P1/P2 stories mostly open (#370–#378).

## Goal

Channels, posting, commenting, profiles, reactions, subscriptions, search and browse pages complete on the web, reused by the native apps.

## Scope

- Sprint A (P0): 29.1, 29.2, 29.6, 29.7, 29.8 + 29.9, 29.10
- Sprint B (P1): 29.3, 29.4, 29.5, 29.11, 29.12, 29.13, 29.15, 29.17
- Sprint C (P2): 29.14, 29.16, 29.18
- Core viewing, commenting, subscribing, search and library are free for everyone; creator extras are tiered (Epic 27)
- **Sprint A** (chat-only execution record): the owner said "yes start on e spint a" at 2026-11-07 04:35 UTC; three agents (search/explore, library/notifications, handles/About/comments) merged and were on QA by 06:24 UTC ([AlUmmahNow#170](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/170), [AlUmmahNow#163](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/163)). No message starts Sprints B or C by name. Sources: [AlUmmahNow#168](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/168), [AlUmmahNow#169](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/169), [AlUmmahNow#170](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/170)

## Stories

| Story | What | Status / acceptance notes |
|---|---|---|
| 29.1 | `@handle` URLs, channel About | Done — both cross-checks agree: docs/specs/EPIC-29-PLAN.md:19 marks 29.1 shipped and QA-verified; #276 is separately tracked reserved-handle hardening.; channelHandles.ts on main, Sprint A verified on QA 2026-11-08; #276 (reserved names) was closed on 2026-12-22 by [AlUmmahNow#2688](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2688), in [`v2026.12.22`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.22): handles that look like the platform's name or are only a staff word are reserved, and a super admin can still assign them. |
| 29.2 | Comments completion | Built; signed-out live delivery fixed (#361); #379. |
| 29.3 | Creator comment moderation | P1; owned by Epic 6/28. |
| 29.4 | Community posts completion | Built in AlUmmahNow#1379, held for owner screenshots: a ⋮ menu on every post card (shared MenuButton, #1518 for #1515): Copy link for everyone, Report for signed-in viewers (`post` reports), and Edit/Delete for the post's channel, on cards, the permalink and Studio; Delete has no confirm (undo over confirm): the post goes at once as a 30-day soft delete and an Undo toast brings it back in its place with its comments (`POST /api/community/channels/<id>/posts/<postId>/restore`, `post.manage`; a post an admin removed stays removed, 403 `deleted_by_admin`), post editor at `/settings/channel/<id>/community/<postId>/edit`, a Publish now / Schedule for later picker in the composer (5 minutes to a year ahead; a localized date picker and 15-minute time list in the page's digits, and a time zone shown by its friendly localized name and GMT offset, changeable through a searchable picker, follow-up #1511; `posts.scheduled` entitlement, 402 when a plan says no), Studio Scheduled tab with Publish now and Change time, and a `newPost` notification to subscribers (bell all/highlights, new `posts` category) queued by the processor as a `new_post` fan-out (retry, DLQ, admin Errors). Post detail URL was #1203. |
| 29.5 | Public profile + privacy toggles | Done — both audits agree: AlUmmahNow#1385 (merged): public profile and privacy switches; AlUmmahNow issue #371 (closed); AlUmmahNow#1385; apps/web/src/app/[locale]/u |
| 29.6 | Library hub, Watch later, Liked | Done — both cross-checks agree: AlUmmahNow#168 and apps/web/src/app/[locale]/library ship and QA-verify the library, Watch later and Liked hub.; P0 verified on QA 2026-11-08 per the wiki; apps/web/src/app/[locale]/library on main (#168). |
| 29.7 | Explore page | Done — both cross-checks agree: EPIC-29-PLAN.md:22 marks Explore shipped with no follow-up; explore page and API are present on main.; P0 verified on QA 2026-11-08; apps/web/src/app/[locale]/explore on main (#170). |
| 29.8 | Search v2 (Arabic normalisation) | Done — both cross-checks agree: EPIC-29-PLAN.md:23 verifies Arabic normalization on QA; search UI and multi-type results are present on main.; P0 verified on QA 2026-11-08; apps/web/src/app/[locale]/search on main (#170). |
| 29.9 | Search index (D1 FTS5) | Done — both cross-checks agree: EPIC-29-PLAN.md:24 verifies D1 FTS5 sync and daily reconciliation; 0001_search_index.sql is on main.; migrations/search/0001_search_index.sql (FTS5) on main, released (#170). |
| 29.10 | Notification center | Done — both cross-checks agree: AlUmmahNow#168 and apps/web/src/app/[locale]/notifications ship the inbox, with QA verification recorded in EPIC-29-PLAN.md:25.; apps/web/src/app/[locale]/notifications on main (#168), P0 QA-verified. |
| 29.11 | Home personalisation | Partial (#372). |
| 29.12 | Watch page completion | Owned by Epic 8. |
| 29.13 | Playlists queue, shuffle, visibility | Done — both audits agree: AlUmmahNow#856 (merged): playlist queue API, autoplay and playback pane; AlUmmahNow#858 (merged): embed playlist playback from the queue; AlUmmahNow#1183 (merged): personal and Unlisted playlists; AlUmmahNow issue #373 (closed); AlUmmahNow#373; apps/web/src/hooks/usePlaylistPlayback.ts |
| 29.14 | Lamahat vertical viewer | Not built (#374). |
| 29.15 | Subscriptions UX | Released: [your channels in a row, and All subscriptions](#your-channels-and-all-subscriptions) as cards or a list, on the website and in every viewer app; on Apple devices on TestFlight. |
| 29.16 | Account settings consolidation | Not built (#376). |
| 29.17 | Live watch page `/live/{id}` | Done — both audits agree: AlUmmahNow#872 (merged): /live watch implementation; AlUmmahNow#1387 (merged): live viewer count; AlUmmahNow issue #377 (closed); AlUmmahNow#377; apps/web/src/app/[locale]/live/[id]/page.tsx; AlUmmahNow#1373 |
| 29.18 | Channel extras | Partial (#378). |
| 29.19 | Find a source in community posts | Building. The Studio text and article composer searches Qaf with genre, author, book and Hijri death-year filters. Creators can read context and insert verbatim quotations with a linked print citation. The videos admin super admin sets a write-only key and request limits in Platform settings. Quotations render on the videos site, scholar sites and www. [Videos and API PR](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2113), [scholar sites and www PR](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/163). |

## Your channels and All subscriptions

Owner, 2026-12-28: *"under subscriptions page, no list of channels the user subscribed to ?"* and *"there is also need a page with list and grid view for channels, dont forget the apps"* (AUN-957). The same in every viewer app: the website, iPhone, iPad, Mac, Apple TV, Android phone, tablet and TV, Windows and Linux.

| Where | State on 2026-12-29 |
|---|---|
| Website and API | released in `v2026.12.28.6` ([AlUmmahNow#2886](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2886), [AlUmmahNow#2887](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2887)) |
| Android phone, tablet and TV | released in `v2026.12.28.3` ([AlUmmahNowAndroid#241](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/241)) |
| Windows and Linux | released in `v2026.12.57` ([AlUmmahNowDesktop#319](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/319)) |
| iPhone, iPad, Mac and Apple TV | on TestFlight in `v0.1.37` ([AlUmmahNowApple#308](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/308)) |

**Your channels**, a row above the videos on Subscriptions:

- Every subscribed channel, picture over name: live now first, then those with new videos, then the newest video. The server gives the order; an app never sorts again.
- Live has the Live mark, new has a dot, and a screen reader hears both ("Quran Daily, live now").
- The heading says how many channels there are. The heading and the last item open All subscriptions.
- The row and the videos load, fail and are tried again on their own. "You are not subscribed to any channel yet" shows only when that is true; someone with subscriptions and no videos reads "No videos from your channels yet".
- It follows a subscribe, an unsubscribe or a block at once, and the dot goes when the channel is opened.

**All subscriptions**, the page behind it (`/subscriptions/manage` on the website, once called Manage):

- The same channels as cards (**Grid**, the default) or as rows with the handle and the newest video (**List**). Changing the view reads nothing again and keeps the search, filter, sort and place. The device remembers the choice.
- Search, All / New videos / Live now with their counts, and four sorts, all done by the server, 24 channels at a time.
- The whole card opens the channel. Unsubscribe is a control of its own: it asks first, removes the account's subscription and those of its channels, and offers Undo, which brings back each of them and the bell.
- A channel without subscribers or videos leaves that line out. It never shows a zero.
- On a TV the grid is the default, the remote reaches everything, and going back from a channel returns to its card.

**API**

| Call | For |
|---|---|
| `GET /api/profile/subscriptions/menu?page=&pageSize=` | The row, in the server's order. `total` counts every subscription, also of channels that can't be shown, so read on while `hasMore` is true. Without `page` and `pageSize`: the side menu's 8 channels, as before. |
| `GET /api/profile/subscriptions?sort=&filter=&q=&lang=&page=&pageSize=` | All subscriptions. Always send `sort`: without `sort`, `filter` and `q` the answer has no live, new, date or `counts`. |
| `DELETE /api/channels/{id}/subscriptions?scope=all` | Unsubscribe. `result.unsubscribed` says who was subscribed (`me`, or a channel of the account) and `result.bell` which bell went with it: what Undo sends back. |
| `POST /api/profile/subscriptions/visits` | A channel was opened: its new videos are seen. |

## While a page loads

**Less code per page.** A page, and each Worker, carries only the shared code it uses. [AlUmmahNow#3006](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3006), in [`v2026.12.30.5`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.5). Browser code, compressed:

| Page | Before | After |
|---|---|---|
| Home | 786 KB | 671 KB |
| Video page | 1,159 KB | 1,042 KB |
| Embedded player | 992 KB | 873 KB |
| Videos list in the admin | 933 KB | 802 KB |

A check in CI (`scripts/ci/check-page-size.ts`) has a limit for each page and fails a pull request that goes over it.

**Early presses count.** A button pressed before the page is ready is answered as soon as it is. [AlUmmahNow#3009](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3009), in [`v2026.12.30.5`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.5), on the videos site and in its admin.

- It covers buttons that open or show something: menus, notifications, light and dark, category and language chips, filters, row arrows and the cookie notice.
- Only the last press counts, and only for five seconds.
- A press in the short moment just after a button gets ready is not undone either: a menu stays open, and a tab or filter in the admin changes its list. [AlUmmahNow#3016](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3016), in [`v2026.12.30.6`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.6).
- A button that decides something, such as approve, remove, send or a privacy switch, is never pressed late.
- A search sent that early opens its results. Other forms sent early no longer put their fields in the address.

**Nothing moves.** Late content has its place from the start: the [Ramadan times on Home](E21-islamic-experience.md#212-hijri-date-and-seasons), a channel's [Live tab](E17-live-in-apps.md), and the [featured video](E07-content-discovery.md#discovery-ranking) on Home and Explore. A vertical video's frame has its height from the first paint, on its page and in the video editor. [AlUmmahNow#3015](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3015), in [`v2026.12.30.6`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.6).

## Decisions and constraints

- [D3](decisions.md#d3-live-provider): Live provider (pending), see the [D3 page](D3-live-provider.md)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- PR [AlUmmahNow#163](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/163)
- Bugs: [AlUmmahNow#293](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/293), [AlUmmahNow#297](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/297), [AlUmmahNow#298](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/298), [AlUmmahNow#299](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/299), [AlUmmahNow#301](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/301)
- [AlUmmahNowAuth#183](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/183) (language lost later in the auth flow)

GitHub issues and PRs that name this epic (org-wide sweep, 2026-11-10):

| Repo | # | Type | Title | State | Updated |
|---|---|---|---|---|---|
| AlUmmahNow | [#168](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/168) | PR | feat: Library hub, Watch later, liked videos and notification center (Epic 29.6, 29.10) | MERGED | 2026-11-07 |
| AlUmmahNow | [#169](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/169) | PR | feat: Sprint A search & discovery — D1 search index, Search v2, Explore (Epic 29: 29.7–29.9) | MERGED | 2026-11-07 |
| AlUmmahNow | [#170](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/170) | PR | Sprint A: @handle channels + About, owner edit/delete, comments completion (29.1, 29.2) | MERGED | 2026-11-07 |
| AlUmmahNow | [#338](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/338) | PR | fix(web): sign-in opens the auth pages in the site language (#293) | MERGED | 2026-11-08 |
| AlUmmahNow | [#342](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/342) | PR | fix(web): unknown channel pages keep the API and realtime config (#297) | MERGED | 2026-11-08 |
| AlUmmahNow | [#345](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/345) | PR | fix(web): a CDN outage shows a retryable network error (#298) | MERGED | 2026-11-08 |
| AlUmmahNow | [#358](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/358) | PR | fix(web): singular counts, Arabic confirm and timezones, menu overflow (#299) | MERGED | 2026-11-08 |
| AlUmmahNow | [#361](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/361) | PR | feat(realtime): signed-out viewers get live comments (#301) | MERGED | 2026-11-08 |
| AlUmmahNow | [#370](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/370) | issue | Epic 29.4: community posts: post detail URL, edit/delete UI, scheduled posts, subscriber notifications | OPEN | 2026-11-08 |
| AlUmmahNow | [#371](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/371) | issue | Epic 29.5: public profile page and privacy toggles | OPEN | 2026-11-08 |
| AlUmmahNow | [#372](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/372) | issue | Epic 29.11: home category chips and not-interested feedback | OPEN | 2026-11-08 |
| AlUmmahNow | [#373](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/373) | issue | Epic 29.13: playlist play-all queue, shuffle/loop, visibility enforcement | OPEN | 2026-11-08 |
| AlUmmahNow | [#374](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/374) | issue | Epic 29.14: Lamahat vertical viewer on web | OPEN | 2026-11-08 |
| AlUmmahNow | [#375](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/375) | issue | Epic 29.15: subscriptions sidebar dots, new-since-last-visit, manage sort/filter | OPEN | 2026-11-08 |
| AlUmmahNow | [#376](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/376) | issue | Epic 29.16: account settings consolidation | OPEN | 2026-11-08 |
| AlUmmahNow | [#377](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/377) | issue | Epic 29.17: live watch page /live/{id} | OPEN | 2026-11-08 |
| AlUmmahNow | [#378](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/378) | issue | Epic 29.18: channel trailer, featured channels UI, section enum, transfer | OPEN | 2026-11-08 |
| AlUmmahNow | [#379](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/379) | issue | Realtime: watch page opens 3 sockets; 2 never authenticate | OPEN | 2026-11-08 |
| AlUmmahNow | [#424](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/424) | PR | test(release): Epic 29 core web specs and plan doc | MERGED | 2026-11-08 |

### Reconciled 2026-11-21

- **E29 / Public profile + privacy toggles (AUN-446): Done** — both audits agree: AlUmmahNow#1385 (merged): public profile and privacy switches; AlUmmahNow issue #371 (closed); AlUmmahNow#1385; apps/web/src/app/[locale]/u
- **E29 / Playlists queue, shuffle, visibility (AUN-454): Done** — both audits agree: AlUmmahNow#856 (merged): playlist queue API, autoplay and playback pane; AlUmmahNow#858 (merged): embed playlist playback from the queue; AlUmmahNow#1183 (merged): personal and Unlisted playlists; AlUmmahNow issue #373 (closed); AlUmmahNow#373; apps/web/src/hooks/usePlaylistPlayback.ts
- **E29 / Live watch page /live/{id} (AUN-458): Done** — both audits agree: AlUmmahNow#872 (merged): /live watch implementation; AlUmmahNow#1387 (merged): live viewer count; AlUmmahNow issue #377 (closed); AlUmmahNow#377; apps/web/src/app/[locale]/live/[id]/page.tsx; AlUmmahNow#1373
- **E29 / @handle URLs, channel About (AUN-442): Done** — both cross-checks agree: docs/specs/EPIC-29-PLAN.md:19 marks 29.1 built and QA-verified; #276 is separately tracked reserved-handle hardening.; channelHandles.ts on main, Sprint A verified on QA 2026-11-08; #276 is a lookalike-hardening edge case, not the story.
- **E29 / Library hub, Watch later, Liked (AUN-447): Done** — both cross-checks agree: AlUmmahNow#168 and apps/web/src/app/[locale]/library ship and QA-verify the library, Watch later and Liked hub.; P0 verified on QA 2026-11-08 per the wiki; apps/web/src/app/[locale]/library on main (#168).
- **E29 / Explore page (AUN-448): Done** — both cross-checks agree: EPIC-29-PLAN.md:22 marks Explore built with no follow-up; explore page and API are present on main.; P0 verified on QA 2026-11-08; apps/web/src/app/[locale]/explore on main (#170).
- **E29 / Search v2 (Arabic normalisation) (AUN-449): Done** — both cross-checks agree: EPIC-29-PLAN.md:23 verifies Arabic normalization on QA; search UI and multi-type results are present on main.; P0 verified on QA 2026-11-08; apps/web/src/app/[locale]/search on main (#170).
- **E29 / Search index (D1 FTS5) (AUN-450): Done** — both cross-checks agree: EPIC-29-PLAN.md:24 verifies D1 FTS5 sync and daily reconciliation; 0001_search_index.sql is on main.; migrations/search/0001_search_index.sql (FTS5) on main, released (#170).
- **E29 / Notification center (AUN-451): Done** — both cross-checks agree: AlUmmahNow#168 and apps/web/src/app/[locale]/notifications ship the inbox, with QA verification recorded in EPIC-29-PLAN.md:25.; apps/web/src/app/[locale]/notifications on main (#168), P0 QA-verified.
## Open questions

- None recorded in the sources.

## Conflicts between sources

- CORE-WEB-EXPERIENCE.md says team roles are "native 19.6"; EPICS.md has Teams & roles as 19.8.

## Sources

- [docs/epics.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/epics.md)
- [docs/specs/CORE-WEB-EXPERIENCE.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/CORE-WEB-EXPERIENCE.md)
- [docs/specs/EPIC-29-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-29-PLAN.md)
