# Native viewer web parity

Use the same content, visibility rules, and API contracts across Android, Apple, and desktop viewers. Use each platform's navigation and input conventions, including remote focus and the system keyboard on TV.

| Web destination or section | What each platform must show |
| --- | --- |
| Search | A toolbar or TV navigation action, query suggestions, private recent searches, and paged video, Shorts, channel, and playlist results. Use `/api/search` and `/api/search/suggestions` with the web filters. Support remote keyboard and voice on TV. |
| Explore | Ranked Trending, categories with content, Live now, new channels, and active seasonal rows. Read `/api/trending` and `/api/explore`, use the ranking label, and match the web fallback. Category tiles open filtered Search. |
| Home | Featured video, ranked rails in server order, signed-in library shortcuts, and the newest-first grid or timeline. Read `/api/discovery/home` for ranked rows. |
| Subscriptions | For signed-in viewers: [their channels in a row](E29-core-web-experience.md#your-channels-and-all-subscriptions), then the newest videos of those channels. All subscriptions shows the channels as cards or as a list. |
| Events | Browse the configured calendar and open an event or its live stream. |
| Library, History, Watch later, Liked | Account-scoped saved collections and playback history, with direct entry points from browsing navigation. Put Remove duplicates for personal playlists and Watch later inside Manage playlists when entitled. |
| Privacy, About, Guidelines, Contact | Reachable from secondary navigation, with localized content and the appropriate account scope. |
| Notifications | Signed-in inbox and unread indication from the browsing header. |
| Upload, Studio, Settings, Channel invites | Display available actions in the web-equivalent header or account locations. Observe configuration and tier permissions. |
| Channels and playlists | Channel sections in configured order, localized details, and playable playlist items. |
| Shorts | Reachable search results and a dedicated Shorts browsing and playback experience. |

Use `/api/me/features` and `/public/features` to hide actions that are off, unconfigured, or restricted. Keep phone navigation on a single line and place secondary destinations under More. Use Arabic «مرئي» and «مرئيات», Arabic-Indic digits, and the shared compact-count rules for «ألف» and «مليون». Verify English and Arabic RTL, light and dark, compact and expanded layouts, and TV D-pad focus.

See [Viewer mobile](E12-viewer-mobile.md), [TV apps](E15-tv-apps.md), [Desktop viewer](E16-desktop-viewer.md), [Core web experience](E29-core-web-experience.md), and [Feed ranking](AUN-FEED-RANKING-home-explore-featured.md).

## Android implementation

The Android phone, tablet, and TV implementations are under review. On TV, Search and Explore work for guests. Device-code sign-in unlocks the account’s subscriptions and Manage playlists.

- [Search on phone, tablet, and TV](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/135)
- [Explore and browsing navigation](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/136)
- [Viewer cleanup inside Manage playlists](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/137)
- [Ranked Home and subscription feeds](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/138)
- [Public channels, playlists, and Shorts](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/140)
- [Adaptive navigation and creator actions](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/142)
- [TV device sign-in and Manage playlists](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/143)
- [Search filters and mobile Shorts playback](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/144)

## Apple implementation status

**Merged on iPhone, iPad, and Mac; Apple TV remains guest-only in production.** Pull requests [#174](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/174) through [#178](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/178) and signed-in viewer and library actions ([#157](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/157), [#158](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/158), [#160](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/160), [#169](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/169)) are merged on `AlUmmahNowApple` `main`. Channel tabs load their own content and support subscriptions, Play all follows playlist order, Shorts has a portrait player and action rail, More uses grouped rows, iPhone, iPad, and Mac use the shared web header, and Apple TV uses poster grids. On iPhone, iPad, and Mac, signed-in library shortcuts live in the Mac sidebar and More, and More → Manage playlists includes Remove duplicates for Watch later and personal playlists.

**Apple TV sign-in pending:** Production `ViewerTV` still starts with a guest session and does not install the duplicate-removal bootstrap yet, so device-code sign-in, signed-in Subscriptions, and production Manage playlists (`Remove duplicates`) on Apple TV remain pending (currently exercised only under signed-in UI test fixtures).

| Surface | Implementation | Pull request |
| --- | --- | --- |
| Search | System keyboard, recent searches, suggestions, and paged results for videos, Shorts, channels, and playlists. Filters include upload date, duration, language, category, sort order, and verified content. | [API](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/174), [Search UI](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/175), [Filters](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/178) |
| Explore | Content-language selection, seasonal selections, weekly rankings, monthly fallback, live streams, categories, and new channels. | [Explore](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/176) |
| Navigation and feeds | iPhone tabs, iPad and Mac sidebars, Apple TV top tabs, More, subscriptions, and upcoming events. On iPhone, iPad, and Mac, More → Manage playlists offers Remove duplicates for Watch later and personal playlists (Apple TV production sign-in and Manage playlists pending). | [Navigation and feeds](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/177) |
| Discovery and accounts | Ranked Home, configured channel sections, native playlist detail, portrait Shorts playback, and account actions (signed-in library shortcuts live in Mac sidebar and More). Some secondary destinations open on the web or through a QR code on Apple TV. | [Discovery and account actions](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/178) |

CI frame captures covered 624 frames across the four UI pull requests in English and Arabic across both appearances on each device, and the Apple TV search accessibility tree exposed the system dictation hint in both languages: [iPhone and iPad frames](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/49933509538), [Mac frames](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/49933509561), [Apple TV frames and accessibility trees](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/49933509408).

## Watch page

The owner's rule from 2026-12-18 is that every player app has what the web watch page has. The reference is the web page at `apps/web/src/app/[locale]/video/[id]` in AlUmmahNow. It is drawn by `components/video/WatchShell.tsx` and `WatchPageContent.tsx`, using the player in `components/VideoPlayer`. TV apps get the same content but may adapt how it is reached. Touch, keyboard, mini player and download items do not apply to TV. A details pane or overlay opened with the remote replaces the scrolling page.

### What the web watch page has, top to bottom

1. **Player**
   - Play and pause, a seek bar, and the time in Arabic-Indic digits in Arabic.
   - Seek ±10 s with buttons. On phones, double-tap the left or right third to seek; the middle third plays or pauses.
   - A Next button when there is an up-next.
   - Volume and mute, remembered between visits.
   - Speed from 0.25× to 2× in 0.25 steps, with "Normal" for 1×.
   - Quality: Auto, showing the height that is playing, then one row per height.
   - Captions:
     - Off, then the tracks, named in the UI language. A language shows once: its published version ([rules](AUN-CAPTIONS-transcription-translation.md#caption-versions-owner-2026-12-28)). The apps need no change for this: the API lists one track per language.
     - Machine tracks are marked "(auto-translated)" or "(auto-generated)".
     - Only the API's default track starts on.
     - Caption style settings.
     - A font choice for Arabic captions: the usual font, or one that adds vowel marks, never on Quran text ([rules](AUN-CAPTIONS-transcription-translation.md#a-font-that-adds-vowel-marks-2026-12-27)).
   - Audio track picker.
   - Download captions, when `viewerCaptionDownload` is on.
   - Quran Foundation credit link under Quran captions and in the Captions menu, when `playerCredits` is on.
   - Chapters:
     - markers on the seek bar
     - the current chapter shown briefly over the video
     - a Previous / current / Next bar under the player
     - a chapter list
     - the chapter name in the seek tooltip
   - Picture in picture, fullscreen, and landscape lock on phones.
   - Keyboard shortcuts with a help dialog (Space/K, ←/→ 5 s, J/L 10 s, ↑/↓, M, F, P, `,`/`.`, C, N, 0–9, Ctrl or Alt+←/→ for chapters).
   - Phone gestures: swipe up or down for volume, long-press for speed.
   - Resume where you stopped:
     - The position is synced through the API when signed in and kept on the device otherwise.
     - A "Start from beginning" button is offered.
     - `?t=` takes precedence over the saved position.
     - Shorts, live and finished videos never resume.
     - Progress is saved every 10 s and on pause, seek and end.
   - Autoplay next:
     - A switch, on by default, synced through `/api/profile/playback`.
     - The end screen shows the Up next card with a 3 s countdown, Play now, Cancel and Watch again, Replay, and "More videos".
     - Up next is the next video in a numbered series. Otherwise it is the first unwatched related video of the same format.
   - A mini player when you scroll away. On portrait phones the player stays pinned at the top instead.
   - An error screen with "Report a problem".
2. **Listen mode**, when `listenMode` is on and the viewer is signed in:
   - Listen, Watch video, and Add to queue.
   - A mini bar with −15 s and +30 s, speed, a sleep timer, and the queue.
3. **Title** in the viewer's language. A machine translation of the title and description has a "Translated" label and a Show original / Show translation switch.
4. **Channel row**
   - The channel logo, or its first letter when there is none.
   - The channel name in the viewer's language (`channelNameLocalized`, then `channelName`, then any language).
   - The verified badge and the compact subscriber count.
   - The row opens the channel.
   - Subscribe and Subscribed:
     - Signed out, it asks you to sign in and returns you to the video.
     - It is hidden on your own videos and on channels you blocked.
     - It acts as the identity you chose.
5. **Action row**, on one line at every width; labels shrink to icons when space runs out.
   - Like with a compact count, as the acting identity. Signed out, it is disabled with a hint. There is no dislike.
   - The comment count, which jumps to the comments.
   - Share:
     - the short link, with "Start at {time}"
     - WhatsApp, Telegram, X, Facebook and Email
     - the system share sheet
     - embed code
   - Watch later.
   - Save to playlist, with search and a new public or private playlist, using the acting identity's lists.
   - Download, when `offlineDownloads` and the video allow it.
   - For the owner: Edit video.
   - For everyone else, a ⋯ menu with Report (reasons in the app) and Block channel.
6. **Meta and description**
   - Collapsed: the compact views and the relative time, with «،» between them in Arabic. Imports add "Originally on …", and there are Live now and Scheduled states.
   - Expanded: the exact views and the exact date and time, then the description.
   - A Short cut from a longer video shows "From {video} at mm:ss".
   - A "Sources:" credits line, when `playerCredits` is on.
7. **Comments**
   - The count and a Top / Newest sort.
   - A composer with the acting identity's avatar, a held-for-review notice, and "Comments are turned off" when they are off. Signed out, it asks you to sign in.
   - Each comment shows the author's photo and name and a relative time. `mm:ss` in the text seeks the player.
   - Like with a count, Reply, collapsed replies, and Load more.
   - Edit or delete your own comments. The channel owner can delete comments and approve held ones.
   - Report and block the author. Blocked authors' comments are hidden.
8. **Related and playlist**
   - Related videos: thumbnail with duration, title and channel name in the viewer's language, views and date. The up-next video comes first.
   - The related list has loading and "failed, try again" states.
   - With a playlist, a pane shows its title and "i / n", with Previous, Next, Loop, Shuffle and Collapse.
   - Wide screens use two columns. Phones use one, with related videos under the comments.
9. **Shorts** use the same details, actions and comments in a portrait frame. Swipe or use the arrow keys for the next and previous Short.

The feature switches come from `/api/me/features`: `offlineDownloads`, `playerCredits`, `viewerCaptionDownload` and `listenMode`. Each switch stays off until the answer arrives.

Arabic rules:
- «،» between parts.
- Arabic-Indic digits.
- Count nouns agree with the number, as in the shared `count-nouns.ts`. A zero count is a phrase: «لا توجد مشاهدات», «لا يوجد مشتركون».
- The compact words ألف, آلاف and م.
- «مرئي» and «مرئيات».

Cast and AirPlay are not on the web. Native apps may keep them.

### Status by platform

Audited 2026-12-18 against main and open pull requests. The table reads:

- **Yes:** matches the web.
- **Partial:** some of it is there. The tracking issue lists what is missing.
- **No:** not there.
- **n/a:** does not apply to that platform.
- **PR #n:** an open pull request adds it.

| Element | Android phone and tablet | Android TV | iPhone, iPad, Mac | Apple TV | Windows and Linux |
| --- | --- | --- | --- | --- | --- |
| Play, seek bar, time digits | Yes | Partial (does not start by itself) | Yes | Yes | Partial |
| ±10 s seek and double-tap | PR #168 | Partial (default remote steps) | Partial | Partial | Partial (arrows seek 10 s, no J/L) |
| Next button | PR #168 | No | No | No | No (PR #222, playlists only) |
| Volume and mute remembered | Partial (system volume) | n/a | Partial | n/a | No |
| Speed 0.25×–2× | PR #168 | Partial (no 1.75×) | Partial (no 0.25×) | Partial | Partial (no 0.25× or 1.75×) |
| Quality, Auto shows height | PR #168 | No | Partial | Partial | Partial |
| Caption names, machine marking, default track | PR #168 | Partial | Partial | Partial | Partial |
| Caption style | PR #168 | No | No | No | No |
| Font that adds vowel marks to Arabic captions (web PR #2861) | PR #237 | PR #237 | PR #302 | PR #302 | PR #310 |
| Audio track picker | PR #168 | Partial | No | No | No |
| Download captions | PR #168 | n/a | No | No | No |
| Quran caption credit and its switch | PR #168 | No | Partial | Partial | Partial |
| Chapters (markers, overlay, bar, list) | PR #168 | No | Partial (list only) | No | Partial (title only) |
| Seek tooltip | PR #168 | No | No | n/a | No |
| Picture in picture | Yes | n/a | Yes | n/a | No |
| Fullscreen | Yes | n/a | Partial | n/a | No |
| Keyboard shortcuts and help | n/a | n/a | Partial (Mac: Space and arrows) | n/a | Partial (Space and arrows) |
| Swipe volume, long-press speed | PR #168 | n/a | No | n/a | n/a |
| Resume, synced, Start from beginning, `?t=` | PR #168 | No | Partial (device only) | Partial | No (PR #222, from History only) |
| Autoplay next and end screen | PR #168 | No | No | No | No (PR #222, playlists only) |
| Up next choice | PR #168 | No | No (uses Home rows) | No | No |
| Mini player or pinned player | Yes (pinned) | n/a | No | n/a | No |
| Error screen with Report a problem | PR #168 | Partial (Retry only) | Partial | Partial | No (PR #222 adds a message) |
| Listen mode on the watch page | Partial ([#100](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/issues/100)) | No | Partial | No | No |
| Title in the viewer's language | Yes | No (no title shown) | Yes | No | Yes |
| Machine translation switch | No | No | No | No | No |
| Channel logo | PR #167 | No | PR #186 | No | No |
| Channel name in the viewer's language | PR #167 | No | PR #186 | No | No |
| Verified badge | PR #167 | No | No | No | No |
| Opens the channel | PR #167 | No | PR #186 | No | No |
| Subscriber count | PR #167 | No | PR #186 | No | No |
| Subscribe (own video hidden, acting identity) | PR #167 (in the row, hidden on own videos), PR #133 (acting identity) | No | PR #158, PR #186 | No | No |
| Like | Partial (PR #133); always in view, the owner's own video included (PR #169) | No | PR #158 | No | No |
| Action row on one line (labels, then icons, then tight; never scrolled) | PR #169 | Not checked | Not checked | Not checked | Not checked |
| Comment count in the action row | PR #169 | No | PR #160 (no count) | No | No |
| Share with start time | PR #169 (web share box: short link, start time, targets, embed; plus the system sheet) | No | Yes | No | Partial (not shown) |
| Watch later | Yes | No | PR #158 | No | No |
| Save to playlist | Partial (no search) | No | PR #158 (no search) | No | No |
| Download | PR #169 (`offlineDownloads`, saved by the system download manager) | n/a | No | n/a | No |
| Edit video for the owner | PR #169 (opens Studio on the web) | n/a | No | n/a | n/a |
| Report in the app, Block channel | PR #169 | No | PR #158 | Partial (QR code) | No |
| Views, relative time, live and scheduled | Partial (PR #167: views and time; no scheduled) | No | Partial (PR #186: views) | No | No |
| Exact views and date | PR #167 | No | No | No | No |
| Arabic counts | PR #167 | n/a (no counts) | Partial (zero forms) | n/a | Partial (helpers unused here) |
| Description, collapsed then expanded | Yes (PR #169: times seek and links open, which the web does not do yet) | No | Partial (never collapsed) | No | No |
| "From {video} at mm:ss" on Shorts | No | No | No | No | No |
| Sources line | No | No | No | No | No |
| Comments: count and sort | Yes | No | PR #160 | No | No |
| Composer, held notice, turned off, sign in | Partial (PR #133) | No | PR #160, PR #169 | No | No |
| Comment rows with timestamps that seek | PR #169 (relative time, times seek) | No | PR #160 (no timestamps) | No | No |
| Comment likes, replies, load more | Yes | No | PR #160 | No | No |
| Owner delete and approve held | PR #169 | No | Partial | No | No |
| Related videos | Partial (PR #167: channel in the viewer's language, views and date; PR #168: up next first, from recommendations; PR #169: loading and Try again) | No | Partial (Home rows) | No | No |
| Playlist pane | PR #169 (loop, shuffle, collapse, next and previous) | No | Partial | No | No (PR #222 partly) |
| Two columns on wide screens | PR #169 (from 840 dp, as the web's 1024 px; side column holds the playlist and related) | n/a | Yes | n/a | No |
| Shorts | Partial | Partial | Partial | Partial | No (PR #222) |
| Feature switches | PR #168 (`playerCredits`, `viewerCaptionDownload`), PR #169 (`offlineDownloads`) | No | Partial | No | No |

PR numbers are in each platform's own repository. Tracking issues:
- Android phone, tablet and TV: [Android #165](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/issues/165).
- iPhone, iPad, Mac and Apple TV: [Apple #187](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/187).
- Windows and Linux: [Desktop #228](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/issues/228).

The open PRs in the table are:
- Android [#133](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/133), [#167](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/167), [#168](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/168) and [#169](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/169).
- Apple [#158](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/158), [#160](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/160), [#169](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/169) and [#186](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/186).
- Desktop [#222](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/222).

On both TV platforms the watch page is only the full-screen player today. The first step is a details layer opened from the remote, with:
- the title and the channel in the viewer's language
- views and date
- Like, Subscribe, Save and Report
- then up next and comments
