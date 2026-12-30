[← Home](../README.md)

# AlUmmahNowApple

[Repository](https://github.com/Al-Ummah-Now/AlUmmahNowApple) · default branch `main`

## Purpose

Native viewer and Studio apps for iOS, iPadOS, tvOS and macOS. The product spec is the [native apps epics](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/native-apps/EPICS.md).

## Tech stack

Swift and SwiftUI, AppKit on macOS where needed, XcodeGen, SwiftLint, XCTest and XCUITest.

CI and releases use the `xcode-27` runner. The default is Xcode 27.1. Simulator tests and store screenshots use 27.2. Deployment targets are iOS/tvOS 17 and macOS 14.

## Layout

| Path | What it is |
|---|---|
| [`Apps`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Apps) | Thin app targets: ViewerIOS, ViewerClip, ViewerMac, ViewerTV, StudioIOS, StudioMac, AdminIOS, AdminMac |
| [`Packages/AUNCoreBridge`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNCoreBridge) | Models, protocols, temporary native services |
| [`Packages/AUNCoreKit`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNCoreKit) | Adapters to the Rust core for sign-in and search |
| [`Packages/AUNDesign`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNDesign) | Fanous tokens that follow the admin-set site theme, strings, components |
| [`Packages/AUNPlayer`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNPlayer) | AVKit wrapper |
| [`Packages/AUNFeatures`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNFeatures) | Viewer screens |
| [`Packages/AUNStudio`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNStudio) | Studio engines and screens |
| [`Packages/AUNWidgetParts`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNWidgetParts) | Shared widget components |
| [`Packages/AUNStudioWidgets`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/Packages/AUNStudioWidgets) | Studio widgets |
| [`UITests`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main/UITests) | XCUITest |

## Run and test locally

```sh
brew install xcodegen
make generate
open AlUmmahNow.xcworkspace
make lint
make test-ios        # or test-ipad, test-tvos, test-mac
make build-all
```

## Deployment

[`ci.yml`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/.github/workflows/ci.yml) runs on PRs and pushes to `main` and builds unsigned.

[`release.yml`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/.github/workflows/release.yml) runs on a `vX.Y.Z` tag on a commit on `main`. It builds the viewer (iPhone and iPad, Apple TV, Mac) and Studio (iPhone and iPad, Mac), each in a production and a QA configuration, and uploads them to App Store Connect for TestFlight. Studio for Mac ships through the Mac App Store like the others (since 2026-12-23). The GitHub release carries what's new and no files. CI never submits an app for review.

Without the Apple inputs it builds unsigned artifacts only, so the pipeline is still proven. A manual run builds the same matrix from any branch and never releases. See [RELEASING](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/RELEASING.md) and [OWNER_INPUTS](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/OWNER_INPUTS.md).

[`launch.yml`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/.github/workflows/launch.yml) checks that optimised apps open. [`qa-reads.yml`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/.github/workflows/qa-reads.yml) and [`creative-assets.yml`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/.github/workflows/creative-assets.yml) run on request for QA reads and App Store artwork.

Debug and QA builds use the QA API. Release builds use production.

## Key docs

[PLAN](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/PLAN.md) · [RELEASING](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/RELEASING.md) · [Site themes](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/design/SITE-THEMES.md) · [OWNER_INPUTS](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/OWNER_INPUTS.md) · [CLAUDE.md](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/CLAUDE.md) · [SECURITY.md](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/SECURITY.md)

## Owners and contacts

No individual owners are named. Security reports go through private vulnerability reporting.

## Current state (2026-12-30)

The workspace has viewers for iPhone, iPad, Mac and Apple TV, Studio for iPhone, iPad and Mac, an App Clip and staff Admin apps. Studio has widgets, caption versions, channel teams and collaboration invitations.

The [`v0.1.38` release run](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/52660483139) passed and sent the viewers and Studio to TestFlight. The GitHub release has no app downloads. The December 23 snapshot recorded version 0.1.25 as pending review for the viewers. The current review status and any Studio submission are **Unverified**. The workflow does not submit apps for review.

Default branch CI on [`main`](https://github.com/Al-Ummah-Now/AlUmmahNowApple/tree/main) at `ad8fe286`: [CI failed](https://github.com/Al-Ummah-Now/AlUmmahNowApple/actions/runs/52666734653) on a later commit than the TestFlight build. The launch check passed.

Latest [GitHub release](https://github.com/Al-Ummah-Now/AlUmmahNowApple/releases/tag/v0.1.38) is `v0.1.38`.

## Snapshot from 2026-11-12

The Studio MVP shipped for iPhone, iPad and Mac, and the apps now follow the admin-set site theme. No GitHub release has been cut yet.

Shipped since 2026-11-09:

- Site theme: the apps draw in the theme an admin sets for the whole site, Fawanees by default; light and dark stay each person's choice ([#13](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/13), [#14](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/14)).
- Studio sign-in through `aun-auth`, several accounts and a channel picker ([#16](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/16)).
- Single and batch upload, resumable and in the background, with set-for-all values ([#17](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/17)).
- Manage videos, bulk edit, soft delete and restore, analytics ([#18](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/18)).
- Release pipeline: notarized Mac downloads (replaced by the Mac App Store on 2026-12-23) and TestFlight on a tag ([#19](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/19)).
- Parity with web, Android and Desktop: analytics chart value-axis rules, plan refusals, account states, playlist names, pickers ([#25](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/25)).
- In review: hidden when off. Studio reads `GET /api/me/features`; Upload, Bulk schedule and Analytics disappear when they're off, and the "by invitation" and "ask an admin" texts are gone ([#56](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/56)).

Open issues (9), no open PRs. They include the Arabic plural for videos ([#26](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/26)), playlist playback in the viewer ([#24](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/24)), live search in the viewers ([#15](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/15)), later viewer and Studio stories ([#9](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/9), [#10](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/10)), real-device checks ([#8](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/8)), the remaining interim seams ([#7](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/7)), sign-in and upload follow-ups such as the tvOS device flow ([#6](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/6)) and the release pipeline ([#5](https://github.com/Al-Ummah-Now/AlUmmahNowApple/issues/5), still open although Studio's pipeline merged).

## Epics for this repo

17 epics name this repo. The full list, including epics owned by other repos, is in [Epics](../epics/README.md).

| Epic | Status |
|---|---|
| [Epic 10: Fanous design system](../epics/E10-fanous-design-system.md) | in progress |
| [Epic 11: Shared core in Rust (`aun-core`) + per-platform app layers](../epics/E11-aun-core.md) | in progress |
| [Epic 12: Viewer mobile apps (iOS / iPadOS / Android)](../epics/E12-viewer-mobile.md) | in progress |
| [Epic 13: Native players](../epics/E13-native-players.md) | in progress |
| [Epic 14: Offline & Listen mode (incl. CarPlay / Android Auto)](../epics/E14-offline-listen.md) | planned |
| [Epic 15: TV apps](../epics/E15-tv-apps.md) | in progress |
| [Epic 16: Desktop viewer (Windows, macOS, Linux)](../epics/E16-desktop-viewer.md) | in progress |
| [Epic 17: Live in apps (watch, chat, premieres, reminders)](../epics/E17-live-in-apps.md) | planned |
| [Epic 18: Studio mobile (iOS / iPadOS / Android)](../epics/E18-studio-mobile.md) | in progress |
| [Epic 19: Studio desktop (Windows, macOS, Linux)](../epics/E19-studio-desktop.md) | in progress |
| [Epic 20: System parental controls](../epics/E20-system-parental-controls.md) | planned |
| [Epic 21: Islamic experience layer](../epics/E21-islamic-experience.md) | planned |
| [Epic 22: Notifications, sharing, App Clips & event calendar](../epics/E22-notifications-sharing-events.md) | in progress |
| [Epic 23: Release engineering & store compliance](../epics/E23-release-engineering.md) | in progress |
| [Epic 24: Creator support & premium](../epics/E24-creator-support-premium.md) | deferred |
| [Epic 30: Studio media engine (`aun-media`, Rust)](../epics/E30-aun-media.md) | in progress |
| [Themes: Lantern, Zujaj, Nahas, Fawanees, and the theme builder](../epics/AUN-THEMES-themes.md) | in progress |

### Viewer account identity

On iPhone, iPad and Mac, the account button opens the account sheet. Its **Acting as** row shows who you act as: your name with a **Personal** tag, or a managed channel. Open the row to see the **Act as** list (your personal profile and every channel you manage) and choose one. This row is the only place to choose the identity. The comment, reply, live chat and post inputs show the acting identity's avatar beside the field, with an accessible name such as "Acting as Al Ummah Now", and have no picker of their own. The viewer stores the selected channel with the signed-in account and checks channel access when restoring the session. The Apple TV viewer has no sign-in.

The account sheet also lists **Your channels** (قنواتك), the channels you own, and **Channels you manage** (القنوات التي تديرها), the ones you have a role on. Choosing a channel there opens its page in the app and does not change who you act as. The groups are hidden when there is nothing to list.

The profile-photo change reads the personal avatar from the authenticated videos API profile. Channel choices use the avatar in the channel access list. The viewer sends the selected channel in the `channelId` request header. A comment or reply uses the selected author's name and avatar. Switching back to that author exposes Edit and Delete. To publish a community post, select a channel with post management access, open its Posts tab and choose New post. Existing posts on that channel have Edit and Delete in their menus.

Implementation: [acting identity](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/169) (merged 2026-12-20), which also carries the profile photo. The separate [profile photo PR](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/168) was closed as superseded.
