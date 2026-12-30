[← Epics](README.md) · [Decisions](decisions.md#channel-collaborations-aun-collab) · [Home](../README.md)

# Channel collaborations on a video

| | |
|---|---|
| **ID** | `AUN-COLLAB` (Linear AUN-958) |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (API, website, Studio, admin, agent tools), [AlUmmahNowUI](../repos/AlUmmahNowUI.md) (scholar sites), [Apple](../repos/AlUmmahNowApple.md), [Android](../repos/AlUmmahNowAndroid.md), [Desktop](../repos/AlUmmahNowDesktop.md) |
| **Status** | **shipped**: on the website, in the API, Studio, admin, the scholar sites, the agent tools and the apps. The switch `collaborations` is on by default since [v2026.12.30](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30) ([AlUmmahNow#2928](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2928)) |
| **Last updated** | 2026-12-30 |

A video belongs to one channel, its **owner channel**. That channel can invite others as **collaborators**. Once a channel accepts, viewers see its name on the video with its own Subscribe button, and the video also appears on that channel's page and in its subscribers' feeds. It stays one video: one page, one address, one view count, one set of comments. Only the owner channel edits it.

This is not [channel roles](AUN-CHANNEL-ROLES-channel-roles.md): a collaboration gives nobody a role on a channel.

## Goal

Owner request: "spec, design, plan and build cross channel collaboration like youtube". YouTube's own collaborations are the reference; where YouTube says nothing, the rules below decide.

## Rules

### Inviting and answering

- Up to **10** collaborators on a video, waiting invitations included. An admin can set 1 to 20 (Platform settings).
- Videos and Shorts, new or already published, whatever their visibility; and the recording of a live stream that has ended.
- The owner channel's owner, admins and editors invite. The invited channel's owner and admins accept, decline or leave; its editors and moderators only see the invitation.
- An invitation waits **14 days**. It reaches the channel in Studio and as a notification, and its link can be copied after Save. The link opens only for people with a role on the invited channel.
- While an invitation waits or is accepted, the invited channel can watch the video, also a private or scheduled one. Downloads, comments and editing stay closed.
- Someone who runs both channels sends and accepts in one step.
- A channel chooses who can invite it: anyone, channels it subscribes to, or nobody. It can refuse single channels. The inviter reads the same "This channel can't be invited" in every case.
- After two declines for the same video there is no third invitation. 30 invitations an hour per person and 100 a day per channel, counted apart from team invitations.
- Either side ends it at any time, without approval. Views, likes and comments stay.
- Collaborators are told when the video file is replaced, the made-for-kids choice changes, or the video is taken down.

### What viewers see

- Wherever a video names its channel, the owner comes first and then the collaborators in the owner's order: "A and B", or "A and 3 more". The channel pictures overlap in a small stack.
- On the watch page the names open a list of every channel, each with its own Subscribe.
- Only accepted channels that are publicly visible show. Waiting invitations are never public.
- Videos made for kids show the names without links or Subscribe.
- Comments from the owner channel carry "Creator", those from a collaborating channel "Collaborator".

### Where the video appears

- In the collaborator's Videos, Shorts or Live tab, by the video's own date, and in a "Collaborations" section for its Home tab. "Show collaborations in my channel's tabs" turns the tabs off; the name on the video stays.
- **Once** in the subscription feed and **one** new-video notification per person, however many of the channels they follow. Accepting after publication notifies no subscriber.
- In suggestions, where every credited channel counts, without extra weight.
- In search: a channel's name finds its own and its credited videos, after the videos whose own text matches.
- Counts and views of a channel stay its own videos only.
- On a [scholar site](AUN-SCHOLAR-SITES-scholar-sites.md) only when its owner turns it on. The video's address stays on the videos site, and it is not in the site's sitemap.
- A viewer who blocked any credited channel doesn't get the video in feeds, search, suggestions or notifications ([viewer blocks](AUN-VIEWER-BLOCKS-block-channels-for-yourself.md)). History and playlists stay as they are.

### Rights and lifecycle

- Collaborators can't edit, publish, replace, delete, download, translate or caption the video. The owner channel moderates its comments.
- The owner can share the video's analytics with a collaborator, off by default. That channel's owner and admins then see views, watch time and audience totals of this video; never money, personal data or the sites that linked to it.
- Reports and strikes concern the owner channel. Being named on a video never brings a penalty.
- A channel that is banned or deleted disappears from the video at once, and returns if it is restored. The same goes for a video in the trash.
- When a channel goes to another person, its collaborations stay and its waiting invitations are cancelled. When a video moves to another channel, its waiting invitations are cancelled, and that channel stops being a collaborator on it.
- The privacy export lists the invitations a person sent, answered or ended. Erasing an account removes the person, not the other channels' names.

## How it is kept

Three tables in the search database: `collaborations` (one row per invitation, with its state), `collaboration_events` (every change and whether its notice was sent) and `collaboration_refusals`. The video's own record names nobody, so an older app that saves a video can't change its collaborators.

```
waiting → accepted → removed (owner, admin, video moved) | withdrawn (collaborator)
waiting → declined | expired | cancelled
```

A closed row never opens again; another invitation is a new row. The developer page is [docs/features/collaborations.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/features/collaborations.md) in the code repository.

## API

Every video and recording gets an optional `collaborators` list beside its unchanged `channelId` and `channelName`: accepted, visible channels in the owner's order, without the owner. It is **missing**, never empty, when there is nobody, while the switch is off, and on a failed read; a client then shows the owner channel alone. `features.collaborations` in `GET /api/me/features` says whether to offer the feature.

| Call | Does |
|---|---|
| `GET`, `PUT /api/videos/:id/collaborators` (and `/api/live-streams/:id/…`) | The list for the edit page's one Save, with a `revision` against two people saving at once |
| `GET /api/channels/:id/collaborations?view=invitations\|joined` | A channel's invitations and joined videos |
| `GET /api/collaborations/:id`, `/preview`, `/analytics` | One invitation, its video to watch, the shared numbers |
| `POST /api/collaborations/:id/accept`, `/decline`, `/withdraw` | The invited channel's answer |
| `GET`, `PUT /api/channels/:id/collaboration-settings` | Tabs, who can invite, refused channels |

Agents: `aun_list_collaborations`, `aun_manage_collaborators`, `aun_answer_collaboration` and `aun_update_collaboration_settings`; on the command line `aun videos collaborators` and `aun collaborations`. Accepting, leaving and removing a channel ask the person first ([AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md)).

## Stories

| # | Story | Pull request | State |
|---|---|---|---|
| 1 | Tables, triggers, list reads, switch | [#2888](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2888) | released in v2026.12.28.6 |
| 2 | Invite, answer, leave, settings; expiry, transfer, deletion, privacy; notices; preview | [#2893](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2893), [#2934](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2934) | released in v2026.12.28.7; #2934 in v2026.12.28.12 |
| 3, 4 | Names on every answer, comment badges, channel tabs, Home section, suggestions, search by a channel's name | [#2908](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2908), [#2909](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2909) | released in v2026.12.28.9 |
| 5, 6 | Subscription feed, new-video notices, admin | [#2924](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2924) | released in v2026.12.28.10 |
| 7 | Website for viewers | [#2924](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2924) | released in v2026.12.28.10 |
| 8 | Studio on the website | [#2924](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2924), [#2930](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2930) | released in v2026.12.28.10 and v2026.12.28.11 |
| 9 | Embeds, shared links, search engines | [#2924](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2924) | released in v2026.12.28.10 |
| 10 | Shared analytics, scholar-site option | [#2924](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2924), [AlUmmahNowUI#201](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/201) | released in v2026.12.28.10; scholar sites in v2026.12.29 of AlUmmahNowUI |
| 11 | Agent tools and command line | [#2927](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2927) | released in v2026.12.28.11 |
| 12 | Browser test in three engines, switch on | [#2928](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2928) | released in [v2026.12.30](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30) |
| 13 | Android: phone, tablet, TV and Studio | [AlUmmahNowAndroid#245](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/245), [AlUmmahNowAndroid#247](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/247) | released in [v2026.12.28.6](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/releases/tag/v2026.12.28.6) |
| 13 | Windows and Linux: viewer, TV and Studio | [AlUmmahNowDesktop#325](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/325), [AlUmmahNowDesktop#327](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/327) | released in [v2026.12.59](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/releases/tag/v2026.12.59) |
| 13 | iPhone, iPad, Mac and Apple TV: viewer and Studio | [AlUmmahNowApple#309](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/309) | released in [v0.1.38](https://github.com/Al-Ummah-Now/AlUmmahNowApple/releases/tag/v0.1.38), on TestFlight |

## The switch

- The website names channels only while the switch is on.
- The Android, Windows and Linux, and Apple releases with story 13 came first, so an app that offers the feature was out before any video named two channels. Older app versions show the owner channel alone. In them a notice about a collaboration reads "Notification" in the list and opens on the website; the push to a phone carries its own words.
- Every app has a label for the Home section type `collaborations`: "Collaborations", «التعاونات».
- An admin can turn the feature off again in Feature switches; the data stays.

## Admin

- The video page lists the credited channels and waiting invitations with who and when. An admin can take a channel off with a reason, which both channels read; it is in the audit log. The channel page lists the collaborations a channel is in.
- The switch is in Feature switches. Off hides names and entry points and keeps the data.
- The limit is [explained in the admin help](../help/videos-admin/en/platform-settings.md#collaborators).
- A notice that could not be sent after five tries is on the Errors page with Retry.

## Sources

- Owner request, 2026-12-28.
- [YouTube Help: Manage Collaborations](https://support.google.com/youtube/answer/16554898).
- The pull requests above.
