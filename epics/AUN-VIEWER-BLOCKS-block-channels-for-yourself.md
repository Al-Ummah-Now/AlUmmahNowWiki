[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Block channels and people for yourself

| | |
|---|---|
| **ID** | `AUN-VIEWER-BLOCKS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (api-videos, videos web). Native apps sync to the same endpoints in follow-up work |
| **Status** | **in progress**: web and API in [AlUmmahNow#2565](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2565) |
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
- **Channel page:** shows "You blocked this channel" with Unblock instead of its tabs. A post permalink of a blocked channel shows the same.
- **Settings → Blocked channels:** lists channels and people with Unblock.
- **Limit:** 500 blocks per account.

## Where blocks are kept

| Viewer | Storage |
|---|---|
| Signed in | On the account: search D1 `viewer_blocks` (migration 0164), so blocks follow the account across devices. The web keeps a per-account cache in localStorage so pages hide content on first paint |
| Signed out | The device (web localStorage `aun:viewer-blocks:v1`). At sign-in the list is merged into the account and cleared from the device |

`viewer_blocks(user_id, kind 'channel'|'user', target_id, created_at)`, primary key `(user_id, kind, target_id)`, indexed by `(user_id, created_at)` and `(kind, target_id)`.

## API (api-videos, signed in)

| Call | Does |
|---|---|
| `GET /api/blocked-channels[?details=true]` | The list, newest first; `details=true` adds names (localized) and avatars |
| `POST /api/blocked-channels {kind?, id}` | Adds one block (`kind` defaults to `channel`). 400 `own_channel` for a channel the viewer owns or helps run, 400 `self`, 404 `not_found`, 409 `limit_reached` |
| `POST /api/blocked-channels/merge {items}` | Adds a device's list (sign-in); skips invalid, refused and over-limit entries; answers the list with `added` and `skipped` |
| `DELETE /api/blocked-channels/:kind/:id` | Removes one block |

Answers are `private, no-store`. Public Shorts/play items carry `channelId`, so players can skip blocked channels.

## Privacy

- The data export includes `viewerBlocks`.
- Account erase deletes the account's own blocks and other viewers' person-blocks naming the account.

## Native apps

Android already blocks on the device (`ViewerBlockStore`). To sync:

- Map `CHANNEL` entries to `kind: "channel"` and `CHAT_USER` entries to `kind: "user"`.
- Merge at sign-in, `GET` on start, `POST` / `DELETE` on each change. Keep the local store as the optimistic copy and the offline fallback.
- Name-only entries cannot sync and stay local.

Apple and Desktop follow the same calls.

## Known limitation

The web filters in the browser. A signed-out viewer, or a signed-in viewer on their first load before the cache exists, can see blocked items for a moment in the server-rendered first paint.
