# Native viewer web parity

Use the same content, visibility rules, and API contracts across Android, Apple, and desktop viewers. Use each platform's navigation and input conventions, including remote focus and the system keyboard on TV.

| Web destination or section | What each platform must show |
| --- | --- |
| Search | A toolbar or TV navigation action, query suggestions, private recent searches, and paged video, Shorts, channel, and playlist results. Use `/api/search` and `/api/search/suggestions` with the web filters. Support remote keyboard and voice on TV. |
| Explore | Ranked Trending, categories with content, Live now, new channels, and active seasonal rows. Read `/api/trending` and `/api/explore`, use the ranking label, and match the web fallback. Category tiles open filtered Search. |
| Home | Featured video, ranked rails in server order, signed-in library shortcuts, and the newest-first grid or timeline. Read `/api/discovery/home` for ranked rows. |
| Subscriptions | Newest-first feed from followed channels for signed-in viewers. |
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

| Surface | Apple implementation in review | Remaining verification or coverage |
| --- | --- | --- |
| Search | [API bridge](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/174) and [four-platform UI](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/175) with typeahead, local recent queries, content types and paged results | [Filter controls and native channel and playlist details](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/178) are in review. Device keyboard and dictation verification is pending. |
| Explore | [Explore on Apple](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/176) with content language, seasonal selections, weekly rankings, monthly fallback, live streams, categories and new channels | Review production responses and the bilingual device frames |
| Browsing navigation | [Adaptive navigation and subscriptions](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/177) with phone tabs, iPad sidebar, Mac and TV More, signed-in subscription feed and calendar entries | More → Manage playlists contains cleanup for eligible collections. [Ranked Home, channel sections, native playlist detail, Shorts playback and account actions](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/178) are in review. Several secondary destinations use web links or TV QR handoff. |

The UI changes await owner review and a light/dark screenshot audit in English and Arabic on iPhone, iPad, Mac and Apple TV.
