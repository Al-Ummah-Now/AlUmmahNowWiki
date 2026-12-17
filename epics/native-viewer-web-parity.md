# Native viewer web parity

Use the same content, visibility rules, and API contracts across Android, Apple, and desktop viewers. Use each platform's navigation and input conventions, including remote focus and the system keyboard on TV.

| Web destination or section | What each platform must show |
| --- | --- |
| Search | A toolbar or TV navigation action, query suggestions, private recent searches, and paged video, Shorts, channel, and playlist results. Use `/api/search` and `/api/search/suggestions` with the web filters. Support remote keyboard and voice on TV. |
| Explore | Ranked Trending, categories with content, Live now, new channels, and active seasonal rows. Read `/api/trending` and `/api/explore`, use the ranking label, and match the web fallback. Category tiles open filtered Search. |
| Home | Featured video, ranked rails in server order, shortcuts to saved videos for signed-in viewers, and the newest-first grid or timeline. Read `/api/discovery/home` for ranked rows. |
| Subscriptions | Newest-first feed from followed channels for signed-in viewers. |
| Events | Browse the configured calendar and open an event or its live stream. |
| You, History, Watch later, Liked videos | Account-scoped saved collections and playback history, with direct entry points from browsing navigation. Put Remove duplicates for personal playlists and Watch later inside Manage playlists when entitled. |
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

**In progress.** Channel tabs load their own content and support subscriptions. Play all follows the playlist order, Shorts has a portrait player and action rail, and More uses grouped rows. Apple TV uses poster grids for the viewer lists. iPhone, iPad and Mac use the same web header across viewer screens. The UI pull requests are drafts pending CI and visual review.

| Surface | Implementation | Pull request |
| --- | --- | --- |
| Search | System keyboard, recent searches, suggestions and paged results for videos, Shorts, channels and playlists. Filters include upload date, duration, language, category, sort order and verified content. | [API](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/174), [Search UI](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/175), [Filters](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/178) |
| Explore | Content-language selection, seasonal selections, weekly rankings, monthly fallback, live streams, categories and new channels. | [Explore](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/176) |
| Navigation and feeds | iPhone tabs, iPad and Mac sidebars, Apple TV top tabs, More, subscriptions and upcoming events. More → Manage playlists offers Remove duplicates for Watch later and personal playlists. | [Navigation and feeds](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/177) |
| Discovery and accounts | Ranked Home, configured channel sections, native playlist detail, portrait Shorts playback and account actions. Some secondary destinations open on the web or through a QR code on Apple TV. | [Discovery and account actions](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/178) |

The previous capture covered 624 CI frames across the four UI pull requests, including English and Arabic in both appearances on each device. The Apple TV search accessibility tree exposed the system dictation hint in both languages. These artifacts document the earlier implementation. Visual acceptance is pending. [iPhone and iPad frames](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/49933509538), [Mac frames](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/49933509561), [Apple TV frames and accessibility trees](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/49933509408).
