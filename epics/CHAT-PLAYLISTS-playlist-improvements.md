[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Playlists: add during upload, bulk add, ordering

| | |
|---|---|
| **ID** | `CHAT-PLAYLISTS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **shipped** |
| **Last updated** | 2026-12-09 |
| **Origin** | Chat only: no repo doc defines this epic |

> Merged 2026-11-10 (#668, #677).

## Goal

Pick or create playlists in single and batch upload; add many videos at once; sort by field or manually, ascending or descending.

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Uploads and channel creation are invite-only through admin-assigned creator tiers until subscriptions exist ([O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Playlist lists read the ownership index (2026-12-09)

[AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431), merged 2026-12-09 (not yet released; fixes #1441).

- **Channel title search** (`GET /api/playlists?channelId=…&q=…`) reads `content_ownership.search_text`, which holds every playlist name (title, name, translations); each result is still checked on load. It used to scan up to 2,000 bucket objects per request.
- **My playlists** (`GET /api/playlists?mine=true`) and the public profile's playlists (`/api/users/:handle/playlists`) read a partial index, `idx_content_ownership_owner_updated` (owner, no channel, newest change first).
- If D1 fails, these answer 503 and never scan. With no `SEARCH_DB` bound (a local run), they fall back to the bounded scan the other playlist lists use.
- **Older rows.** Playlists indexed before this change have `search_text` NULL. They stay candidates and are checked on load, so a match is never missed, but a search can return empty pages with a cursor (Studio's "Add to playlist" follows up to 5 pages). The **playlist ownership rebuild** (`search.rebuild-ownership`, kind `playlist`) rewrites every row with its `search_text`. Run it once after the deploy from Errors › Needs action › **Index rebuilds** › **Playlists** › **Rebuild** (super admins). The button is there whether or not playlists are flagged, and the row shows the run's live progress, then its result ([AlUmmahNow#2458](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2458)). When playlists are flagged, **Index out of sync** › **Rebuild** queues the same job. The weekly index maintenance (Sundays, UTC) also runs it. See [CHAT-ERRORS](CHAT-ERRORS-error-reporting.md#index-rebuilds-from-the-errors-page-2026-12-09). QA ran it on 2026-12-09.

## Status evidence

- 2026-12-09: [AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431), [AlUmmahNow#2458](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2458) (Rebuild for the playlist index from Errors › Index rebuilds, in review)
- PRs [AlUmmahNow#668](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/668), [AlUmmahNow#677](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/677)

## Open questions

- None recorded in the sources.

## Sources

- [AlUmmahNow#668](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/668), [AlUmmahNow#677](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/677)
