[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Block channels and people for yourself

| | |
|---|---|
| **ID** | `AUN-VIEWER-BLOCKS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (api-videos, videos web). Native apps sync to the same endpoints in follow-up work |
| **Status** | **rolling out**: web and API merged in [AlUmmahNow#2565](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2565) (on QA, not yet in a production release); native apps later |
| **Last updated** | 2026-12-15 |

A viewer can block a channel, or a person who has no channel, **for themselves**. This is not moderation: nothing changes for anyone else, and the blocked channel is not told. A channel's own Studio blocks (who may comment on that channel, [AUN-CREATOR-STUDIO](AUN-CREATOR-STUDIO-web-creator-studio.md)) and a live stream's moderator `block_author` are separate features.

## What the viewer gets

- **Where to block:**
  - next to Report in the watch page ⋯ menu (signed out too), the video card menu, the channel header, the community post menu and the comment menus;
  - in live chat, as "Hide messages from this person" for viewers who don't moderate the stream. The stream's own team is never offered.
- **Confirm and undo:** a confirm dialog before each block, then a toast with Undo.
- **What is hidden:**
  - videos, Shorts, posts, comments and replies, and chat messages (pinned and replay included);
  - on home rails and the featured hero, feeds, Explore, Live, search, channel tiles, related videos and up next, and Shorts next/previous.
- **Channel page:** shows "You blocked this channel" with Unblock instead of its tabs, and no Subscribe button or bell (the watch page hides Subscribe too). A post permalink of a blocked channel shows the same.
- **Subscriptions (decision, 2026-12-15):** blocking a channel unsubscribes every identity of the viewer from it (themselves and the channels they run). The signed-in confirm dialog says so, the toast reads "Channel blocked and unsubscribed" when it did, and Undo subscribes those identities again.
- **Never painted:** a blocked item is never in the page, not even before hydration: not in the server HTML, not in the data embedded in it, not in the first client render.
- **Settings → Blocked channels:** lists channels and people with Unblock.
- **Limit:** 500 blocks per account; 50 on a device while signed out ("Sign in to block more").

## Where blocks are kept

| Viewer | Storage |
|---|---|
| Signed in | On the account: search D1 `viewer_blocks` (migration 0165), so blocks follow the account across devices. The web's root layout reads the list on the server for every page and hands it to the client, and keeps a per-account cache in localStorage for names |
| Signed out | The device: web localStorage `aun:viewer-blocks:v1` (with names), mirrored in the `aun_vb` cookie (ids only, at most 50) that the server renders from. A head script reloads the page once, hidden, before anything paints, only when the device has blocks and the cookie is missing or stale (it differs from the value the site last wrote, kept in localStorage `aun:viewer-blocks:cookie`). A visitor with no blocks never reloads; the script records what it wrote first, so it cannot loop, and stops when cookies are blocked. Each entry keeps its name in English and Arabic, and the signed-out Settings list reads current names (localized) and avatars from `POST /api/blocked-channels/details`, so it reads in the page's language; a letter avatar takes the first letter of the name shown. At sign-in the list is merged into the account and cleared from the device |

`viewer_blocks(user_id, kind 'channel'|'user', target_id, created_at)`, primary key `(user_id, kind, target_id)`, indexed by `(user_id, created_at)` and `(kind, target_id)`.

## API (api-videos, signed in)

| Call | Does |
|---|---|
| `GET /api/blocked-channels[?details=true]` | The list, newest first; `details=true` adds names (localized) and avatars |
| `POST /api/blocked-channels {kind?, id}` | Adds one block (`kind` defaults to `channel`). 400 `own_channel` for a channel the viewer owns or helps run, 400 `self`, 404 `not_found`, 409 `limit_reached` |
| `POST /api/blocked-channels/merge {items}` | Adds a device's list (sign-in); skips invalid, refused and over-limit entries; answers the list with `added` and `skipped` |
| `DELETE /api/blocked-channels/:kind/:id` | Removes one block |
| `POST /api/blocked-channels/details {items}` | No sign-in: names (localized) and avatars of up to 100 channels and people, for a signed-out device's Settings list. Only what channel pages and public profiles already show |

Answers are `private, no-store`. `POST` answers `unsubscribed` (the identities it unsubscribed); `DELETE …?resubscribe=me,<channelId>` subscribes them again (Undo), only for the viewer and channels they have a role on. Merge unsubscribes too. Public Shorts/play items carry `channelId`, so players can skip blocked channels.

## Applied by the API

api-videos applies blocks itself (`lib/viewer-block-filter.ts`): the public lists a viewer reads leave out what blocked channels published and what blocked people wrote, before the answer leaves the API. That covers home and featured, recommendations, related and up next, Shorts, trending, Explore, search and suggestions, `/api/videos`, sections, video comments and replies, community posts and their comments, live streams and chat, the subscriptions feed, and a channel's videos and Shorts.

- Signed in: from the token.
- Signed out: from `X-Viewer-Blocks`, the device's list the web's server sends from the `aun_vb` cookie (codec: shared-types `viewer-blocks-codec.ts`).
- A filtered answer is `private, no-store`; every answer varies on `Authorization, X-Viewer-Blocks`. If the list can't be read, the answer is served unfiltered and the error is logged.

Every client gets the same filtering, native apps included, once they send the token.

## Privacy

- The data export includes `viewerBlocks`.
- Account erase deletes the account's own blocks and other viewers' person-blocks naming the account.

## Native apps

Android already blocks on the device (`ViewerBlockStore`). To sync:

- Map `CHANNEL` entries to `kind: "channel"` and `CHAT_USER` entries to `kind: "user"`.
- Merge at sign-in, `GET` on start, `POST` / `DELETE` on each change. Keep the local store as the optimistic copy and the offline fallback.
- Name-only entries cannot sync and stay local.

Apple and Desktop follow the same calls.
