[← Home](../README.md)

# Release process

**There are no hand deploys.** Stage and production are released only by CI. If CI blocks a release, fix CI in a pull request.

| Repo | QA | Production trigger |
|---|---|---|
| [AlUmmahNow](../repos/AlUmmahNow.md) | Push to `main` | `vYYYY.MM.DD[.N]` tag on `main` |
| [AlUmmahNowUI](../repos/AlUmmahNowUI.md) | Push to `main` | `vYYYY.MM.DD[.N]` tag on `main` |
| [AlUmmahNowCMS](../repos/AlUmmahNowCMS.md) | Push to `main` | `vYYYY.MM.DD[.N]` tag on `main` |
| [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) | Push to `main` | Every merge to `main`; each production release gets a `vYYYY.MM.DD[.N]` GitHub release as its record |
| [openauth](../repos/openauth.md) | Not applicable | Merge to `master` publishes to GitHub Packages once `test` and `format` pass on that commit and a published file changed; the version comes from git tags and the commits, never a pushed commit ([openauth#27](https://github.com/Al-Ummah-Now/openauth/pull/27), [openauth#59](https://github.com/Al-Ummah-Now/openauth/pull/59)) |
| [AlUmmahNowCore](../repos/AlUmmahNowCore.md) | Not applicable | `vX.Y.Z` (or `vX.Y.Z-rc.N` pre-release) tag on `main`, matching `Cargo.toml`, publishes the AAR, NuGet, XCFramework and a SwiftPM tag |
| [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md) | QA build flavour | `vYYYY.MM.DD[.N]` tag on `main`, pushed daily by CI when main is new and green ([below](#desktop-and-android-daily-tags)): Studio APKs and AAB on a full GitHub release marked latest (the production APK is signed with the upload key; not a pre-release, [Android#96](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/96)); the apps go to Play internal testing, and the viewer and Studio then move to their closed tests ([Android#185](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/185)) |
| [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md) | QA default for local, dev and CI builds only; every release tag builds production ([Desktop#127](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/127)). A hand-pushed `vX.Y.Z-preview.N` tag publishes a pre-release, for a build someone wants tested first | `vX.Y.Z` tag on `main`, pushed daily by CI when main is new and green, patch bumped ([below](#desktop-and-android-daily-tags)): published at once as the Latest release (MSI, setup, portable zip, `.deb`, Flatpak, Tizen, signed `app-release.json` on the stable channel) ([Desktop#128](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/128)) |
| [AlUmmahNowApple](../repos/AlUmmahNowApple.md) | QA build | `vX.Y.Z` tag on `main`: the viewer (iPhone, iPad, Apple TV, Mac) and Studio (iPhone, iPad, Mac) go to App Store Connect for TestFlight, production and QA builds. The GitHub release carries what's new and no files. Studio for Mac ships through the Mac App Store since 2026-12-23 ([Apple#244](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/244)). Submitting for App Review is never automatic |
| [AlUmmahNowTools](../repos/AlUmmahNowTools.md) | One build; the app picks QA, stage or production at sign-in | `vYYYY.MM.DD[.N]` tag on `master`: tests, Windows `.msi`/`.zip`, macOS `.dmg` (arm64, x64), Linux `.deb`/`.tar.gz`, each installed and launched, then a published GitHub release ([Tools#56](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/56); [below](#alummahnowtools)) |

## AlUmmahNow, www and CMS: tag releases

Merging to `main` deploys QA only. Production moves only when someone pushes a release tag.

```sh
git fetch origin --tags
TAG=$(pnpm -s release:tag next)    # monorepo: today's US Eastern date, next free number
git tag -a "$TAG" origin/main -m "Release $TAG"
git push origin "$TAG"
```

Tags are `vYYYY.MM.DD`, and a later release the same day is `vYYYY.MM.DD.N` with N from 2 (for example `v2026.11.12.9`). **The date is the US Eastern date (America/New_York), never UTC** (owner, 2026-11-12): at 20:58 ET on 12 November, which is 01:58 UTC on 13 November, the next tag is `v2026.11.12.10`, not `v2026.11.13`. In the monorepo, `pnpm release:tag next` prints the next free tag ([#1104](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1104)); the same date rule applies to the www and CMS tags. In the monorepo, tag a commit only after its `deploy.yml` run and QA deploy are green. Releases are cut from green `main` often, several a day.

```mermaid
flowchart LR
    tag["Tag on main"] --> check{"Valid name,<br/>commit on main?"}
    check -- "No" --> refused["Refused"]
    check -- "Yes" --> build["Build once"]
    check -- "Yes" --> local["Local E2E<br/>(tagged commit)"]
    build --> stage["Stage: migrate, deploy,<br/>smoke, media, translations, seed"]
    stage --> e2e["Stage E2E<br/>(deployed specs)"]
    stage --> secrets["Secrets check<br/>stage + production"]
    e2e --> zero["Production:<br/>candidate at 0%,<br/>smoke through override"]
    local --> zero
    secrets --> zero
    zero --> full["100%, smoke, translations,<br/>media, signed-in check"]
    full -- "Failure" --> rollback["Automatic rollback"]
    full --> dry["Rollback dry run"]
```

### The monorepo's release gates

Production waits for all of these ([`release.yml`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/.github/workflows/release.yml)):

- **Stage** deploy, migrations and smoke.
- **Stage E2E:** the release suite's deployed specs on stage.
- **Local E2E:** every spec placed `local`, on the tagged commit, each job on its own local stack ([#1050](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1050)). See [Testing and E2E](testing.md).
- **Secrets checks** of stage and production: every worker has its required secrets and no test-only secret is in production. Names only, never values.

Load and timing specs (`@load`) run in releases but never block one ([#952](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/952)). Encode-waiting specs run in a parallel `encode` part of stage E2E under a 2-slot lock, capped at 10 Bunny uploads (about 8 per release), and a slow third-party encode skips rather than fails ([#1061](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1061)).

The repository variable `RELEASE_SKIP_STAGE_E2E` is an emergency override: while it is `true`, a failed stage E2E doesn't block production. Everything else still gates. Use it only with the owner's OK and unset it afterwards ([#690](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/690)).

### What else a release does

- **Media.** Stage and production deploy the `apps/media` Worker and transcoder container after the other apps, run a media smoke, and roll the media Worker back if it fails. The media CDN settings are applied as code. See [Video delivery](video-delivery.md).
- **Durable Object migrations.** CI checks the latest applied migration tag separately for each stage and production Worker. Pending migrations may only add classes. After the other candidates pass smoke at 0%, CI deploys the affected Worker and its migration together, then smokes the combined release before promoting the remaining Workers. Later releases with the same tag use the normal gradual path. Cloudflare blocks rollback across the migration, so fix that Worker forward if needed. Keep future class additions separate from the code that starts using them when possible. [Cloudflare deployment guidance](https://developers.cloudflare.com/workers/versions-and-deployments/gradual-deployments/with-durable-objects/#durable-object-class-lifecycle-changes)
- **Queue consumers** are registered by a script, because promoting a version never registers them.
- **Cost monitor** is deployed to stage and production.
- **Translation store sync.** Every deploy (QA, stage and production) syncs the stored translations with the repo, then checks them. Repo text wins for every key an admin hasn't edited; admin-edited keys (listed as `overrides`) are kept; removed keys are dropped; missing files are seeded ([#999](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/999), [#1005](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1005)).
- **Production signed-in check** with throwaway test accounts, which are then deleted. A check that production holds no test data follows ([#527](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/527), [#565](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/565)).
- **Rollback dry run** after every production promote: it resolves each worker's rollback target without moving traffic ([#692](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/692)).
- **Skew protection.** Pages open during a deploy keep working: they can reach the old version ([#583](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/583), [#620](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/620)).

### Rules

- Running `release.yml` by hand on `main` releases to **stage only**. It never touches production.
- **Never move or delete a tag.** To retry after a transient failure (a flaky Cloudflare call, a cold preview URL, a third-party outage), **re-run that tag's workflow run**, or only its failed jobs. A real failure is fixed on `main` and released with a new tag.
- Releases queue one at a time. GitHub keeps only the newest pending run, so if two tags are pushed while a release is running, only the later one is released.
- To undo a release, run `rollback.yml`, fix forward on `main`, and tag again.
- Database migrations are expand-only and run before new code takes traffic.

Sources: [monorepo deploy rules](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/CLAUDE.md#deploy-rules), [release pipeline spec](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/release-pipeline/SPEC.md), [`release.yml`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/.github/workflows/release.yml).

Between releases, the monorepo's PR checks include Local E2E; nothing tests the deployed QA on a pull request. After each release tag the legacy QA suite runs once, as its own run ([#1190](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1190)).

### www and CMS

[AlUmmahNowUI](../repos/AlUmmahNowUI.md) and [AlUmmahNowCMS](../repos/AlUmmahNowCMS.md) follow the same tag rule and the same stage → production shape. Their release waits until the new candidate answers three times in a row before the smoke runs ([UI#28](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/28), [CMS#49](https://github.com/Al-Ummah-Now/AlUmmahNowCMS/pull/49)), and www retries a versions deploy while Cloudflare can't yet see the uploaded version ([UI#16](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/16)).

## AlUmmahNowAuth: release on merge

A push to `main` deploys QA and runs there the specs stage leaves out; PRs deploy nothing. **Every merge to `main`** runs `release.yml`: build once, stage, smoke and E2E on stage, then production through the same 0% → smoke → 100% promotion, with automatic rollback.

A failed stage job stops the release and leaves production untouched.

The audit consumer has no gradual rollout and is left out of `rollback.yml` on purpose. Details are in [the auth release notes](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/release-pipeline.md).

**The record.** After a successful production promote, the run creates a `vYYYY.MM.DD[.N]` GitHub release (US Eastern date) on that commit: the pull requests since the last record, the openauth version, new migrations, the worker versions and the rollback link ([Auth#491](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/491)). The newest record is what production runs, unless someone rolled back since. A superseded or rolled-back run records nothing. The tag is a record, not a trigger: never push one by hand. Auth keeps releasing on every merge ([AUTH-R6](../epics/AUTH-R6-auth-release.md), AR6-D2).

Every released Auth commit also publishes a **local-stack bundle** (the prebuilt auth, profile and admin workers, configs and migrations) on a `local-stack-<sha>` prerelease, which the monorepo's local E2E stack runs ([Auth#323](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/323), [Auth#324](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/324)). QA deploys are serialised with a waiting lock rather than a concurrency group ([Auth#306](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/306)).

## Libraries and native apps

Each repo's page describes its pipeline. The common rule is that nothing goes to a package registry or app store by hand.

### Native previews and packages

**Routine native releases are full releases pointing at production** (owner, 2026-12-03: "NOT SIGNED DOESNT MEAN
PREVIEW"). Unsigned or CI-signed packages are still full releases: a normal GitHub release, marked latest. Every
release tag, preview or full, builds production packages; QA is the default only for local, dev and CI builds
(`AUN_ENV=qa` picks QA in a Desktop build, and the Android release carries a separate `-qa.apk`). A pre-release tag
is only for a build someone explicitly wants tested first.

- **Desktop.** A version tag runs the package build, for production. A full version (`vX.Y.Z`, the routine kind, pushed daily) is published at once as the Latest release, no draft; stable installs are offered it, and installed previews update to it too (their beta channel takes the newer of beta and stable) ([Desktop#128](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/128)). A version with a preview suffix, pushed by hand, publishes a GitHub prerelease. Every Windows exe must carry a per-monitor DPI-aware manifest, checked in CI and in the release ([Desktop#127](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/127)). No release is made until every package of both apps starts with a window: the Windows portable zip, MSI and setup on a 1920x1080 display at 150% scale, and the Linux `.deb` on Ubuntu 26.04 with a session bus. Before that gate, the Linux viewer `.deb` was never started, and it ended at start-up without `gstreamer1.0-gtk4`, which Ubuntu 24.04 lacks. The viewer `.deb` now needs Ubuntu 26.04 or Debian 13. A crash at start-up writes `%LOCALAPPDATA%\AlUmmahNow\logs\crash.log` (Studio: `AlUmmahNowStudio\logs`), next to `viewer.log` / `studio.log` ([Desktop#132](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/132)). The December 2 preview includes Windows, Linux and unsigned Tizen packages. Since [Desktop#123](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/123) a daily workflow tags it, full releases since [Desktop#128](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/128) ([below](#desktop-and-android-daily-tags)).
- **Android.** A dated version tag builds the Studio APK and AAB and publishes a full GitHub release marked latest, manifest channel `stable` ([Android#96](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/96)). Deployed QA tests gate publishing. Play internal testing and Amazon uploads depend on store configuration. The December 2 preview contains Studio packages. The default branch release workflow is tag-triggered. Since [Android#92](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/92) a daily workflow tags releases ([below](#desktop-and-android-daily-tags)).
- **Apple.** A version tag builds the apps. Signing and App Store Connect configuration are required for signed distribution and TestFlight. GitHub currently hosts the update verification keys. Public app packages are **Unverified**.
- **Core.** Version tags run the Rust and bindings release workflow. The latest release candidate is `v0.4.0-rc.14`.
- **openauth.** The `master` publishing workflow packages changes after CI. See [the publishing workflow](https://github.com/Al-Ummah-Now/openauth/blob/master/.github/workflows/publish-github.yml).
- **Wiki and organization profile.** The default branches publish the Markdown directly on GitHub.

### Desktop and Android: daily tags

Nobody tagged the native apps for three weeks after their first releases (Desktop `v0.1.0-preview.1` and Android
`v2026.11.11`, both 2026-11-11), so a scheduled workflow tags them. Every day at 03:00 America/New_York,
AlUmmahNowDesktop `daily-release.yml` and AlUmmahNowAndroid `daily-release.yml` (both "Daily release") check main's head:

- Main has commits since the last release tag, and every push run of that commit (CI on each platform, CodeQL)
  finished green. Otherwise nothing happens that day.
- Desktop's workflow names the next full release and its commit (log, notice, run summary), the patch bumped:
  `v0.1.0` → `v0.1.1`; after a hand-pushed `vX.Y.Z-preview.N`, `vX.Y.Z`. It pushes nothing: **the daily repo check
  pushes that tag** with `gh api repos/Al-Ummah-Now/AlUmmahNowDesktop/git/refs -f ref=refs/tags/<tag> -f sha=<sha>`
  ([Desktop#129](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/129)). `release.yml` publishes it at once as
  the Latest release, its signed manifest on the stable channel. Preview tags are pushed by hand only, for a build
  someone wants tested first. A failed release is fixed on main and released as the next patch.
- Android pushes the US Eastern date, `vYYYY.MM.DD`, or `.2`, `.3` when the day already has a tag.
- The tag runs each repo's `release.yml` exactly as a hand-pushed tag does: Desktop's `update-signing` signature
  and on-main check, Android's QA E2E gate.
- Actions → **Daily release** → Run workflow says which tag is next.

**There is no tagger app** (owner, 2026-12-03). A tag pushed with `GITHUB_TOKEN` starts no workflow, and the
**release tags** ruleset in both repos lets only the repository admin role create `v*`, so agents or the
orchestrator's daily check push the tags with `gh api …/git/refs`. Android's `daily-release.yml` still has the
app-token tag job, which only warns and tags nothing; its daily tag is pushed the same way. Anyone with the admin role
can tag by hand at any time ([Desktop docs/RELEASE.md](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/blob/main/docs/RELEASE.md#daily-release),
[Android docs/RELEASE.md](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/blob/main/docs/RELEASE.md#daily-release)).

### AlUmmahNowTools

The staff import app ([TOOLS-ADMIN](../epics/TOOLS-ADMIN-admin-import-tool.md) TA-15). Full steps: [docs/RELEASE.md](https://github.com/Al-Ummah-Now/AlUmmahNowTools/blob/master/docs/RELEASE.md).

1. `master` green, and `packaging/SERVER-REQUIREMENTS.md` lists every page in the release with the first videos release that serves it (the notes print it; a page works in an environment only once that environment runs that videos release).
2. `tag=v$(TZ=America/New_York date +%Y.%m.%d)` (`.2`, `.3`, … if taken); `git tag "$tag" origin/master && git push origin "$tag"`. Never move a tag; re-run a failed run instead.
3. The `Release` workflow refuses a tag that is not on `master`, runs the tests, builds and launches every package, then publishes the release with installers, `SHA256SUMS.txt`, the licences zip and the notes. The Tools app has update controls and the release includes a signed update manifest. The app checks for updates from its configured service. Availability in each environment is **Unverified**.

Signing secrets (optional; unsigned `*-unsigned.*` files and a notice without them): [store release checklist](store-release-checklist.md#alummahnowtools).

## Older instructions

Some older documents describe manual deploys or the `deploy-production` job in `deploy.yml`. That job is superseded and not used. Follow this page and the deploy rules linked above.
