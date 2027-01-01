[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# App updates: every app checks for a new version, tells the user, and desktop apps update themselves

| | |
|---|---|
| **ID** | `AUN-APP-UPDATES` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (shared-types, api-videos, admin-api, admin-web), [AlUmmahNowCore](../repos/AlUmmahNowCore.md), [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md), [AlUmmahNowTools](../repos/AlUmmahNowTools.md), [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md), [AlUmmahNowWiki](https://github.com/Al-Ummah-Now/AlUmmahNowWiki) |
| **Status** | **building**: server and Core merged behind the `appUpdates` switch (default **off**); a notice that needs no signing keys ([§5.5](#55-before-a-repo-has-its-signing-keys)), the admin page, Tools and Desktop in progress |
| **Last updated** | 2026-12-23 (Studio for Mac ships through the Mac App Store, so it no longer updates itself: [APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)) |
| **Origin** | Owner requirement 2026-11-23, relayed by the orchestrator: "every desktop and native app checks for updates and tells the user when a new version is out. Desktop apps also let the user update from inside the app, either automatically or manually." |
| **Related** | [Epic 9](E09-native-platform-foundations.md) story 9.3/9.5 (`GET /api/v1/app-config`, built), issue [AlUmmahNow#413](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/413) (App config admin page, built), issue [AlUmmahNow#1434](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/1434) (App config native client: this epic takes its forced-update part), [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [AUN-ADMIN-NATIVE](AUN-ADMIN-NATIVE-native-admin-app.md), [Epic 23](E23-release-engineering.md) |

## Goal

Every native and desktop app knows, without a store release of its own, when a newer version is out and whether the running build is too old to keep working:

- **All apps** show a small, dismissible notice in English or Arabic when a new version is out, with an **Update** button that does the right thing for where the app came from (App Store, TestFlight, Play, Microsoft Store, a direct download).
- **Builds below the minimum version** that an admin sets show a full-screen "Please update" screen instead of the app. This is the only forced update, and it is the escape hatch for a broken or unsafe build already in users' hands.
- **Desktop apps installed from our own downloads** (the Desktop viewer and Studio on Windows, the Tools app on Windows, macOS and Linux) download, verify and install the update themselves, automatically or when the user clicks **Update**, then restart.
- **Nothing unverified is ever installed.** Until a repo has a signing key, a new version is only *announced*, with one fixed link to the official download page, and the app downloads nothing ([§5.5](#55-before-a-repo-has-its-signing-keys)). Every self-installed update is checked against an ed25519 signature made in CI, and against the platform code signature once the owner's certificates exist. HTTPS only. Once a repo has its keys, a release whose signature is missing or wrong is never advertised, never installed and never linked; it goes to the admin **Errors** page ([§3.2](#32-the-index-in-api-videos), [§5.3](#53-the-flow)).
- **One source of truth** for the latest version per app, platform and channel: the release manifest each repo's release workflow publishes (signed once the repo has its keys), indexed by api-videos and served through `GET /api/v1/app-config`. Admins see the current versions and set the minimum version on the existing **App config** page.

## Decisions and constraints

- **Feature switch** `appUpdates` on the Features page ([O39](decisions.md#o39-one-features-page-server-enforced), [AUN-FEATURES](AUN-FEATURES-feature-switches.md)), **default off**. The server enforces it: while it is off, `GET /api/v1/app-config` answers `update.status: "ok"` with no notice data, so no app shows anything. Because the minimum-version gate is the escape hatch for a bad build, it goes on in QA and production as soon as the first app release with the check is out (owner, 2026-11-24, [APPUPD-D1](#owner-decisions)).
- **Not tier-gated.** Updates are not a creator capability; every user of every app gets them. The admin settings (minimum version, forced-screen message, check interval, release-note overrides) are site-wide operational values with an audit row ([#1434](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/1434) "operational values are admin-managed"). **Only super admins edit them**, as #1434 lists; admins with `settings:manage` see them read-only ([§4.2](#42-admin)).
- **Store rules come first** ([§8](#8-store-rules-and-safety)). App Store, Mac App Store, TestFlight, Play and Microsoft Store builds never download or install code themselves; they only open their store. Self-updating is only for builds we distribute ourselves.
- **No browser-style prompts** ([No browser prompts](../guides/product-rules.md)): the notice is an in-app bar; the forced screen and "Restart now?" are in-app views, never `confirm`/`alert` or a system dialog we raise ourselves (store sheets the OS shows are fine).
- **Hidden when off** ([Product rules](../guides/product-rules.md)): no "updates are disabled" text anywhere for users. The Settings **Updates** section on desktop shows while the switch is on and the build checks for updates, whatever its install source (MSI and Linux included), with **Check now**; only **Install updates automatically** hides when the build can't install an update itself.
- **Arabic** uses ٠–٩ through each app's shared digit formatter ([Numbers and dates](../guides/numbers-and-dates.md)), Arabic commas «،», and «مرئي/مرئيات» where videos are named.
- **Never store or ask for secrets in agents.** Every key and certificate below is an owner item; the orchestrator collects it. Every release workflow already builds unsigned when a secret is missing, with a `::notice::`; the update path does not wait for them either: until a repo has its signing keys, its downloaded builds get a notice with a fixed link and install nothing ([§5.5](#55-before-a-repo-has-its-signing-keys)); store builds use their store.
- **Costs**: about $0 a month ([§10](#10-costs)).

## 1. What exists today

| Area | What exists | Where |
|---|---|---|
| Version policy API | `GET /api/v1/app-config?platform&app&version[&locale&installId]` → `update: { status: ok\|recommended\|required, minimumVersion, latestVersion, storeUrl }`, `Cache-Control: public, max-age=300`. Policies come from the `versions` document in the `APP_CONFIG` KV, defaults `minimumVersion: 0.0.0`. | AlUmmahNow `apps/api-videos/src/lib/app-config.ts`, `src/endpoints/app-config/appConfigGet.ts` |
| Shared types | Platforms `ios ipados tvos macos android androidtv firetv windows linux tizen webos web`; apps `viewer studio kids`; `APP_CONFIG_SEMVER` (3 numeric parts, optional suffix); `compareAppVersions` (suffix ignored) | AlUmmahNow `packages/shared-types/src/app-config.ts` |
| Admin page | Videos admin → **App config** (`/app-config`, `settings:manage`): edits the `flags`, `config` and `versions` documents, dry run, history; audit in `site_settings_log` | AlUmmahNow `apps/admin-web/src/app/(protected)/app-config/`, `components/app-config/VersionList.tsx`, `apps/admin-api/src/routers/appConfig.router.ts` |
| Hourly cron | api-videos runs `47 * * * *` | AlUmmahNow `apps/api-videos/wrangler.jsonc` |
| Core client | `get_AppConfigGet` is generated but **no app calls it** | AlUmmahNowCore `crates/aun-api/src/generated.rs` |
| Desktop | .NET: WinUI 3 viewer, Studio and Admin on Windows; GTK viewer and Studio on Linux; Tizen. Releases from `vX.Y.Z[-preview.N]` tags: MSI + zip + MSIX (Store and sideload), `.deb` + Flatpak, TPK; draft GitHub release. **No update check.** | AlUmmahNowDesktop `.github/workflows/release.yml`, `docs/RELEASE.md` |
| Admin for Windows | WinUI 3, MSIX from a private R2 bucket (`ADMIN_RELEASE_BUCKET`), staff only | AlUmmahNowDesktop `docs/ADMIN_WINDOWS.md`, `release-admin-windows.yml` |
| Tools | .NET 9 Uno Platform app (Windows, macOS arm64/x64, Linux). `vYYYY.MM.DD[.N]` tags (US Eastern date); MSI, portable zip, `.dmg`s, `.tar.gz`, `.deb`, `SHA256SUMS.txt`; unsigned until the owner's certificates arrive. First release `v2026.11.22`. **No update check.** | AlUmmahNowTools `.github/workflows/release.yml`, `docs/RELEASE.md` |
| Apple | SwiftUI apps: ViewerIOS, ViewerMac (Mac App Store), ViewerTV, StudioIOS, StudioMac (Mac App Store, [APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)), AdminIOS and AdminMac (TestFlight internal). `vX.Y.Z[-N]` tags. **No update check.** | AlUmmahNowApple `Apps/`, `docs/RELEASING.md` |
| Android | Compose apps: viewer-mobile, viewer-tv (Google Play and Fire TV/Amazon flavors), studio-mobile, admin-mobile (Play internal). `vYYYY.MM.DD[.N]` tags; Play internal track; a pre-release-key APK on the GitHub release for testers. **No update check.** | AlUmmahNowAndroid `docs/RELEASE.md` |
| Release notes | Each store listing already has per-version notes in English and Arabic | Desktop `store/microsoft/<app>/<lang>/release-notes.txt`; Android `*/src/main/play/release-notes/{en-US,ar}/internal.txt`; Apple fastlane `store/apple/<app>/metadata/<lang>/release_notes.txt` |

So the server half of "minimum version and forced update" exists; what is missing is (a) knowing the **latest** version without an admin typing it, (b) release notes, channels and install sources, (c) every client, and (d) self-updating desktop builds.

**Issue #1434.** Its "App config admin page" part is already built (#413). Its "Minimum supported version / forced update" part is this epic ([APPUPD-3](#11-stories), [APPUPD-6](#11-stories) and the client stories), with its super-admin-only editing; its "remote config + feature flags channel" part is covered by the Core client in [APPUPD-5](#11-stories) (the same fetch returns `flags` and `config`). When those stories merge, #1434 is narrowed to its remaining rows (telemetry sampling and sync intervals, which read `config` keys through the same client).

**AUN-FEATURES.** [AUN-FEATURES](AUN-FEATURES-feature-switches.md) §6.1 and §8 gave the Core app-config path fix to FEAT-11 and "forced update" to the client stories FEAT-12 (Apple), FEAT-13 (Android) and FEAT-14 (Desktop). To build one update screen once, the **forced-update screen moves to this epic** (APPUPD-8, -9, -10); FEAT-12 to FEAT-14 keep everything else, and the AUN-FEATURES page says so. Core's generated client still calls `/api/app-config` (AlUmmahNowCore `crates/aun-api/src/generated.rs`, `get_AppConfigGet`), not `/api/v1/app-config`: **APPUPD-5 depends on FEAT-11's path fix** (regenerate from `spec/openapi/api-videos.json`). If FEAT-11 has not merged when APPUPD-5 starts, APPUPD-5 makes only the path fix and FEAT-11 keeps the rest.

## 2. Versions, channels and install sources

### 2.1 Version formats

| Repo | Tag | Version the app reports | Example |
|---|---|---|---|
| Desktop | `vX.Y.Z`, `vX.Y.Z-preview.N`; Admin for Windows `admin-windows-vX.Y.Z` | `X.Y.Z[-preview.N]` | `1.4.2`, `1.5.0-preview.3` |
| Apple | `vX.Y.Z[-N]`; staff Admin app `admin-vX.Y.Z[-N]` | `X.Y.Z.N`: `CFBundleShortVersionString` plus the rebuild number `N` (the last two digits of `CFBundleVersion`, `scripts/release-version.sh`; 0 when absent) | `1.2.3.0`, `1.2.3.2` (tag `v1.2.3-2`) |
| Tools | `vYYYY.MM.DD[.N]` | `YYYY.MM.DD[.N]` | `2026.11.22`, `2026.11.22.2` |
| Android | `vYYYY.MM.DD[.N]` | `versionName` without the `-qa` suffix | `2026.11.14.2` |

**Release tags** have one of three prefixes, read by one shared parser (shared-types `parseAppReleaseTag`, aun-core `parse_release_tag`, the release tool; shared cases in AlUmmahNowCore `spec/app-updates/tags.json`): `v` (any app), `admin-v` (AlUmmahNowApple's staff Admin app) and `admin-windows-v` (AlUmmahNowDesktop's Admin for Windows). A manifest whose tag has an `admin-` prefix may list only `admin` builds (Android's Admin app ships in the normal `v` release, so a `v` tag may list it), and a manifest's `version` must be its tag's. The version is the tag without its prefix, with a trailing `-N` of one or two digits read as the 4th part (`admin-v1.2.3-2` → `1.2.3.2`).

`APP_CONFIG_SEMVER` and `compareAppVersions` are widened ([APPUPD-1](#11-stories)) to **3 or 4 numeric parts** (a missing 4th part is 0, so `2026.11.22` = `2026.11.22.0` < `2026.11.22.2`) and **semver pre-release precedence** (`1.5.0-preview.2` < `1.5.0-preview.10` < `1.5.0`). Build metadata after `+` is ignored. `-qa` is not a pre-release: QA builds call the QA API, whose own `APP_CONFIG` KV and release index list QA builds, and they strip `-qa` before sending.

### 2.2 Channels

`stable` (default) and `beta`. A build is `beta` when it came from a pre-release tag (Desktop `-preview.N`, a GitHub pre-release), TestFlight, or the Play internal or testing tracks. A `beta` build is told about the newest of `beta` and `stable`; a `stable` build only about `stable`.

### 2.3 Install sources

The client sends where it was installed from, because that decides what **Update** does:

| `source` | Detected by | Update does |
|---|---|---|
| `appstore` | iOS/iPadOS/tvOS/macOS: StoreKit 2 `AppTransaction.shared` environment `production` | open the App Store product page in the app (`SKStoreProductViewController`), or `itms-apps://` / `macappstore://` |
| `testflight` | `AppTransaction` environment `sandbox` | open TestFlight (`itms-beta://`) |
| `play` | Android `getInstallSourceInfo().installingPackageName == com.android.vending` | Play In-App Updates ([§6](#6-android)) |
| `amazon` | installer `com.amazon.venezia` | open the Amazon Appstore page |
| `msstore` | Windows: the app runs with package identity and the Store installed it (`StoreContext` returns an app license) | `StoreContext.RequestDownloadAndInstallStorePackageUpdatesAsync` (the Store's own consent UI) |
| `direct` | our own installer: Velopack on Windows and macOS | download, verify, install, restart ([§5](#5-desktop-self-update)) |
| `managed` | MSI per-machine installs, sideloaded MSIX, `.deb`, Flatpak, `.tar.gz`, Admin MSIX from R2, the Android pre-release APK | open the app's own fixed page ([§4.1.1](#411-the-no-keys-answer-action-notice)) |
| `samsung` | Tizen | nothing (Samsung updates TV apps); only the minimum-version screen applies |

### 2.4 Apps

`APP_CONFIG_APPS` gains `tools` and `admin`, so the list is `viewer studio kids tools admin`. Every app/platform pair in scope:

| App | Platforms | Sources |
|---|---|---|
| `viewer` | ios, ipados, tvos, macos | appstore, testflight |
| `viewer` | android, androidtv, firetv | play, amazon, managed |
| `viewer` | windows | msstore, direct, managed |
| `viewer` | linux | managed |
| `viewer` | tizen | samsung |
| `studio` | ios, ipados, macos | appstore, testflight |
| `studio` | android | play, managed |
| `studio` | windows | msstore, direct, managed |
| `studio` | linux | managed |
| `tools` | windows, macos | direct (Velopack), managed (MSI) |
| `tools` | linux | managed (see [APPUPD-D9](#owner-decisions)) |
| `admin` | ios, ipados, macos | testflight |
| `admin` | android | play (internal) |
| `admin` | windows | managed: **Download** opens the videos admin's staff-only Apps page, which mints a short-lived signed link to the private R2 file ([§3.6](#36-staff-only-admin-releases)) |

## 3. Single source of truth

### 3.1 The release manifest

Every public release workflow (Desktop `release.yml`, Tools, Apple `release.yml`, Android) publishes, as assets of the GitHub release for the tag (the staff-only admin workflows publish the same files privately, [§3.6](#36-staff-only-admin-releases)):

- `app-release.json`: what this tag released;
- `app-release.json.sig`: `{ "signatures": [ { "keyId": "<8 hex>", "sig": "<base64 ed25519 over the exact bytes of app-release.json>" } ] }`. One signature normally; two while a key is being replaced ([§3.5](#35-keys-rotation-and-revocation)). A verifier accepts the manifest when **any** signature is valid under a key it trusts and that is not revoked.

```json
{
  "schema": 1,
  "repo": "AlUmmahNowTools",
  "tag": "v2026.11.23",
  "version": "2026.11.23",
  "channel": "stable",
  "publishedAt": "2026-11-23T18:04:11Z",
  "notes": { "en": "Faster folder scans.", "ar": "فحص أسرع للمجلدات." },
  "artifacts": [
    { "app": "tools", "platform": "windows", "arch": "x64", "kind": "velopack-full",
      "url": "https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/download/v2026.11.23/AlUmmahNow.Tools-2026.11.23-win-full.nupkg",
      "sha256": "…", "size": 81234567 },
    { "app": "tools", "platform": "windows", "arch": "x64", "kind": "msi", "url": "…", "sha256": "…", "size": 0 }
  ],
  "stores": [ { "app": "viewer", "platform": "ios", "source": "appstore" } ],
  "yanked": []
}
```

- `yanked` lists earlier versions of this repo that must never be offered again (a release found broken or unsafe). An app remembers every `yanked` list it has verified ([§5.3](#53-the-flow)).

- `notes` come from the store release-notes files the repos already keep (§1). CI fails the release if either language is missing or over 1,500 characters.
- `artifacts` lists every downloadable file with its SHA-256 (the same values as `SHA256SUMS.txt`). `kind` is one of `velopack-full`, `velopack-delta`, `msi`, `msix`, `zip`, `dmg`, `deb`, `flatpak`, `tar`, `apk`.
- `stores` lists the store builds the tag uploaded (TestFlight, Play internal, Microsoft Store draft). They are **not** "available" until the store says so ([§3.3](#33-store-availability)).
- Signing runs in a final CI step with the repo's `UPDATE_SIGNING_KEY` secret (an ed25519 private key, [§9](#9-owner-items-keys-and-certificates)). Without it, the manifest is still published, unsigned, with no `.sig`; it is listed on the admin page and used for the notice's version and notes only ([§5.5](#55-before-a-repo-has-its-signing-keys)).
- Draft GitHub releases (Desktop) are invisible until a person publishes them, so "published on GitHub" is what "released" means. The feed can list a tag whose release is still a draft: until a file of its release can be downloaded (`app-release.json` or `SHA256SUMS.txt`), the indexer looks at the tag again on every run. A release is published with its manifest and signature already attached, never added later.
- **Releases without a manifest** (those made before a repo's workflow publishes one) are not indexed: no app is told about them.

### 3.2 The index in api-videos

The 10-minute cron (hourly, and on the first tick after a repo's release feed changed) and the admin's **Refresh now** button run the indexer ([APPUPD-2](#11-stories)), so a release is offered about 10 minutes after it is published, plus up to 5 minutes of response caching:

1. For each repo in a fixed list, read its published releases (discovery, [§3.2.1](#321-github-limits-health-and-a-stale-index)).
2. For each tag not yet indexed, fetch `…/releases/download/<tag>/app-release.json` and `.sig`, check the signatures against the repo's current trusted keys ([§3.5](#35-keys-rotation-and-revocation)), and check `repo` and `tag` match where it was fetched from.
3. Store the result in the `APP_CONFIG` KV document `releases`: per `<app>/<platform>/<channel>`, the newest release (version, tag, notes, publishedAt, artifacts for that pair, `signed`), plus the previous five for the admin page. A version listed as `yanked` by a later verified manifest leaves the index.

**Fail closed.** What happens depends on the repo's keys:

| Repo state | Manifest | What happens |
|---|---|---|
| **No keys yet** (no root key configured for the repo) | none, or not signed | Listed on the admin page as "Not signed: notice only". Downloaded builds get `action: notice`: the version only, with an admin's notes if any, no URL; the app shows its own fixed link ([§5.5](#55-before-a-repo-has-its-signing-keys)). Store builds are told only through their store. |
| **No keys yet** | bad JSON, bad schema, wrong `repo` or `tag` | **Quarantined**: nothing shown anywhere, one admin **Errors** item. It never falls back to the tag. |
| **Root key configured, no key list accepted yet** | any | Nothing is indexed and nothing is offered (`action: none`). |
| **Keys set up** | valid signature | Indexed and served. |
| **Keys set up** | `.sig` missing, signature wrong, unknown or revoked key, `repo`/`tag` mismatch, bad schema | **Quarantined**: never indexed, never advertised, no download link anywhere; one admin **Errors** item per tag ([O26](decisions.md#o26-always-async-with-admin-visible-errors)) with what failed. |

A repo leaves "no keys yet" as soon as its root key is configured on the server, and is "keys set up" once its key list is accepted ([§3.5](#35-keys-rotation-and-revocation)). It never goes back, so stripping a signature can't downgrade a repo to the unsigned path, and its unsigned entries stop being offered at once.

**When a repo counts as having no keys**: only while `UPDATE_ROOT_KEYS` names no key for it **and** KV `releases` has neither an accepted key list for it nor a record that a root key was ever configured. Both `GET /api/v1/app-config` and the indexer check all three, so the unsigned notice ends with the deploy that adds the key, before any indexer run. A variable that isn't a JSON object, or a malformed key, counts as configured (nothing is offered), and an emptied variable never brings the notice back. Reads are a few small HTTPS requests per hour ([§10](#10-costs)).

#### 3.2.1 GitHub limits, health and a stale index

Every read is **anonymous and tokenless**, from Cloudflare's shared egress IPs, so GitHub sometimes answers with a rate limit. The index is built so that no single read path can keep a release out, and so that a stale index is never silent:

- **When it runs.** The index runs in the 10-minute cron, not the hourly one (the hourly invocation's subrequests go to the subscription import). It runs when the last run is at least 55 minutes old, or sooner (see feed check and catch-up). A marker in `APP_CONFIG` (`releases:running`, 15-minute expiry, holding a run token) keeps two runs from overlapping; a run removes it only if it still holds its own token.
- **Feed check.** Every other tick asks each repo's public Atom feed (`https://github.com/Al-Ummah-Now/<repo>/releases.atom`, stable and beta releases) whether it changed since the index last followed it: one conditional request per repo (`If-None-Match`), answered 304 with no body while nothing was released. Unchanged feeds cost no manifest, key list or REST API read and no KV write. A changed feed starts a normal run, so what is released and every key and signature check stay with the run; the feed also lists bare git tags, which index nothing. The last ETag and a hash of the text per repo are kept in `APP_CONFIG` (`releases:feeds`), written only after the run that followed the change, so a run that was skipped is followed again. A rate limit stops the check at once and starts nothing; the next tick asks again, and the hourly run comes as always.
- **Discovery.** Tags and prerelease flags come from the REST release list (one request per repo); when the API refuses, from the public Releases page. Drafts and bare git tags are left out. Admin-only tags (`admin-v*`, `admin-windows-v*`) aren't public releases: the public index ignores them in the list, in the latest redirect and when deciding whether a repo is behind. When neither can be read (any error, a 429 included), the indexer asks `https://github.com/Al-Ummah-Now/<repo>/releases/latest` without following the redirect: its `Location` names the newest published release's tag. Only a `github.com` location for the same repo and a valid app tag is taken. That tag then goes through the normal path below, so nothing about trust changes.
- **Manifests and key lists** are release downloads (`…/releases/download/<tag>/…`), never the REST API.
- **The REST API** (`api.github.com`, 60 anonymous requests an hour per IP, shared with every other Worker on that IP) is asked only for the release lists: 4 requests a run. A refusal there falls back as above.
- **Uploads in progress.** A release whose manifest is up but whose signature isn't yet (release workflows upload files one by one; they now publish from a draft, so this is a fallback) isn't quarantined: it **waits** like a draft (`waiting`, the tag's detail says the signature is missing), looked at hourly while it is newer than what its channel read cleanly, and indexed once the signature is up. A missing signature that never comes shows as a stale index after 6 hours, not as a permanent quarantine. The wait keeps the channel the manifest names, so a beta waiting holds up only the beta channel. This is for GitHub releases only: the admin bucket has no upload race, so a staff build there without its signature is quarantined and reported as before.
- **Quarantine records** are kept per source (the 20 highest versions), and dropped once their tag leaves a feed read in full, so one busy source never pushes out another's active quarantine. **Refresh now** reads every quarantined tag of each source again, whatever the reason (an accepted key list re-reads only those quarantined for a key, in every source of the repo).
- **Seen tags.** A source remembers its last 40 tags (by version), and always every tag still in its feed: an old release edited back to the top of the feed is read once, not every run.
- **The private admin bucket** is read for a repo only when it has an `app-releases/<repo>/index.json` (Apple has no staff builds there); with one, a missing key list fails closed like GitHub's. A bucket that can't be read (an R2 error) is skipped for that run; GitHub's results are still saved.
- **A rate limit** (429, or 403 with no requests left) on the feed, the latest redirect, a key list or a manifest stops the run's GitHub reads at once; nothing is marked seen, so the next run reads it again.
- **Catch-up.** The 10-minute cron also runs the index when the last run left a repo unread for a reason that passes, at least 9 minutes after the last run: a rate limit; a feed, release file or key list download that failed; `deferred` (more tags than one run reads); or the feed read only through `releases/latest` (stable read, beta not). A refused or missing key list, a quarantined release or a waiting tag don't qualify: another run doesn't change them. Otherwise the 10-minute cron costs two small KV reads and the feed check.
- **Read in full** means the run read the repo's key list, its tags and every tag due, **and nothing newer is missing**. A repo is not read in full when:
  - GitHub couldn't be read: `rate_limited`, `feed_http_<status>`, `feed_unreadable`, `manifest_unreadable`, `key_list_unreadable`;
  - its key list wasn't accepted (`key_list_not_accepted`, also when the repo's root key is no longer usable in `UPDATE_ROOT_KEYS`: removed, emptied or malformed), couldn't be downloaded (`key_list_unreadable`), is gone after one was accepted (`key_list_missing`, a 404), or a newer key list was refused (`key_list_<problem>`, e.g. `key_list_unknown_key`). In each case **nothing of the repo is read in that run**: no tag is checked against older keys or marked seen, so a rotation or revocation never goes missing. When a newer key list is accepted, tags quarantined for an unknown or revoked key are read again, in every source of the repo (the public feed and the private admin bucket share one key list). A tag quarantined again for another reason keeps one record, with the new reason;
  - `quarantined`: a tag newer than every tag the repo has read cleanly was quarantined (§3.2). A newer good release ends it, and so does the tag leaving the feed (its record is dropped on the next full feed read). The highest quarantined version is the one named;
  - `waiting`: a tag newer than every tag read cleanly has no release files yet, or no signature yet (a draft, an upload in progress, or a release that failed half way). It is checked again at least hourly. Older tags don't count, and back off to once a day: a git tag that never got a release stays in the feed for good.
  - Stable and beta are judged apart: a quarantined or waiting beta tag makes only the **beta channel** stale, and a stable tag is compared only with stable releases. A tag's channel is the one its verified manifest named (kept for seen tags in `seenBeta`, so a yanked numeric beta such as `v2026.12.06.1` stays beta); only a tag with nothing verified is guessed from a prerelease part of its version (`-preview.3`, not `+build`). Read only through the latest redirect (the feed failed), stable counts as read but beta doesn't: the redirect never names a prerelease.
  - `deferred`: more tags than one run reads (the catch-up follows).
- **At most 8 tags a run, newest version first.** A run reads at most 8 GitHub tags (up to 5 subrequests each, with GitHub's download redirects and the prerelease flag), plus up to 6 per repo for its feed, latest redirect and key list: at most about 64 subrequests, well inside the 10-minute invocation's limit. Tags are read in version order, newest first (the feed is ordered by update time), so a new release is never held behind old ones. The rest stay unseen with reason `deferred`, and the catch-up reads them.
- **Rebuild.** Bumping `INDEX_REV` (now 4) makes the next run read every tag in each feed again. Accepted key lists, revocations, yanked versions and entries are kept, so a revoked key or a yanked version stays refused; a release already quarantined for the same reason isn't reported again, and an earlier quarantine of a tag that now verifies is dropped. A full rebuild finishes within a few catch-up runs, newest releases first.
- **Health.** Each run writes `releases:health` in `APP_CONFIG`, before it removes its marker: when the run started (`runAt`), and for each GitHub repo when it was last read in full (`okAt`, and whether through the feed or the latest redirect), and when and why it last wasn't (`failedAt`, `reason` above, `detail` naming the tag for `quarantined` and `waiting`, `failingSince`), with the same fields for the beta channel when only beta is behind. A whole-repo failure (a rate limit) keeps beta's record, so beta's last full read is never replaced by stable's. A cron that stops after a `releases/latest`-only run reads as *not run*. It is one small write per run, apart from the index, which is still written only when it changes.
- **Stale.** A repo that hasn't been read in full for **6 hours** (or, never read in full, whose failures started 6 hours ago, or whose last good read is 6 hours old because the cron stopped) makes the index stale, whatever the reason. Ages are taken at the run's start plus a few minutes of slack, so a run never misses the 6-hour mark by seconds. No health record yet (a new environment) is not stale. While it is stale:
  - the admin **Errors** page has one needs-action item, *App release index is stale*, naming each repo (and *beta channel* when only beta is behind), its last full read, the reason and the tag. The first run that has everything again resolves it;
  - the **Releases** tab shows a warning with the same list (the reason in words, the tag as written), and the header shows *Last checked GitHub* (the last run) next to *Last change* (the last time the index changed). The last change alone can be days old on a healthy index;
  - an update check that would otherwise hear "nothing newer" isn't told so ([§4.1](#41-get-apiv1app-config-public-extended-backwards-compatible)).
- A feed that can't be read at all is logged at **warn** (it used to be info, which production doesn't keep).

Why pull instead of CI pushing to an endpoint: pulling needs **no write credential in four repos**, and the signature means the server, not GitHub, decides what to trust. Apps that self-install also verify the manifest **themselves** with the public key compiled into the app, so a compromised API can point at a release but cannot make an app install anything that was not signed in CI.

### 3.3 Store availability

A store build is uploaded long before users can get it (review, phased release). The index marks it available only when the store says so:

- **App Store, Mac App Store**: the indexer calls the public `https://itunes.apple.com/lookup?bundleId=<id>` for each production bundle id each hour; `version` there is what users can install. tvOS is not in that lookup; ViewerTV uses the `stores` entry and the notice is still correct because the App Store app shows the update when it exists.
- **Play, Microsoft Store**: no public lookup. The notice's *text and notes* come from our index; *availability* comes from the device API (Play In-App Updates, `StoreContext`), so a Play or Store user is told only when their store has the update, including staged rollouts.
- **TestFlight, Amazon**: no lookup and no device API. A store upload counts as available only when a super admin marks it **Available** on the Releases tab for that source (one click, audited). Until then those builds get no notice.

### 3.4 Admin-set policy

The existing `versions` document keeps the **policy**, set by super admins: per `<app>/<platform>` (or `<app>/*`), optionally per channel (`<app>/<platform>#beta`):

| Field | Meaning | Validation |
|---|---|---|
| `minimumVersion` | Builds below it must update ([§3.7](#37-the-minimum-version-gate)) | version format; **must not be above the newest version available to every install source of that pair** (signed manifest for `direct`/`managed`, or the newest published release while the repo has no keys; App Store lookup for `appstore`, the admin's **Available** mark for `testflight`/`amazon`; Play and Microsoft Store are confirmed on the device); checked by the server and the editor |
| `latestVersion` | Kept for old documents; now read-only, filled from the index | — |
| `storeUrl` | Store page when the index has none | `https://` |
| `notesOverrides` | `{ "<version>": { en, ar } }`: replaces CI notes **for that version only**; ignored for any other version, and entries older than the latest release are dropped on the next save (at most 5) | version format; both languages required ([Localized fields](../guides/product-rules.md)), each ≤ 1,500 |
| `message` | `{ en, ar }`, optional text on the forced screen ("This version can no longer sign in.") | both or neither |

### 3.5 Keys, rotation and revocation

A key that is replaced must not strand users who skip releases, and a stolen key must be revocable. So each repo has two kinds of ed25519 key:

- **Root key** (one per repo, K-R in [§9](#9-owner-items-keys-and-certificates)): **offline**, held by the owner, never in CI. It signs only the repo's **key list**. Its public key is compiled into every build.
- **Release keys** (K1–K4): in CI as `UPDATE_SIGNING_KEY`; they sign manifests.

The **key list** `update-keys.json` (+ `update-keys.json.sig` by the root key) is a rolling asset of a fixed GitHub release named `update-keys` in each repo (and a copy in the private admin bucket):

```json
{ "schema": 1, "repo": "AlUmmahNowTools", "serial": 3,
  "keys": [ { "keyId": "1a2b3c4d", "publicKey": "<base64>" }, { "keyId": "5e6f7a8b", "publicKey": "<base64>" } ],
  "revoked": [ "0badc0de" ],
  "yanked": [ "2026.11.22" ] }
```

- Every build ships the root public key and the key list current at build time. On each update check it fetches the key list (the API also returns it inline, `update.keys`, so one request is enough), verifies the root signature, and accepts it only if `serial` is **higher** than the one it has stored; it then stores it. A key in `revoked` is never trusted again, even if a later list omits it.
- **Rotation without a bridge release**: add the new release key to the key list (serial +1, signed with the root key), start signing manifests with both keys, then drop the old one from CI. A user who skipped every release in between still has the root key, so their app accepts the new list, then the new key. Tested: a build from before the rotation updates straight to a build signed only with the new key.
- **Revocation**: the owner signs a list with the stolen key in `revoked` (and any versions it signed in `yanked`), and publishes it. Every app that checks for updates stops trusting that key within one check interval. A stolen release key can't revoke or add keys, because only the root key signs the list. Root-key loss is out of scope (offline, owner-held); losing it means shipping a new build with a new root key through each store or download page.

### 3.6 Staff-only admin releases

The admin apps never get a public GitHub release (AlUmmahNowApple `admin-release.yml`: TestFlight internal only; AlUmmahNowDesktop `release-admin-windows.yml`: private R2 bucket `ADMIN_RELEASE_BUCKET`), so the Atom feed can't see them, and they must stay private. Their workflows sign the same `app-release.json` (and copy the key list) into the **private** bucket under `app-releases/<repo>/<tag>/`, and write `app-releases/<repo>/index.json` listing the tags. api-videos binds that bucket read-only (`ADMIN_RELEASES`) and the indexer reads it the same way as the feed, with the same signature rules. The public `GET /api/v1/app-config` answers `app=admin` with versions and the minimum only: no notes and no file links; **Download** opens the videos admin's staff-only Apps page, which signs a short-lived link for a signed-in staff member. The Apple admin workflow needs write access to that bucket (K10).

### 3.7 The minimum-version gate

`required` never strands a user without an update they can get:

- The editor and the server refuse a minimum above what every install source can obtain ([§3.4](#34-admin-set-policy)).
- When `required` arrives, the app shows the **forced screen** only if its own source confirms an update: Play `UPDATE_AVAILABLE`, `StoreContext` finds one, a signed manifest verifies (`direct`), a published release at or above the minimum exists and the repo has no keys (`action: notice`, with the fixed link), or the server says the store has it (App Store lookup, admin's Available mark). Otherwise it shows a bar that can't be closed, "This version will stop working soon. Update when your store offers it.", and the app keeps working.
- Offline, an app uses its last known answer: a minimum it has already seen shows the bar that can't be closed (never the forced screen, since it can't confirm an update), and it never acts on a minimum it has not seen.
- **Running imports are never cut off (Tools).** The forced screen can arrive while an import runs. The imports go on while the update downloads, and the app never restarts on its own. Once the update is ready, the button is **Pause all and restart**: it saves the queue, waits until every running step has stopped, and only then restarts. A step that has not stopped keeps the app open and the screen says so. Finished work is kept, and after the restart **Resume all** continues each upload from where it stopped. The wording is in [§12](#12-the-notice).

The `config` document gains `updates.checkHours` (default 6, range 1–48) and `updates.autoInstallDefault` (default per [APPUPD-D5](#owner-decisions)).

## 4. API

### 4.1 `GET /api/v1/app-config` (public, extended, backwards compatible)

New optional query: `channel` (`stable|beta`, default `stable`), `source` (§2.3), `arch` (`x64|arm64`). New fields in `update`, old fields unchanged:

```json
{
  "update": {
    "enabled": true,
    "status": "recommended",
    "minimumVersion": "2026.11.10",
    "latestVersion": "2026.11.23",
    "storeUrl": "https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/tag/v2026.11.23",
    "channel": "stable",
    "publishedAt": "2026-11-23T18:04:11Z",
    "notes": { "en": "Faster folder scans.", "ar": "فحص أسرع للمجلدات." },
    "message": null,
    "action": "install",
    "url": "https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/tag/v2026.11.23",
    "manifestUrl": "https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/download/v2026.11.23/app-release.json",
    "tag": "v2026.11.23",
    "signed": true,
    "available": true,
    "checkHours": 6,
    "stale": false,
    "keys": { "list": "<update-keys.json text>", "sig": "<update-keys.json.sig text>" }
  }
}
```

- `enabled: false` (switch off) → `status: "ok"`, `action: "none"`, `minimumVersion` unchanged (a string), every other field null. Nothing is shown.
- `action`: `store` (open the store), `install` (self-update from `manifestUrl`; only for `source=direct` and a signed release), `download` (open `url`; only for `managed` and a signed release, or the staff Apps page for `admin`), `notice` (the repo has no signing keys: say a new version is out and open the app's **own compiled-in** page; `url`, `storeUrl`, `manifestUrl`, `tag` and `keys` are always null, [§4.1.1](#411-the-no-keys-answer-action-notice)), `none`. A quarantined release always gives `none`.
- `available`: whether the server knows the client's source can get `latestVersion` now ([§3.3](#33-store-availability)); clients with a device API check for themselves.
- `keys`: the repo's root-signed key list, verified by the app, never trusted because the API sent it.
- New `POST /api/v1/app-config/update-failure` (public, rate-limited per IP, no user data): an app reports a failed verification (`repo`, `tag`, `reason`); the server turns it into one admin **Errors** item per repo, tag and reason.
- `notes` returns **both** languages; the app shows the one matching its own UI language ([English default](../guides/product-rules.md)).
- Still public, cacheable 300 s, no user data. `installId` stays optional and random per install.
- `stale` (boolean): this build's repo hasn't been read in full for 6 hours ([§3.2.1](#321-github-limits-health-and-a-stale-index): GitHub not read, a key list not accepted, unreadable or refused, a newer release quarantined or waiting for its files), so a newer version may be out that the answer doesn't name. A beta build also counts the repo's beta channel; a stable build (or no `channel`) counts only stable. The admin app (`app=admin`) has no public GitHub repo and is never stale.
- **"Couldn't confirm" instead of "up to date".** When `stale` is true, the build was downloaded (`source=direct` or `managed`, whose only source of truth is the index) and the answer would be `status: "ok"`, the endpoint answers **503** `service_unavailable` with `error: "release_index_stale"`, `Retry-After: 600`, `Cache-Control: no-store` and `X-Error-Expected: release_index_stale` (so the API's own error log doesn't count each answer as an error; the Errors page item covers it). Apps already treat a failed answer as a failed check: Tools shows *The update server returned an error* and checks again within the hour, instead of *You're up to date*. An answer that offers an update, or holds a build below its minimum, is still given (with `stale: true`). Store builds are answered as before.

#### 4.1.1 The no-keys answer (`action: notice`)

For `source=direct` or `managed` while the app's repo has **no root key configured on the server**. The same shape as above; caching and the other top-level fields (`api`, `flags`, `config`) are unchanged. Core's `UpdateChecker` (v0.4.0-rc.5 and later) reads this answer: `kind` is `Notice` or `Forced`, `action` is `notice`, `url` is null. The release after rc.6 also enforces the root-key rows below itself; the apps keep their own check.

**A newer version is out** (`recommended`):

```json
{
  "update": {
    "enabled": true,
    "status": "recommended",
    "minimumVersion": "0.0.0",
    "latestVersion": "2026.11.24",
    "storeUrl": null,
    "channel": "stable",
    "publishedAt": "2026-11-24T20:29:30Z",
    "notes": { "en": "Faster folder scans.", "ar": "فحص أسرع للمجلدات." },
    "message": null,
    "action": "notice",
    "url": null,
    "manifestUrl": null,
    "tag": null,
    "signed": false,
    "available": true,
    "checkHours": 6,
    "keys": null
  }
}
```

**Below the minimum** (`required`, the forced screen):

```json
{
  "update": {
    "enabled": true,
    "status": "required",
    "minimumVersion": "2026.11.24",
    "latestVersion": "2026.11.24",
    "storeUrl": null,
    "channel": "stable",
    "publishedAt": "2026-11-24T20:29:30Z",
    "notes": null,
    "message": { "en": "This version can no longer sign in.", "ar": "لم يعد هذا الإصدار قادرًا على تسجيل الدخول." },
    "action": "notice",
    "url": null,
    "manifestUrl": null,
    "tag": null,
    "signed": false,
    "available": true,
    "checkHours": 6,
    "keys": null
  }
}
```

**Up to date** (`ok`): `"status": "ok"`, `"latestVersion"` the newest published version, `"action": "notice"`, every other field as in the first example with `"message": null`. The app shows nothing.

**Nothing known, or the only release is quarantined**: `"latestVersion": null`, `"action": "none"`, `"available": false`, `"signed": null`, `"notes": null`. The app shows nothing. If `status` is then `required` (or the newest release is below the minimum: `action: none`, `available: false`), the app shows the bar that can't be closed, never the forced screen ([§3.7](#37-the-minimum-version-gate)).

**Switch off**: `"enabled": false`, `"status": "ok"`, `"action": "none"`, `minimumVersion` still a string, every other field null. The app shows nothing.

| Field | In a `notice` answer |
|---|---|
| `latestVersion` | From our index of published GitHub releases. Never a version typed by an admin. |
| `notes` | `{ en, ar }` plain text an admin set for that version, else **null** (hide **What's new**). A release's own notes are never shown before its signature vouches for them. Shown as text: no HTML, no Markdown, no links. |
| `message` | Only with `required`; plain text. |
| `publishedAt` | May be null. |
| `available` | `true` when `latestVersion` is at or above the minimum. |
| `url`, `storeUrl`, `manifestUrl`, `tag`, `keys` | **Always null.** An app that finds a value there ignores it. |

**The fixed link.** One `https` page per app and platform, compiled into the app. It never comes from this answer, a manifest, `storeUrl` or any other network data:

| App | Link |
|---|---|
| Tools (Windows, macOS, Linux) | `https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases` |
| Desktop viewer and Studio (Windows, Linux) | `https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/releases` |
| Android pre-release APK | `https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/releases` |
| Admin for Windows | the staff Apps page of the environment's videos admin; `notice` only while the server has `ADMIN_APPS_URL` set, otherwise `none` |

The app opens it in the browser and does nothing else. It is the plain releases list, so a wrong or late version in our answer can't select a file.

**What the client does**, by what is compiled in:

| Build | Server says | App does |
|---|---|---|
| No root key | `notice` | Notice or forced screen with **Download** → the fixed link |
| No root key | `install` or `download` (the repo got its keys after this build) | The same notice, with the fixed link. It ignores `url`, `manifestUrl` and `keys`, and fetches nothing: it can't verify them. |
| Has a root key | `notice` | **Treated as `none`**: no notice; when `required`, the bar that can't be closed. Signed data only. |
| Has a root key | `install` | [§5.3](#53-the-flow) |
| Has a root key | `download` | **Download** → the app's fixed link ([§5.4](#54-microsoft-store-and-managed-installs), [§6](#6-android), [§3.6](#36-staff-only-admin-releases)); the answer's `url` is not opened |
| Any | `store` | [§5.4](#54-microsoft-store-and-managed-installs), §6, §7 |

Any `direct` or `managed` desktop build opens only its compiled-in page, never a URL from an answer. A no-root-key build must also hide **Install updates automatically** and never construct its updater.

### 4.2 Admin

admin-api (audited in `site_settings_log`):

- `GET /api/app-config/releases` (`settings:manage`) → the `releases` index: per app, platform and channel, latest version, published time, signed / not signed (notice only) / quarantined, notes, store availability, and the minimum version in force.
- `POST /api/app-config/releases/refresh` (`settings:manage`) → runs the indexer now (one at a time; 429 while one runs).
- `PUT /api/app-config/releases/available` (**super admin**) → marks a TestFlight or Amazon upload available.
- `PUT /api/app-config/versions` (now **super admin** only; was `settings:manage`): minimum version, notes overrides and message. `flags` and `config` keep `settings:manage` until #1434's remaining rows decide otherwise.

The admin page **App config** gains a **Releases** tab (default tab): a table per app (viewer, studio, tools, admin, kids hidden until it exists) with rows per platform and channel: *Latest*, *Released*, *Signature* (signed, not signed: notice only, quarantined), *Available* per source, *Minimum*, and for super admins an **Edit** action that opens the existing version editor for that row, prefilled, and **Mark available** for TestFlight and Amazon uploads. A minimum above what every source can get is refused under the field, naming the source. **Refresh now** at the top, with *Last checked GitHub* (the last run) and *Last change*. When the index is stale, a warning above the tables lists each repo, its last full read and why ([§3.2.1](#321-github-limits-health-and-a-stale-index)). English and Arabic, ٠–٩ in Arabic.

`GET /api/app-config/releases` also returns `health` (the `releases:health` record, null before the first run) and `staleness` (`stale`, the stale repos with their last full read and reason, and `afterHours`).

## 5. Desktop self-update

### 5.1 The updater: Velopack

| Option | Stacks | Verdict |
|---|---|---|
| **Velopack** | .NET on Windows, macOS and Linux (AppImage); one `vpk pack` in CI; per-user install with no admin rights; delta packages; `UpdateManager` API with a pluggable update source; MIT; maintained (successor of Clowd.Squirrel) | **Recommended** for the Desktop viewer and Studio on Windows and for Tools on Windows and macOS: both are .NET, so one updater, one manifest flow, one set of tests |
| Squirrel.Windows / Clowd.Squirrel | Windows only | Unmaintained; Velopack replaces it |
| MSIX App Installer (`.appinstaller`) | Windows MSIX | Needs a trusted signing certificate before it works at all, and gives no in-app UI or "install automatically" control; fine for the Store, not for our downloads |
| WinSparkle | Windows, native | Not .NET; its own UI; second updater to maintain |
| Tauri updater / electron-updater | Tauri / Electron | Not our stacks |
| Sparkle 2 | macOS native apps outside the store | Was the plan for Studio for Mac until 2026-12-23. Dropped: Studio for Mac ships through the Mac App Store, where an app may not update itself ([APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)) |

### 5.2 Packaging changes

- **Tools** (Windows, macOS): CI adds `vpk pack` for `win-x64`, `osx-arm64`, `osx-x64`, producing `Setup.exe` (Windows), the app bundle the `.dmg` holds (macOS) and the full `.nupkg`. These are the primary downloads; the MSI stays for managed installs ([APPUPD-D2](#owner-decisions)). Delta packages come later if update sizes call for them. Uno's `Main` calls `VelopackApp.Build().Run()` first.
- **Desktop** (Windows, viewer and Studio): the same, next to the MSI, zip and MSIX. Velopack's per-user install and the MSIX are separate installs; the download page recommends one ([APPUPD-D2](#owner-decisions)).
- **Linux** (Desktop `.deb`/Flatpak, Tools `.deb`/`.tar.gz`): notice and download link ([APPUPD-D9](#owner-decisions)).

### 5.3 The flow

1. **Check** 30 seconds after launch, then every `checkHours` (default 6), and on **Check now**. One request to `/api/v1/app-config`. Offline or an error: try again at the next interval; never a user-facing error except after **Check now** ("Couldn't check for updates. Try again later.").
2. **Update the key list**: verify `update.keys` with the compiled-in root key; keep it only if its `serial` is higher than the stored one ([§3.5](#35-keys-rotation-and-revocation)).
3. **Verify the manifest** (`action: install` only): fetch `manifestUrl` and `.sig` over HTTPS; accept it only if a signature is valid under a trusted, non-revoked key, and:
   - `repo` is this app's repo, `tag` equals the API's `tag`, and `channel` is this build's channel (or `stable` for a beta build);
   - `version` equals `latestVersion` and is **higher** than the running version (no downgrade);
   - `version` is not below the highest version this app has ever verified in a manifest (stored), and not in any `yanked` list it has verified (key list or manifests).

   **What this does and doesn't stop.** Only releases CI actually signed can be installed; a stolen GitHub account or API can't make one. Someone who controls both the API and the GitHub releases could still offer an *older signed* release that is newer than the installed one and that this app has never seen superseded, or withhold newer ones. `yanked` (signed by CI in later manifests, or by the root key in the key list) closes that for any release we know is bad: yank it, and no app installs it once it has seen the yank.
4. **Download** the `velopack-full` (or `velopack-delta`) artifact for this app, platform and arch. Redirects are followed by hand (at most 5), and **every hop** must be HTTPS on an allowed host: `github.com` (path `/Al-Ummah-Now/<repo>/releases/download/`), `objects.githubusercontent.com` or `release-assets.githubusercontent.com` (GitHub's current asset host). The list is compiled into the app; moving files elsewhere (APPUPD-D3) needs one release that adds the host first. A custom Velopack `IUpdateSource` builds Velopack's feed **from the verified manifest**, so Velopack's own SHA-256 check uses the signed hash. Any mismatch deletes the file; nothing is installed.
5. **Check the code signature** when the build carries signing config: Windows `WinVerifyTrust` on `Setup.exe`/the new main executable with the publisher subject pinned at build time; macOS `SecStaticCodeCheckValidity` with the Team ID pinned. Unsigned builds skip this step (the ed25519 check still applies).
6. **Any failure in steps 2–5** stops the update: nothing is installed, the bar disappears, **no download link is offered**, and the app reports it to `POST /api/v1/app-config/update-failure` (an admin **Errors** item). The next check tries again.
7. **Install**:
   - *Install updates automatically* **on**: steps 2–6 run in the background; the bar says "Update ready. It installs when you close the app." with **Restart now**. Velopack applies it on exit (`WaitExitThenApplyUpdates`).
   - **off**: the bar says "Version ٢٠٢٦.١١.٢٣ is available." with **What's new** and **Update**. **Update** runs steps 2–5 with a progress line in the bar, then **Restart now**.
   - Studio and Tools never restart on their own while an upload, encode or import runs; **Restart now** is disabled with "Finish or pause your uploads first."
8. **Settings → Updates** (shown while the switch is on): current version, last checked time, **Check now** with its result line, and **Install updates automatically** (on/off) where the build can install updates itself.

**From staging to installing** (Tools as built, the rule for every desktop app). A verified update can wait hours, so it is proven again right before it installs, on each check, on **Restart now** and on exit: the manifest's signature under the keys trusted *now* (a key revoked or a version yanked since then cancels it), the offer still standing, and the staged file's size and SHA-256. Only a file this run wrote counts; whatever is in the updater's folder is cleared at start and before staging, and the updater's own install-at-start is off. The staging folder belongs to this user alone: no part of its path in the user's own root may be a link, belong to someone else or be writable by others. If it isn't private, the build shows the notice with the link. Linux never constructs an updater ([APPUPD-D9](#owner-decisions)). What stays possible is software running as the same user swapping the file in the seconds between our last check and the updater reading it; such software could replace the app itself.

**An older installer run by hand** replaces a newer install, as any installer can; it is the user's own act. The app never goes back by itself, and offers the newest version again once it runs.

### 5.4 Microsoft Store and managed installs

`msstore` builds use `StoreContext`: on launch and every `checkHours`, `GetAppAndOptionalStorePackageUpdatesAsync`; when it finds one, the same bar with **Update** → `RequestDownloadAndInstallStorePackageUpdatesAsync` (the Store's own UI). `managed` builds (MSI, Linux packages) show the bar with **Download**, which opens the app's fixed page in the browser ([§4.1.1](#411-the-no-keys-answer-action-notice)), and Settings → Updates without the automatic-install switch.

### 5.5 Before a repo has its signing keys

All four repos have their keys since 2026-11-24 ([§9](#9-owner-items-keys-and-certificates)), so this section is the fallback: a build from before its repo's root key, a repo added later, or an environment with no root key configured. The check does not wait for signing keys ([APPUPD-D13](#owner-decisions)). Until a repo's root key (K-R) exists, its `direct` and `managed` builds get a **notice with one link**:

- **What the app says**: only that a new version X is available, plus notes an admin set for that version, as plain text. **Download** opens the app's fixed page ([§4.1.1](#411-the-no-keys-answer-action-notice)) in the browser.
- **What the app never does**: download, verify, stage or install anything; open a URL from the answer, from a manifest or from any other network data; show **Install updates automatically**, **Restart now** or a progress line.
- **Forced update** works the same way: below the minimum a super admin set, the forced screen shows with **Download** → the same fixed link (and **Quit** on desktop). The minimum can't be set above the newest published release.
- **Settings → Updates** shows the version, the last check and **Check now**. There is no automatic-install switch.
- **Quarantined releases show nothing.**
- **Store builds are unaffected**: their store is the channel.

**When the keys arrive.** The server stops offering a repo's unsigned releases the moment its root key is configured. A build with the root key compiled in takes only signed data and treats `notice` as nothing, so no answer can bring it back to the unsigned path. A build from before the root key keeps its notice with the fixed link, which leads people to a build that can verify. The first build with a root key turns self-install on with no server change beyond the key list.

**What this does not stop.** With the API alone, an attacker could announce a version that doesn't exist, or hide one that does; the only place the app can send a person is our own releases page. Before a repo has keys, a compromised GitHub account that can publish releases could do more: publish a fake release there, which the app would announce and the page would offer. Nothing in the app can tell it from a real one, which is why the notice carries no release text, why the app never downloads anything itself in this state, and why signing keys end it.

## 6. Android

- **Play builds** (viewer, studio, viewer-tv Google flavor, admin-mobile on internal testing): `com.google.android.play:app-update` (`AppUpdateManager`).
  - On launch and on resume (at most every `checkHours`): `appUpdateInfo`. If `updateAvailability == UPDATE_AVAILABLE`:
    - our API says `required` and `IMMEDIATE` is allowed → start an **immediate** update (Play's full-screen flow). If the user backs out, the forced screen stays.
    - otherwise → our bar with **Update**, which starts a **flexible** update; on `DOWNLOADED`, the bar becomes "Update ready" with **Restart** (`completeUpdate()`).
  - If our API says `required` but Play has no update for this device yet (review, processing, staged rollout), **no forced screen**: the bar that can't be closed ([§3.7](#37-the-minimum-version-gate)), and the app keeps working.
  - Tests use `FakeAppUpdateManager`.
- **Fire TV (Amazon)**: no in-app update API. The bar (TV focusable) with **Update** opening `amzn://apps/android?p=net.alummahnow.tv`.
- **Sideloaded pre-release APK** (`managed`): the bar with **Download**, opening the app's fixed releases page in the browser ([§4.1.1](#411-the-no-keys-answer-action-notice)); it only shows for a signed release once the Android repo's keys are set up. No in-app APK install ([APPUPD-D8](#owner-decisions)), so no `REQUEST_INSTALL_PACKAGES` permission, which Play forbids in Play builds anyway.
- **TV** (viewer-tv): the bar is a focusable row at the top of Home, reachable with the D-pad; Back dismisses it.

## 7. Apple

- **iOS, iPadOS, tvOS, Mac App Store builds (the viewer and Studio) and TestFlight** cannot install updates themselves. On launch and on return to the foreground (at most every `checkHours`), call the API; on `recommended`, the bar with **Update**:
  - `appstore`: `SKStoreProductViewController` with the app's App Store id (stays in the app; iOS/iPadOS), `macappstore://apps.apple.com/app/id<id>` on macOS, the App Store app on tvOS;
  - `testflight`: `itms-beta://` (opens TestFlight).
- On `required`: the forced screen with **Update** (same targets) when the server says the store has the update (`available`); otherwise the bar that can't be closed ([§3.7](#37-the-minimum-version-gate)). Apple allows a "this version is no longer supported" screen; the app downloads no code ([§8](#8-store-rules-and-safety)).
- The App Store lookup confirms availability server-side (§3.3), so iOS users are never told about a version still in review.
- **Studio for Mac** takes the same `appstore` and `testflight` paths since 2026-12-23 ([APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)): its notice opens the store, and it never downloads an update.
- **Admin (iOS, iPadOS, Mac)**: TestFlight internal → the TestFlight path above.

## 8. Store rules and safety

- **Apple App Review 2.5.2**: apps may not download or install executable code; we only open the store. **Guideline 2.4.5(vii)**: Mac App Store apps are updated only through the Mac App Store, so no updater is built into ViewerMac or StudioMac.
- **Google Play Device and Network Abuse policy**: a Play app may not update itself by any means other than Google Play. Play builds use only the In-App Updates API; the APK download link exists only in the non-Play flavor/source and the `REQUEST_INSTALL_PACKAGES` permission is never declared.
- **Microsoft Store 10.2.x**: Store builds are updated by the Store; the Velopack updater is not in the MSIX (the MSIX build defines `AUN_STORE`, and a test fails if the updater is reachable).
- **Integrity**: ed25519 over the manifest, SHA-256 per file, HTTPS only, host allowlist on every redirect hop, no downgrades, `yanked` versions refused, code-signature check when configured. Release keys live only in GitHub Actions secrets; root keys stay offline with the owner; public keys are in the builds and the API's variables. Rotation and revocation go through the root-signed key list ([§3.5](#35-keys-rotation-and-revocation)).
- **Privacy**: the check sends app, platform, version, channel, source, arch, locale and the existing random `installId`; no account data. Desktop `store/microsoft/privacy.md`, Android `store/play/data-safety.md` and Apple privacy answers are updated in the same PRs.
- **A user is never locked out by mistake** ([§3.7](#37-the-minimum-version-gate)): the minimum can't be set above what every install source can obtain, the forced screen needs the app's own source to confirm an update, and otherwise the app stays usable behind a bar. Offline, an app uses its last known answer (AUN-FEATURES `lastKnownElseHidden`): it never blocks on a minimum it has not seen.
- **Fail closed**: for a repo with keys, a missing or wrong signature, a revoked key, a yanked version, a foreign host on any redirect hop or a hash mismatch means no install and no link; the admin sees it on the Errors page ([§3.2](#32-the-index-in-api-videos), [§5.3](#53-the-flow)).

## 9. Owner items: keys and certificates

**Update keys exist for all four repos since 2026-11-24** (Desktop, Tools, Apple, Android):

- **Root keys** (K-R): offline, held by the owner, never in GitHub, CI or an agent's hands. Only the root-signed key list (serial 1) and the public keys are published.
- **Release keys** (K1–K4): the secret `UPDATE_SIGNING_KEY` of each repo's GitHub **environment** `update-signing`, which only runs for tags `v*`, `admin-v*` and `admin-windows-v*`. The signing job is separate and does nothing else: it downloads the built files, builds the manifest, signs it and hands it on. No build step, dependency install or third-party action that isn't pinned by commit runs in it, and its token can read only. Creating those tags must be limited by a tag ruleset, because whoever can create one chooses the workflow that runs.

| Repo | Root public key |
|---|---|
| AlUmmahNowTools | `WDF0ms+fkqEYaNE9+4ouJJUzdja9NV+sZkoitP8P2kg=` |
| AlUmmahNowDesktop | `u6dWtZq34aGYg7i4C3VS2qAHh1s3+HO4y/tVAtCEu6w=` |
| AlUmmahNowApple | `Mf2IQATA0Y1AF5eaeIr41q3bFuogvHqz2rktf8A4nag=` |
| AlUmmahNowAndroid | `VCVHElCJXp3w8fq3YeHOiBEQuqaVNNFLjQ79Y0AG4ZM=` |

**macOS without a Developer ID** (read in the updaters' sources, 2026-11-24):

- **Velopack** (Tools for Mac) replaces the app bundle without checking any Apple signature ([`apply_osx_impl.rs`](https://github.com/velopack/velopack/blob/develop/src/bins/src/commands/apply_osx_impl.rs)), and `vpk pack` only warns when no signing identity is given ([`OsxPackCommandRunner.cs`](https://github.com/velopack/velopack/blob/develop/src/vpk/Velopack.Packaging.Unix/Commands/OsxPackCommandRunner.cs)). It adds its own updater to the bundle, so the bundle is ad hoc signed while packing (Apple silicon refuses to run an app with a broken signature). Our manifest check happens before Velopack sees the file.
- **What still needs a Developer ID**: opening the first manual download without macOS's warning (notarization), and Team ID pinning. **Not settled by the sources**: whether macOS's App Management protection asks before an ad hoc signed app replaces itself in `/Applications`. The update test on a Mac decides; if macOS blocks it, that build keeps the notice with the fixed link.

**Operating-system code signing (K5, K6) is separate and optional.** Update integrity rests on our own ed25519 signatures. On Windows, Velopack's per-user install updates without a certificate; SmartScreen warns on the first manual download. Publisher and Team ID pinning ([§5.3](#53-the-flow) step 5) switch on only in builds that carry a certificate. What remains below is asked for by the orchestrator; no agent requests or stores a secret.

| # | Item | Secret / variable | Repo | Unlocks |
|---|---|---|---|---|
| K1 | ed25519 update signing key for Desktop (generate with `scripts/update-keygen` from [APPUPD-4](#11-stories); it prints the public key to commit and writes the private key to a file) | `UPDATE_SIGNING_KEY` | AlUmmahNowDesktop | signed manifests → self-install |
| K2 | the same for Tools | `UPDATE_SIGNING_KEY` | AlUmmahNowTools | signed manifests → self-install |
| K3 | the same for Apple | `UPDATE_SIGNING_KEY` | AlUmmahNowApple | signed manifest |
| K4 | the same for Android (manifest only; Play and the APK have their own signing) | `UPDATE_SIGNING_KEY` | AlUmmahNowAndroid | signed manifest |
| K5 | Windows code-signing certificate (OV or EV exported to PFX, or Azure Trusted Signing) | `WINDOWS_CERT_PFX_BASE64`, `WINDOWS_CERT_PASSWORD` | Desktop, Tools (same names) | signed `Setup.exe`/MSI, publisher pinning, no SmartScreen "unknown publisher" |
| K6 | Apple Developer ID Application certificate + App Store Connect API key | `DEVELOPER_ID_P12`, `DEVELOPER_ID_P12_PASSWORD`, `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` | Tools | notarized Tools for Mac (no macOS warning on the first download), Team ID pinning. Self-update doesn't need it. The Apple apps use only `APPLE_TEAM_ID` and the App Store Connect API key |
| K7 | Play upload key + service account (already listed in Android `docs/RELEASE.md`) | `AUN_UPLOAD_*`, `PLAY_SERVICE_ACCOUNT_JSON` | Android | Play builds, so In-App Updates has something to find |
| K8 | App Store ids of each production app (not secret) | variables `APPSTORE_ID_VIEWER`, `APPSTORE_ID_STUDIO`, `APPSTORE_ID_VIEWER_MAC` | Apple | the in-app App Store sheet; lookup by bundle id works before that |
| K-R | **Root key** per repo (Desktop, Tools, Apple, Android): generated with `scripts/update-keygen --root` on the owner's own machine, kept **offline** (never a GitHub secret). The owner signs each key list with `scripts/update-keys sign` and gives the orchestrator only the signed `update-keys.json` + `.sig` to publish | none (offline); public key committed | each app repo | key lists: rotation and revocation ([§3.5](#35-keys-rotation-and-revocation)), and self-install; without it a repo stays on the notice with the fixed link |
| K10 | Write access for AlUmmahNowApple's `admin-release.yml` to the private admin release bucket (an R2 API token limited to `app-releases/` in that bucket) | `ADMIN_RELEASES_R2_ACCESS_KEY_ID`, `ADMIN_RELEASES_R2_SECRET_ACCESS_KEY` | Apple | Admin for iPhone, iPad and Mac versions in the index ([§3.6](#36-staff-only-admin-releases)) |

The root public keys (K-R) go in api-videos' `UPDATE_ROOT_KEYS` variable (not secret) and into each repo's build, in the same PR that commits them; release keys (K1–K4) reach the server and the apps only through the root-signed key list. api-videos also binds the private admin bucket read-only as `ADMIN_RELEASES` (a binding in its wrangler config, no secret).

## 10. Costs

- `GET /api/v1/app-config`: one request per app launch and per `checkHours` per running install, cached 300 s at the edge; within the Workers requests already paid for at today's scale. One KV read per uncached request.
- Indexer, GitHub requests an hour: one run reads 4 release lists (REST API) and up to 4 key lists (2 files each, each redirected), about 20 requests; the feed check adds 20 conditional requests to github.com (4 on each of the 5 ticks between hourly runs), so about 40, with the REST API still at 4. A release adds one run (about 20) and up to 4 requests per new tag. App Store lookups: at most daily. One small KV write per run, and one more when it finds something new.
- Release scripts say a release is available only when it is offered: `scripts/app-release/wait-offered.mjs` (AlUmmahNow) asks the update server once a minute until it names the release.
- Hosting: GitHub Releases for every file and manifest (free for public repos; GitHub does not meter release downloads). Delta packages keep downloads small. If the owner prefers our own domain ([APPUPD-D3](#owner-decisions)), R2 storage for a few GB is under $1/month with free egress.
- **Total: about $0/month.**

## 11. Stories

One PR each, in this order (server, then admin, then clients). Each is behind `appUpdates`.

| # | Story | Repo |
|---|---|---|
| APPUPD-1 | Shared types: `tools`, `admin` apps; 3- and 4-part versions (Apple `X.Y.Z.N` rebuilds); pre-release precedence in `compareAppVersions` (flag rules keep `compareAppVersionCores`); channel and source enums; manifest schema and ed25519 verify helper (WebCrypto `Ed25519`) with tests (tampered byte, wrong key, wrong repo, downgrade) | AlUmmahNow |
| APPUPD-2 | api-videos: the `appUpdates` switch (feature registry, default off); release indexer on the hourly cron (Atom feed, private admin bucket, App Store lookup) into KV `releases`; root-signed key lists; fail-closed states (no keys yet / signed / quarantined) with admin Errors; internal read and refresh routes | AlUmmahNow |
| APPUPD-3 | api-videos: extend `GET /api/v1/app-config` (channel, source, arch, notes, action, url, manifestUrl, tag, signed, available, keys, checkHours, message); per-source minimum validation; version-keyed notes overrides; `POST /api/v1/app-config/update-failure`; OpenAPI; tests for the gate per source | AlUmmahNow |
| APPUPD-4 | Manifest tooling: `scripts/app-release/` (build `app-release.json` from release files and notes, sign with one or two keys, verify, keygen, key-list sign) as a small Node script copied into each app repo with a shared test vector, so all repos sign the same way | AlUmmahNow (source), each app repo |
| APPUPD-5 | Core: `aun-updates` crate: fetch app-config with the existing transport (**after FEAT-11's `/api/v1/app-config` path fix**, or with only that fix if FEAT-11 hasn't merged), compare versions, key list verify and store, last-known answer, dismissed-per-version store, next-check scheduling; exposed through the bridges to Apple, Android and Desktop; also exposes `flags`/`config` (closes #1434's client row) | AlUmmahNowCore |
| APPUPD-6 | admin-api + admin-web: Releases tab, Refresh now, Mark available, super-admin-only versions editing (minimum, version-keyed notes overrides, message, en+ar), per-source minimum check; screenshots | AlUmmahNow |
| APPUPD-7 | Tools: Velopack packaging in `release.yml` + signed `app-release.json`; `UpdateService` (signed-manifest update source, key list, redirect-hop host allowlist, downgrade/yank guards, code-signature hook, failure report); bar, forced screen, Settings → Updates; tests; screenshots | AlUmmahNowTools |
| APPUPD-8 | Desktop: the same for the Windows viewer and Studio; `StoreContext` path for Store builds; `managed` bar for MSI/Linux; forced-update screen (moved here from AUN-FEATURES FEAT-14); Admin for Windows staff link; manifests in both release workflows (the admin one to the private bucket) | AlUmmahNowDesktop |
| APPUPD-9 | Android: notice bar + forced screen (phone and TV; moved here from FEAT-13); Play In-App Updates; Amazon and signed sideload links; `app-release.json` in `release.yml` | AlUmmahNowAndroid |
| APPUPD-10 | Apple: notice bar + forced screen (iOS, iPadOS, tvOS, Mac; moved here from FEAT-12); App Store sheet / TestFlight links for every app, Studio for Mac included ([APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)); manifests in (private) `admin-release.yml` | AlUmmahNowApple |
| APPUPD-12 | api-videos: the no-keys answer ([§4.1.1](#411-the-no-keys-answer-action-notice)): `action: notice` for `direct`/`managed` builds of a repo with no root key; no unsigned notes; the no-keys rule read from the variable and KV together; drafts retried; the minimum counts published releases of such a repo; admin "Not signed: notice only"; tests | AlUmmahNow |
| APPUPD-11 | Wiki: per-app "How updates work" in each repo's release doc and the product rules; registry status; AUN-FEATURES FEAT-12–14 pointing here | AlUmmahNowWiki + repos |

## 12. The notice

**Bar** (all apps): one line under the app header, the app's surface color, an info icon, never covering content, never animated. Text, then **What's new** (opens a small in-app sheet with the notes), then the action button, then a close (×) button with an accessible name. Closing hides it **for that version**; the next version shows it again. It is announced once to screen readers (polite live region). Right-to-left in Arabic. On TV it is a focusable row.

| State | English | Arabic |
|---|---|---|
| Available (store, download) | A new version, v2026.11.23, is available. · **Update** / **Download** | يتوفّر إصدار جديد، ⁦v2026.11.23⁩. · **تحديث** / **تنزيل** |
| Downloading (desktop) | Downloading the update… 45% | جارٍ تنزيل التحديث… ٤٥٪ |
| Ready (desktop, Android flexible) | Update ready. It installs when you close the app. · **Restart now** | التحديث جاهز، ويُثبَّت عند إغلاق التطبيق. · **إعادة التشغيل الآن** |
| Busy (Studio, Tools) | Finish or pause your uploads first. | أكمِل عمليات الرفع أو أوقِفها مؤقتًا أولًا. |
| Failed check (Check now only) | Couldn't check for updates. Try again later. | تعذّر التحقق من التحديثات. حاول مرة أخرى لاحقًا. |
| Required, store doesn't have it yet (can't be closed) | This version will stop working soon. Update when your store offers it. | سيتوقف هذا الإصدار عن العمل قريبًا. حدِّثه عندما يتوفر في متجرك. |

**Forced screen** (below the minimum only): full window, app icon, "This version is no longer supported" / «لم يعد هذا الإصدار مدعومًا», the admin's optional message, the running and required versions, **Update** (or **Download**), and on desktop **Quit**. No close button. In Tools it also says how many videos are being imported now, names the first three with what is being done to each and counts the rest, and its button is **Pause all and restart** while any runs, **Restart now** when none does ([§3.7](#37-the-minimum-version-gate)). Versions are exact identifiers and are an exception to the Arabic number rule. Display the same Latin identifier in every language, including its `v` prefix, dots, and any release suffix, for example `v1.4.2` or `v2026.11.22`. Isolate it as a left-to-right run in the banner, forced screen, Settings, and release-note titles.

**Settings → Updates** (desktop; the automatic switch only where the build can install updates itself): "Current version v2026.11.22", "Last checked: today at 3:04 PM EST", **Automatic updates** switch, **Check for updates**. In Arabic use «آخر تحقق:» for the last check and «التحقق من التحديثات» for the action.

## 13. Tests

- **Version comparison** (shared-types, Core, each app's thin wrapper): 3 vs 4 parts, pre-release precedence, an Apple rebuild (`1.2.3.2` > `1.2.3.0`, same marketing version), `-qa` stripping, invalid strings. One shared table of cases (`spec/app-updates/versions.json` in Core) run by TypeScript, Rust, C#, Kotlin and Swift tests, so every platform agrees.
- **Minimum-version gate**: server unit tests per source and channel (switch off → `ok`; below minimum → `required`; equal → `ok`/`recommended`; beta channel sees the newer of beta and stable; `available` per source); editor and server refuse a minimum above what any source can get (TestFlight not marked available, App Store lookup older); client tests: `required` without a confirmed update shows the bar, not the forced screen; offline, a last-known `required` shows the bar that can't be closed, a never-seen one shows nothing.
- **Notes overrides**: an override for 1.4.0 shows on 1.4.0, not after the index moves to 1.4.1; old entries are dropped on save.
- **Manifest signature** (server, Tools, Desktop): valid signature; one flipped byte in the manifest (**tampered file**) → refused; one flipped byte in the downloaded package → SHA-256 mismatch, file deleted, nothing installed; wrong key; wrong repo, tag or channel; a missing `.sig` for a repo with keys → quarantined, no notice and no link; a repo with no root key → `notice` with every URL field null; a root key configured with no accepted key list → `none`; a bad manifest in a repo with no keys → quarantined, never the tag; a draft's tag → not indexed and looked at again; a root key removed again or a malformed variable → `none`, never `notice`; a client with no root key ignores every URL in any answer; a client with a root key shows nothing for `notice`; an older signed release that is still newer than the installed build but below the highest version the app has verified, or yanked → refused; a redirect hop to a non-allowlisted host or to HTTP → refused (`release-assets.githubusercontent.com` allowed). Test keys are generated per test run; no real key in any repo.
- **Keys**: a key list with a lower or equal serial is ignored; a list not signed by the root key is ignored; a revoked key's manifest is refused even if a later list omits the revocation; an app built before a rotation updates straight to a release signed only with the new key (skip-safe rotation); after revoking key A, a manifest signed by A is refused and one dual-signed by A and B is accepted only through B.
- **Indexer**: fixtures for the Atom feed, manifests, signatures and App Store lookup; no network in tests.
- **Notice UI**: unit tests for the state machine (available → downloading → ready, dismissed per version, busy, failed); Android Compose tests with `FakeAppUpdateManager`; Apple view tests; desktop view-model tests.
- **Store builds**: a test per platform that the updater is unreachable in App Store, Mac App Store, Play and MSIX builds.
- **Screenshots** (visual stories): the bar in each state and the forced screen, English and Arabic, light and dark, desktop and phone (and TV where it applies), into `review-shots/AUN-APP-UPDATES/<date>/head-<sha>/` with NOTES.md for the screenshot audit before merging.
- Release workflows: a dry-run PR job builds and verifies an `app-release.json` with a throwaway key.

## 14. Public download pages and endpoint (`APPUPD-14`)

- **Feature switch (`appDownloads`):** registered in `FEATURE_REGISTRY` with `default: false`, `toggle: 'admin'`. Exposed via `/api/me/features` and admin `/public/features` (`n*d*` token on `www`). When off, **or when the visible catalogue is empty**, `GET /api/v1/app-config/downloads` returns `404 feature_off` (`Cache-Control: private, no-store`), `/api/me/features` and `/public/features` report `appDownloads: false`, `/{locale}/apps` returns `404` on both `www` and `videos` (never rendering a hollow page), footer/nav links and Studio dashboard links disappear, and `/apps` URLs are omitted from both sitemaps.
- **Per-app, per-platform visibility:** stored in `APP_CONFIG` KV under `downloads-visibility` (`<app>/<platform>` booleans, default hidden; `admin` app never exposed publicly; store-only `ios` and `ipados` omitted from installer visibility toggles). Audited `PUT` and read-only `GET /api/app-config/downloads-visibility` in `admin-api` back toggles in Admin **App config → Releases**.
- **Public endpoint (`GET /api/v1/app-config/downloads` and `/api/app-config/downloads`):** public, read-only, `Cache-Control: public, max-age=300`, returning `{ files, updatedAt }` built from published, indexed, non-quarantined, non-private, non-admin releases enabled in `downloads-visibility` (answering `404 feature_off` when no target is visible). Selects direct installer kinds by platform (`msi`/`zip` Windows, `deb`/`flatpak` Linux, `dmg`/`zip` macOS (Tools only), `apk` Android) with `{ app, platform, arch, version, date, size, kind, sha256, url, channel, prerelease, osSigned }`.
- **Web pages (`www` and `videos`) and Studio:** `/{locale}/apps/` (`www`) and `/{locale}/apps` (`videos`) render Fawanees frosted-glass cards in English and Arabic (`٠–٩` digits and `«،»` separators for dates and sizes; version and build strings verbatim `0–9` inside `<bdi dir="ltr">`). On phones, mobile apps lead above desktop installers; on computers, desktop installers lead, and callouts/cards only appear when their matching group has files. Card anchors are unique per section (`id="desktop-studio"`, `id="mobile-studio"`), and Studio's dashboard card links desktop to `#desktop-studio` and mobile to `#mobile-studio` only while visible targets exist for that form factor.
- **Channel vs signing labels (`APPUPD-D16`):** the release indexer reads the `prerelease` flag from the GitHub release endpoint (`GET /repos/.../releases/tags/<tag>`), falling back to the manifest `channel`/`prerelease` and then the version pre-release suffix. Unsigned installers (`!osSigned`) show plain help text noting OS unknown-publisher warnings only on unsigned files. `AlUmmahNowTools` (`AlUmmahNowTools#141`) emits `osSigned` per artifact using Windows Authenticode and macOS notarization job outputs; Desktop and Android do not yet have manifest writers emitting `osSigned`, so Windows and macOS installers default to unsigned (`osSigned: false`) until each repo's writer emits the field.

### 14.1 Apps in public stores

The Android viewer has been on [Google Play](https://play.google.com/store/apps/details?id=net.alummahnow.app) since 2026-12-31.

- **Source:** `stores` in the brand's registry (AlUmmahNow `packages/tenancy/src/registry.ts`) names the apps that are in each public store, for now `googlePlay: ['viewer']`. Add an app there only once people can install it from the store. No page or design changes with it.
- **Readers:** the Apps page, the menu, the sitemap, the Studio dashboard and the structured data on videos, and `stores` in the admin API's `/public/features`, which www's Apps page, footer, sitemap and structured data read.
- **Production only.** QA and stage name no store: their apps are in none. The `appDownloads` switch and `downloads-visibility` are about the files we host and don't change the store links, so the Apps page also exists with the switch off when an app is in a store.
- **On the page:** a visitor whose system the store serves gets its badge as the main action, and our own file moves under More options. Everyone else sees the badge under Mobile apps. Nothing is said about a store an app is not in.
- **Badge:** Google's own picture, unchanged, at least 28px high with a quarter of its height clear around it. Arabic pages use the English badge with «احصل عليه من Google Play» under it, because Google's public Arabic file still has the old logo, which its rules forbid. The current Arabic file is in Google's partner marketing hub, after accepting its agreement (an owner item).

### 14.2 Open in app (Android phones, videos site)

**Status: built, open for review ([AlUmmahNow#3076](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3076)).** The bar goes under the video, in the page ([APPUPD-D18](decisions.md#appupd-d18-open-in-app-goes-under-the-video)). Design with pictures: Lawh page `al-ummah-now/open-in-app`.

A visitor on an Android phone gets one small bar on the videos site: the app's icon and name, **Open in app** («افتح في التطبيق») and a close button. The button opens the same page in the Viewer app, or its Google Play page when the app isn't installed. The site can't tell which it will be, so the bar never says the app is or isn't installed.

#### Where it shows

| Page | Address given to the app | Notes |
|---|---|---|
| Video | `/{lang}/video/{id}?t={seconds}` | The app starts at `t` (`linkRoute` → `Routes.watch`). Built from the id, so the older `/video?vid=` address works too. In a playlist (`?list=`) the app opens the video alone: `linkRoute` drops the list |
| Short | `/{lang}/shorts/{id}` | The app starts a Short from the beginning (`linkRoute` ignores `t`) |
| Live | `/{lang}/live/{id}` | Joins the stream; no time |
| Playlist, post | `/{lang}/playlist/{id}`, `/{lang}/post/{id}` | |
| Channel | `/{lang}/@{handle}` | Only a channel with a handle: the manifest does not claim `/channels/{id}`, `/c/` or `/u/` |

Every condition must hold:

1. `storeListings(brand, environment)` has the Viewer on Google Play. This gives the per-brand rule and the production-only rule ([§14.1](#141-apps-in-public-stores)). The package name and Play address come from the same listing.
2. The user agent has both `Android` and `Mobile`, and is no TV or crawler. Tablets, TVs and computers get nothing.
3. The page is one of the six above, and the content is available (not on not found, removed or private pages).
4. The visitor has not closed it (below).

Never shown: in embeds (`EmbedDocument` does not render the bar), in the installed web app (`@media (display-mode: standalone)` hides it before first paint), or in a tab our own app opened (`document.referrer` starts with `android-app://` and the brand's package; an inline script marks `<html>` before first paint). The Viewer has no web views today, only Custom Tabs.

#### Placement

Decided: **in the page, not floating.**

- Video, live: directly under the player, above the title.
- Short: a row of its own between the player and the tab bar.
- Channel: last in the channel header, above the tabs. Playlist: under the playlist's header. Post: under the post, above its comments.

It cannot cover the player, its controls, the consent banner (fixed, `z-60`) or the tab bar, and it scrolls away with the page. In full screen only the player shows.

**Shorts.** The design had the bar after a small scroll. Since [AlUmmahNow#3069](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3069) a Short fills the phone and its page does not scroll, so the bar is a row under the player and covers nothing: the player is shorter by that row until the bar is closed. It is left out with the phone on its side, where there is no height to give away, and while the privacy message is open, which stands in the same place. The bar stays mounted from one Short to the next and its address follows the page.

Not chosen: docked above the tab bar, where it would cover the end of the page and have to wait for the consent banner.

**No shift.** The server decides, from the request's user agent and cookies, and puts the bar in the first HTML with its final height (at least 56 px, more with larger text). It is never added after load. Pressing Close removes it and the page moves up, as the visitor asked.

#### Closing

Close writes a cookie `aun_open_in_app=closed` for **90 days**, `Path=/; SameSite=Lax; Secure`. A cookie, not `localStorage`, so the server leaves the bar out and nothing flashes. It stores only that the visitor closed the bar, so it needs no consent, and it is added to the cookie list. With cookies blocked the bar is hidden for that page view only. Pressing Open in app does not hide the bar.

#### The link

A plain `<a>` whose address is complete in the server HTML, so it works before scripts load:

```text
intent://{web host}/{lang}/video/{id}?t=83#Intent;scheme=https;package={Viewer package};S.browser_fallback_url={encoded Google Play page, same language};end
```

- On press, the handler sets `t` to the player's current second (video only, from 1 second) and pauses the page's player so two sounds don't play. It never starts the navigation itself: Chrome needs the visitor's press.
- Values are percent-encoded; ids and handles are checked with the site's own validators first.
- If the page is still visible 1.5 seconds after a press, a line appears in the bar: "Didn't open? Get it on Google Play" («لم يُفتح؟ احصل عليه من Google Play»), a normal link. This covers a browser that ignores the address or a visitor who pressed Cancel.
- **App Links are not a condition for the button.** An intent that names its package skips Android's domain filter (AOSP `CrossProfileIntentResolverEngine`: the filter runs only when `pkgName == null`). `assetlinks.json` is what makes links pressed in *other* apps open the Viewer. The production files list the Viewer's fingerprints (AlUmmahNow#2610).

#### Per browser

| Browser | App installed | Not installed | Basis |
|---|---|---|---|
| Chrome | Opens the app | Play page | [Chrome documentation](https://developer.chrome.com/docs/android/intents). A private tab may ask first |
| Firefox 124+ | May ask, then opens the app | Play page | Fallback fixed in [bug 1859052](https://bugzilla.mozilla.org/show_bug.cgi?id=1859052). Cancel stays on the page ([bug 1882137](https://bugzilla.mozilla.org/show_bug.cgi?id=1882137), open) |
| Telegram's browser | Tries the app first | Play page inside Telegram | Telegram's source, `BotWebViewContainer.shouldOverrideUrlLoading` |
| Samsung Internet | Expected as Chrome | Expected as Chrome | **Not confirmed**: no current Samsung documentation found |
| WhatsApp | Follows the browser it opens links in | Same | **Not confirmed** |
| Facebook, Instagram | May open, or nothing happens | May do nothing | **Undocumented**, and reports disagree. The "Didn't open?" line is the way out |

`navigator.getInstalledRelatedApps()` could tell in Chrome whether the app is installed, but needs a change in the app and the manifest and works in few browsers. Not used.

#### Look and accessibility

- The site's own tokens and `b b-primary` button, so it follows every theme and light or dark. Icon and name from the brand.
- A `<section>` with a label ("Al Ummah Now: Android app"). It takes no focus and announces nothing on load. Reading order: name, Open in app, Close. Close is labelled "Hide this" («إخفاء»).
- Both targets are at least 44 × 44 px. Mirrored in Arabic. Below 360 px wide the name is hidden visually and stays for screen readers. With larger text the button wraps under the name; nothing is cut.
- No animation, so reduced motion needs nothing special.

#### iPhone, later

The same component with the App Store listing from `storeListings`, once `brand.stores.appStore.viewer` is set. Apple's own banner (`apple-itunes-app`) works in Safari only and sits above the page. Decide between them then. Nothing is shown on iPhone now.

#### Test plan

- **Unit:** the condition table (brand without a listing, QA and stage, tablet, TV, desktop, crawler, closed cookie, each page type); the address builder (Arabic handle, `t`, encoding, hostile ids).
- **Component:** en and ar, press sets `t` and pauses, close writes the cookie, the "Didn't open?" line appears only while the page stays visible.
- **Browser tests** (`apps/web/e2e/themes/open-in-app.spec.ts`: Android phone profile, the build served as production against a mock API): in the server HTML; layout shift 0; player and bar never overlap at 320, 360 and 412 px, portrait and landscape, with the consent banner; closed stays closed after reload; absent in embeds, the installed web app, tablet and desktop; axe in both languages and modes; 200% text.
- **Real phones, before release (not done yet):** Chrome, Samsung Internet, Firefox, and the browsers inside WhatsApp, Telegram, Facebook and Instagram, each with and without the app, in both languages. This fills the "not confirmed" rows. QA has no store listing, so use the test brand's build or a local page with the same address form.

#### Release check

**Not built.** Protection against a later regression; the production files are correct today. In `scripts/release/smoke.ts`, for production only, one new check on `web`: for each app `storeListings` puts on Google Play, `GET {web}/.well-known/assetlinks.json` must answer 200 without a redirect, as `application/json`, with a statement for that app's package that has `delegate_permission/common.handle_all_urls` and the Play signing certificate's SHA-256. That fingerprint is public and is kept beside the app's ID in the registry, so losing just that one is caught too. The existing `check` wrapper already proves which version answered (`withReleaseCheck` wraps this path in `worker.ts`).

The file's content is an admin setting, not part of the release, so the failure text names videos admin → Mobile apps. `short-links-smoke.ts` reads the short link host's file the same way but only warns: its failures roll the Worker back, which would not repair a setting.

## Owner decisions

Owner items (not decisions):

- **APPUPD-D11: K5–K8 and K10.** Provide the certificates and store items in [§9](#9-owner-items-keys-and-certificates) when ready; none blocks self-update. K1–K4 and K-R are done (2026-11-24).

Decided 2026-12-31:

- **APPUPD-D18: "Open in app" goes under the video.** **Decided by the owner (2026-12-31):** the bar for Android phones stands in the page under the video, not fixed at the bottom of the screen ([§14.2](#142-open-in-app-android-phones-videos-site)).

Decided 2026-12-23:

- **APPUPD-D17: Studio for Mac through the Mac App Store.** **Decided by the owner (2026-12-23):** Studio for Mac ships through the Mac App Store and TestFlight, like the viewer for Mac. The earlier plan (a Developer ID download that updates itself with Sparkle) is dropped, because an app from the Mac App Store may not update itself (guideline 2.4.5(vii)). Built in [AlUmmahNowApple#244](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/244), first uploaded with `v0.1.25`.

Decided 2026-12-02:

- **APPUPD-D15: download links across www, videos, and Studio; default off; mobile vs desktop; per-platform toggles.** **Decided verbatim by the owner (2026-12-02):** `"WWW, VIDEOS should have them, STUDIO page should mention STUDIO, on mobile MENTION mobile apps, but this is a feature disabled in admin until we publish such apps"`.
- **APPUPD-D16: unsigned never means preview.** **Decided verbatim by the owner (2026-12-02):** `"NOT SIGNED DOESNT MEAN PREVIEW"`. Channel tags come only from pre-release/version flags; OS signing stays a separate help note on unsigned installers (`!osSigned`).

Decided (all settled 2026-11-24):

- **APPUPD-D14: self-update goes ahead with our own keys.** **Decided by the owner (2026-11-24):** update keys made for all four repos; desktop self-update doesn't wait for operating-system code-signing certificates ([§9](#9-owner-items-keys-and-certificates)).
- **APPUPD-D13: don't wait for the signing keys.** **Decided by the owner (2026-11-24).** Until a repo's root key exists, a new version shows a notice with one fixed link to the official download page, and the app downloads and installs nothing. The forced update works the same way. The link is compiled into the app and never comes from the network; once a build knows a root key it takes only signed data ([§5.5](#55-before-a-repo-has-its-signing-keys), [§4.1.1](#411-the-no-keys-answer-action-notice)).
- **APPUPD-D1: turn `appUpdates` on when the first app ships the check?** **Decided (a) by the owner (2026-11-24): yes.** The switch goes on in QA and production as soon as the first app release with the update check is out; until then it stays off.
- **APPUPD-D5: "Install updates automatically" default.** **Decided (a) by the owner (2026-11-24): on.** Desktop apps download updates in the background and install them when the app closes, never restarting on their own; the user's own choice in Settings → Updates always wins; admins change the default with `updates.autoInstallDefault`.
- **APPUPD-D2: primary Windows (and Tools macOS) download.** **Decided (a)**, routine (2026-11-23; macOS changed 2026-11-24): Velopack `Setup.exe` (Windows) is the main download and the MSI stays for managed installs. On macOS the `.dmg` holds the Velopack app, so dragging it to Applications is enough to update itself; there is no `.pkg`, because it installs as root and every update would then ask for an administrator. All are direct downloads on GitHub Releases, as the owner set on 2026-11-10; only the Velopack installers let the app update itself without admin rights.
- **APPUPD-D3: where update files live.** **Decided (a)** by the owner's earlier answer (2026-11-10, native apps distribution): direct downloads live on GitHub Releases. Moving later takes one release that adds the new host to the apps' host list first.
- **APPUPD-D4: signing keys.** **Decided (a)**, routine security design (2026-11-23): per repo, an offline root key (K-R) and a CI release key (K1–K4). Generating and holding the root keys is an owner item (K-R).
- **APPUPD-D6: check interval.** **Decided: 6 hours**, routine (2026-11-23); admins change it with `updates.checkHours` (1–48).
- **APPUPD-D7: beta channel.** **Decided (a)**, routine (2026-11-23): beta builds are told about the newest of beta and stable.
- **APPUPD-D8: sideloaded Android APK.** **Decided (a)**, routine (2026-11-23): the sideloaded APK gets a bar with a link to the fixed releases page (for a signed release once the repo has keys); no in-app installer and no `REQUEST_INSTALL_PACKAGES`.
- **APPUPD-D9: Linux.** **Decided (a)**, routine (2026-11-23): Linux builds get the notice and a download link; a self-updating AppImage only if Linux users ask.
- **APPUPD-D10: release notes.** **Decided (a)**, routine (2026-11-23): CI takes English and Arabic notes from each repo's store notes files and fails the release without them; admins can override per version.
- **APPUPD-D12: super-admin-only editing of the minimum version** **Decided (a)** by issue AlUmmahNow#1434, which lists super admins as the editors (2026-11-23).

## Build status

| Story | PR | State |
|---|---|---|
| Spec | AlUmmahNowWiki#212 | merged `331892d` |
| APPUPD-1 versions, tags, signed manifests | AlUmmahNow#1783 | merged `59e88af` |
| APPUPD-2 `appUpdates` switch, release index | AlUmmahNow#1797 | merged `e7396a1` |
| APPUPD-3 update answer in `GET /api/v1/app-config` | AlUmmahNow#1806 | merged `78c0f80` |
| APPUPD-4 release tool `scripts/app-release/app-release.mjs` | AlUmmahNow#1811 | merged `192d89f` |
| APPUPD-5 Core `aun-updates` + `UpdateChecker` | AlUmmahNowCore#54 | merged `d37b920`, released in Core `v0.4.0-rc.5` |
| APPUPD-12 no-keys notice on the server: `action: notice`, no way back once a root key exists, drafts retried, the minimum counts published releases | AlUmmahNow#1969, #1975 | merged |
| APPUPD-13 root keys in api-videos (`UPDATE_ROOT_KEYS`, every environment) and the `update-keys` release of each repo | AlUmmahNow#1971 + app repos | merged; the four key lists (serial 1) are published |
| APPUPD-5b root-key gate in Core | AlUmmahNowCore#62 | merged, released in Core `v0.4.0-rc.7` |
| APPUPD-6 admin Releases tab, super-admin editing | AlUmmahNow#1860 | merged, released in `v2026.11.25.2` |
| APPUPD-7 Tools (notice, forced screen, Settings → Updates, root key, staging rules) | AlUmmahNowTools#76 | merged `6d01bdc` |
| APPUPD-7b Tools packages, signing job, N to N+1 update test | AlUmmahNowTools#81, #82 | merged and released; the [real update test](https://github.com/Al-Ummah-Now/AlUmmahNowTools/actions/runs/52891172256) passed on 2026-12-30: on Windows and macOS, the published `v2026.12.29.2` updated itself to `v2026.12.30` |
| APPUPD-8 Desktop | AlUmmahNowDesktop | in progress (Desktop agent, against §4.1.1) |
| APPUPD-10 Apple: plan; A1 the check | AlUmmahNowApple#103, #104 | plan and A1 merged (nothing calls the check yet). A2 the notice and A3 the admin manifests follow. The Sparkle step is dropped ([APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)) |
| APPUPD-9 Android | — | planned; the same §4.1.1 contract |
| APPUPD-11 per-app docs | — | planned |
| APPUPD-14 Public app download pages, `GET /api/v1/app-config/downloads`, `appDownloads` switch, per-platform Releases visibility, and `osSigned` manifest producer | [AlUmmahNow#2247](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2247), [AlUmmahNowUI#169](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/169), [AlUmmahNowTools#141](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/141) | open for review |
| APPUPD-14 Google Play link of the Android viewer ([§14.1](#141-apps-in-public-stores)) | [AlUmmahNow#3052](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3052), [AlUmmahNowUI#208](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/208) | open for review |
| APPUPD-14 Open in app on Android phones ([§14.2](#142-open-in-app-android-phones-videos-site)) | [AlUmmahNow#3076](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3076) | open for review; real-phone checks and the release check are still to do |

**Order before the switch goes on**: APPUPD-12 → the key lists published → APPUPD-13 → APPUPD-6 (super-admin gate) → the first signed release of an app with the check → `appUpdates` on in QA, then production.

## Tools update controls

Tools Settings always shows Updates, including the running version and the last successful check in local time with its time zone. Check for updates uses the scheduled checker and limits repeat requests. Turning Automatic updates off leaves checks and optional notices on and requires an explicit Update now before downloading. Required updates continue through the forced-update flow. Settings reports download progress and verification, network, server, or storage errors. Restart now waits for running import steps. Pause all and restart saves the queue and waits for the steps to stop before restarting. The forced screen offers the same action, through the same code ([Tools PR #210](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/210)). [Tools PR #122](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/122)
