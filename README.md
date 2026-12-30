# Al Ummah Now Wiki

Al Ummah Now (الأمة الآن) is an Islamic video and community platform, available in English and Arabic. It includes a public website, a video site, shared sign-in, editorial tools and native app projects. Studio for Android, Desktop and Tools are available from GitHub Releases. The Apple viewer and Studio builds go to TestFlight.

This wiki explains how the [Al-Ummah-Now](https://github.com/Al-Ummah-Now) repositories fit together. It links to the source instead of copying it. If a page and the code disagree, the code wins, and a fix to the page is welcome.

The repository snapshots were refreshed on 2026-12-30. "Current state" sections are snapshots from the date in their heading. What changed is in the [changelog](guides/changelog.md). Anything that couldn't be confirmed is marked **Unverified**.

## Index

**Repositories**

| Page | What it is |
|---|---|
| [AlUmmahNow](repos/AlUmmahNow.md) | Monorepo: videos web, APIs, processor, realtime, scheduler, admin |
| [AlUmmahNowAuth](repos/AlUmmahNowAuth.md) | SSO provider, account profile, auth admin, audit consumer |
| [openauth](repos/openauth.md) | Fork of OpenAuth used by the auth service |
| [AlUmmahNowUI](repos/AlUmmahNowUI.md) | Public website (www) |
| [AlUmmahNowCMS](repos/AlUmmahNowCMS.md) | Staff content admin for www |
| [AlUmmahNowCore](repos/AlUmmahNowCore.md) | Shared Rust core for the native apps |
| [AlUmmahNowApple](repos/AlUmmahNowApple.md) | iOS, iPadOS, tvOS and macOS apps |
| [AlUmmahNowAndroid](repos/AlUmmahNowAndroid.md) | Android phone and tablet apps, plus a TV target for Google TV and Fire TV |
| [AlUmmahNowDesktop](repos/AlUmmahNowDesktop.md) | Windows and Linux apps, plus a Samsung Tizen target |
| [AlUmmahNowTools](repos/AlUmmahNowTools.md) | Bulk video importer and related .NET tools |
| [.github](repos/dot-github.md) | Organisation profile on GitHub |

**Guides**

| Page | Covers |
|---|---|
| [Environments and domains](guides/environments.md) | QA, stage and production hostnames |
| [Release process](guides/release-process.md) | How each repo reaches production |
| [Store release checklist](guides/store-release-checklist.md) | What the owner pastes where for the App Store, Play and Microsoft Store: D-U-N-S, Team ID, fingerprints, secrets |
| [Store compliance checklist](guides/store-compliance.md) | What the App Store and Google Play require of each app (UGC, account deletion, privacy, money, platform) and where each app stands |
| [Platform credentials](guides/platform-credentials.md) | Keys a Super Admin replaces and tests in the videos admin (Cloudflare media token), sealed, write only |
| [Related settings links](guides/admin-settings-relations.md) | Typed bidirectional registry of every videos admin setting, redirect-safe `?focus=` anchors, and RBAC plain-text links |
| [Testing and E2E](guides/testing.md) | Local E2E stack, placement, own data, leftover checks, cleanup jobs |
| [CI test selection](guides/ci-test-selection.md) | Which E2E suites a PR needs, from the dependency graph; shadow rollout and the CI gate |
| [Status page](guides/status-page.md) | status.alummahnow.net: what it checks, incidents and maintenance, alerts |
| [Bot protection](guides/bot-protection.md) | Turnstile, edge rate limits, the Abuse page, and the owner's Cloudflare dashboard steps |
| [Video delivery](guides/video-delivery.md) | Bunny and R2 side by side, playback source, signed URLs, libraries and collections |
| [Deletion, erasure and cleanup](guides/data-lifecycle.md) | Soft delete and the 30-day purge, account erasure, scheduled cleanup |
| [Contributing](guides/contributing.md) | Branches, PRs, tests, migrations, spec → plan → implement |
| [Authentication and SSO](guides/authentication.md) | How sign-in works across the apps |
| [Product rules](guides/product-rules.md) | Hidden when off: off, unconfigured or outside the tier is invisible; quotas are plain facts; `GET /api/me/features` and `feature_off` |
| [Site roles and channel roles](guides/roles.md) | Two separate permission systems |
| [Theming](guides/theming.md) | Lantern, Zujaj, Nahas and Fawanees |
| [Error pages](guides/error-pages.md) | 404, 410, 500 and crash screens: one solid card, the same words and actions in every app; status codes and noindex |
| [Copy Tone Guide](guides/copy-tone.md) | How UI text reads in English and Arabic: content sharing, not a lecture library |
| [Numbers and dates](guides/numbers-and-dates.md) | Arabic shows ٠–٩, English 0–9, through one formatter (`locale-format`); money, placeholders, typed numbers |
| [Localized fields](guides/localized-fields.md) | Staff-set text needs English and Arabic, with Translate; no fallback (user content exempt) |
| [Email templates](guides/email-templates.md) | Settings › Emails: the creator invite's wording in en + ar, placeholders, preview, test send, versions; how Auth gets the copy |
| [Help and the identity tour](guides/help-and-tour.md) | The videos site's Help pages, the first-run tour, acting as yourself or a channel, how the pictures are made |
| [Writing the admin help](help/README.md) | The admin guide's source: `help/<app>/{en,ar}/` pages with frontmatter, the check on every PR, help-dist and how a merged change reaches every admin within 15 minutes |
| [Cloudflare account migration](guides/cloudflare-account-move.md) | Cloudflare account migration |
| [Thumbnail storage choices](guides/r2-thumbnail-choices.md) | Thumbnail storage choices |
| [Bunny.net research for import tools](guides/tools-bunny-research.md) | Bunny.net research for import tools |
| [Encoding research for import tools](guides/tools-encoding-research.md) | Encoding research for import tools |
| [Specs index](guides/specs-index.md) | Every spec in the monorepo, with status |
| [Changelog](guides/changelog.md) | What changed across the repos, by date and feature |

**Epics and decisions**

| Page | Covers |
|---|---|
| [Epics](epics/README.md) | Every epic in every repo, shipped to rejected, with sources |
| [Feature registry](features/README.md) | Every user-visible feature with its status and release; alummahnow.dev reads it |
| [Linear roadmap](epics/LINEAR.md) | Tracked epics and stories |
| [Decision log](epics/decisions.md) | Owner decisions (D1–D11 and others), with status and what each blocks |
| [Glossary](guides/glossary.md) | Terms used across the project |

## System map

```mermaid
flowchart TB
    subgraph clients["People and clients"]
        browser["Web browsers"]
        native["Native apps<br/>Apple, Android, Desktop, Tizen"]
        importer["AlUmmahNowTools<br/>bulk importer"]
    end

    subgraph identity["AlUmmahNowAuth"]
        auth["auth.*<br/>OpenAuth SSO provider"]
        profile["profile.auth.*"]
        authadmin["admin.auth.*"]
        audit["audit-consumer"]
    end

    subgraph marketing["Public site"]
        www["AlUmmahNowUI<br/>www.*"]
        cms["AlUmmahNowCMS<br/>cms.*"]
    end

    subgraph videos["AlUmmahNow monorepo"]
        web["web<br/>videos.*"]
        api["api-videos<br/>videos.api.*"]
        adminweb["admin-web<br/>admin.*"]
        adminapi["admin-api<br/>admin.api.*"]
        processor["processor"]
        realtime["websocket-server<br/>realtime.*"]
        scheduler["scheduler"]
        media["media<br/>transcoder, media.*"]
        costmon["cost-monitor"]
    end

    subgraph cloudflare["Cloudflare data services"]
        r2[("R2")]
        d1[("D1")]
        kv[("KV")]
        queues[["Queues"]]
        containers["Containers<br/>FFmpeg"]
    end

    bunny["Bunny.net<br/>video and image delivery"]
    openauth["openauth fork<br/>npm package"]
    core["AlUmmahNowCore<br/>Rust library"]

    browser --> status["Public status page"]
    browser --> www
    browser --> web
    browser --> adminweb
    native --> api
    core -. "linked into" .-> native
    importer --> bunny
    importer --> r2

    www -- "service binding" --> cms
    www --> api
    web --> api
    adminweb --> adminapi
    adminapi --> api

    openauth -. "dependency" .-> auth
    auth --> audit
    web -. "sign-in" .-> auth
    www -. "sign-in" .-> auth
    cms -. "sign-in" .-> auth
    adminweb -. "sign-in" .-> auth
    native -. "sign-in" .-> auth
    profile -. "sign-in" .-> auth
    authadmin -. "sign-in" .-> auth

    api --> r2
    api --> d1
    api --> kv
    api --> queues
    api --> bunny
    adminapi --> r2
    adminapi --> d1
    queues --> processor
    processor --> d1
    processor --> r2
    processor --> realtime
    scheduler --> r2
    scheduler --> queues
    queues --> media
    media --> containers
    media --> r2
    browser -. "HLS" .-> media
    browser -. "HLS" .-> bunny
    adminweb -. "live updates" .-> realtime
    costmon --> d1
```

Cloudflare Workers host the web services. Cloudflare Containers run FFmpeg for the media service. See the [public status page](https://status.alummahnow.net) for service availability. Hostnames for each environment are in [Environments and domains](guides/environments.md).

## How the pieces work together

- **Identity.** [AlUmmahNowAuth](repos/AlUmmahNowAuth.md) is the only sign-in service. Every app is one of its OAuth clients, and it knows nothing about the apps: apps depend on auth, never the reverse. See [Authentication and SSO](guides/authentication.md).
- **Videos.** The [monorepo](repos/AlUmmahNow.md) holds the videos product. `api-videos` stores metadata in R2 and D1, talks to Bunny.net for streaming and images, and sends events to Cloudflare Queues. `processor` consumes those queues and `websocket-server` delivers live updates, including to the admin pages. `media` transcodes uploads into R2 on Cloudflare Containers (and verifies pre-encoded ones), and the API picks Bunny or R2 for each play ([Video delivery](guides/video-delivery.md)). `admin-web` and `admin-api` are the staff tools; `cost-monitor` collects platform analytics for them.
- **Public site.** [AlUmmahNowUI](repos/AlUmmahNowUI.md) serves `www`, with editorial content from [AlUmmahNowCMS](repos/AlUmmahNowCMS.md) and video data from `api-videos`.
- **Native apps.** [Apple](repos/AlUmmahNowApple.md), [Android](repos/AlUmmahNowAndroid.md) and [Desktop](repos/AlUmmahNowDesktop.md) use native UI and players. Shared logic is moving into [AlUmmahNowCore](repos/AlUmmahNowCore.md).
- **Content import.** [AlUmmahNowTools](repos/AlUmmahNowTools.md) is a .NET tool set for bulk uploads to Bunny.net and R2.

## Reporting a problem

Open an issue in the repo concerned. For a security problem, don't open a public issue: use **Security → Report a vulnerability** in that repo, as its `SECURITY.md` describes ([example](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/SECURITY.md)).

To improve this wiki, open a pull request. Links are checked in CI, so a broken link fails the PR.
