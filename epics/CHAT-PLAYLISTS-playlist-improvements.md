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

## Order rules (2026-12-16)

Owner reports from a playlist of «شرح كتاب زاد المستقنع المجلس الأول» … «المجلس العاشر» ([AlUmmahNow#2587](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2587)):

- **Titles sort by the value of their numbers, written as digits or as words.**
  - What is read as a number:
    - Arabic ordinals and cardinals, masculine and feminine (الأول/الأولى … العاشر/العاشرة), with or without «ال». Alef and hamza variants and diacritics are ignored.
    - Compounds: الحادي عشر, الحادي والعشرون, المائة, الحادي عشر بعد المائة (up to 199).
    - English ordinals and cardinals ("Part Two", "twenty-first").
    - Arabic-Indic digits.
  - The words around the number compare as usual.
  - Arabic titles come before Latin ones in one list.
  - One helper does this: `naturalTitleKey()` in `packages/shared-types/src/natural-title.ts`. Both the server's playlist order (`sortPlaylistVideoIds`) and the bulk rename / upload order (`naturalCompare`) use it. Clients show the server's order and never sort titles themselves.
- **Stored automatic orders carry the rules' version** (`orderVersion`, internal). When an order was made with older rules, the next read sorts it again and stores the result.
- **Automatic → manual keeps the order shown.** The manual order starts from the stored automatic order. It is sorted again only when a read would also have sorted it again. Manual → automatic → manual keeps the latest automatic order.
- **Studio editor:**
  - Titles are shown whole, never clamped.
  - On phones the move and remove controls are 44 px targets on their own line.
  - A reorder, a sort change or an add changes the list in a single update:
    - the status line keeps its space;
    - background reloads don't dim the list;
    - a reload that is still in flight never brings the old order back.
  - Focus stays on the moved row, or goes back to Add videos.
  - Rows slide into place, except with reduced motion.

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Playlist lists read the ownership index (2026-12-09)

[AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431), merged 2026-12-09 (not yet released; fixes #1441).

- **Channel title search** (`GET /api/playlists?channelId=…&q=…`) reads `content_ownership.search_text`, which holds every playlist name (title, name, translations); each result is still checked on load. It used to scan up to 2,000 bucket objects per request.
- **My playlists** (`GET /api/playlists?mine=true`) and the public profile's playlists (`/api/users/:handle/playlists`) read a partial index, `idx_content_ownership_owner_updated` (owner, no channel, newest change first).
- If D1 fails, these answer 503 and never scan. With no `SEARCH_DB` bound (a local run), they fall back to the bounded scan the other playlist lists use.
- **Older rows.** Playlists indexed before this change have `search_text` NULL. They stay candidates and are checked on load, so a match is never missed, but a search can return empty pages with a cursor (Studio's "Add to playlist" follows up to 5 pages). The **playlist ownership rebuild** (`search.rebuild-ownership`, kind `playlist`) rewrites every row with its `search_text`. Run it once after the deploy from Errors › Needs action › **Index rebuilds** › **Playlists** › **Rebuild** (super admins). The button is there whether or not playlists are flagged, and the row shows the run's live progress, then its result ([AlUmmahNow#2458](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2458)). When playlists are flagged, **Index out of sync** › **Rebuild** queues the same job. The weekly index maintenance (Sundays, UTC) also runs it. See [CHAT-ERRORS](CHAT-ERRORS-error-reporting.md#index-rebuilds-from-the-errors-page-2026-12-09). QA ran it on 2026-12-09.

## The video picker's search (2026-12-31)

[AlUmmahNow#3074](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3074), in review. Owner report: the search box said nothing matched while the list under it showed videos, and nothing showed that a search was running.

- **Channel video title search** (`GET /api/videos?channelId=…&q=…`) reads `content_ownership.search_text`, which now holds every title of a video (title and translations) in the search's normal form: Arabic marks, hamzas and case folded, signs as spaces. Any part of a title matches. Each result is still checked on load, and private, draft and processing videos are found by the same people as before. It used to load up to 120 videos per request and compare afterwards.
- **One search.** The box and the list wait for the same request. A new search ends the one before it.
- **What both say:** searching (from the first letter), no matches (only after the whole search), failed with Try again, or "Nothing found so far, but there may be more" when it stops after 8 requests. Next page then goes on.
- **Older rows.** Videos indexed before this change have `search_text` NULL. They stay candidates, so nothing is missed, but a search reads page after page until they are filled: by the weekly ownership pass, or at once with Errors › Needs action › **Index rebuilds** › **Videos** › **Rebuild**.
- The shared `Autocomplete` shows a running lookup with `showLoading` (opt-in). The premiere video picker uses it too, and no longer stops at a page with nothing to premiere.

## Status evidence

- 2026-12-09: [AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431), [AlUmmahNow#2458](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2458) (Rebuild for the playlist index from Errors › Index rebuilds, in review)
- PRs [AlUmmahNow#668](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/668), [AlUmmahNow#677](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/677), [AlUmmahNow#2587](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2587) (order rules, editor)

## Open questions

- None recorded in the sources.

## Sources

- [AlUmmahNow#668](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/668), [AlUmmahNow#677](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/677)
