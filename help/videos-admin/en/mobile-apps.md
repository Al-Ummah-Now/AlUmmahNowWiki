---
id: mobile-apps.page
kind: page
area: site
route: /mobile-apps
roles: [moderator, admin, super_admin]
title: "Mobile apps"
summary: "The Apple and Android values the native apps' store releases need from this site: links that open in the apps, passkeys in the apps, and app attestation. Where to find each value and what goes wrong without it."
tips:
  mobile-apps.apple: { anchor: apple, kind: card, text: "The Apple Team ID and the apps' bundle ids, the App Clip, and App Attest. They build the apple-app-site-association file." }
  mobile-apps.android: { anchor: android, kind: card, text: "Each Android package with its signing certificate fingerprints, and Play Integrity. They build the assetlinks.json file." }
  mobile-apps.enforce: { anchor: enforce, kind: card, text: "App sign-ins listed here must prove they are the genuine app with every comment, post and report." }
  mobile-apps.files: { anchor: files, kind: card, text: "The two files the videos site publishes from the Apple and Android values, as they are now." }
  mobile-apps.served: { anchor: served, kind: badge, text: "Served: the site publishes this file now. Not served: there is nothing to list in it yet." }
  mobile-apps.short-links: { anchor: short-links, kind: card, text: "The same two files on the short-link domain, for shared short links and App Clips or Instant Apps." }
  mobile-apps.play-integrity-key: { anchor: android-play-integrity-key, kind: card, text: "The JSON key the videos API signs in to Google with to check Play Integrity tokens. Only super admins set, test or remove it." }
  mobile-apps.play-integrity-key-status: { anchor: android-play-integrity-key, kind: badge, text: "Green: a key is in use. Grey: no key. Red: Google refused the key, or it can no longer be read; set it again." }
  mobile-apps.history: { anchor: history, kind: card, text: "The latest saves of these settings: what changed, when and by whom." }
  mobile.apple.teamId: { anchor: apple-team-id, kind: setting, text: "The 10-character id of the Apple Developer account that signs the apps. Find it at developer.apple.com/account → Membership details → Team ID.", caution: "Empty: no Apple file is served. Wrong: links open in the browser and App Attest refuses every app." }
  mobile.apple.appRole: { anchor: apple-app-role, kind: setting, text: "Which of the three apps this bundle id is: Viewer opens watch, Shorts, playlist, post and channel links; Studio opens Studio links and uses passkeys; Admin uses passkeys only." }
  mobile.apple.bundleId: { anchor: apple-bundle-ids, kind: setting, text: "The bundle identifier the app is built with, like net.alummahnow.viewer. In App Store Connect: Apps → the app → App Information → Bundle ID.", caution: "A typo leaves that app out: its links open in the browser and its App Attest proofs are refused." }
  mobile.apple.appClipBundleId: { anchor: apple-app-clip, kind: setting, text: "The bundle id of the Viewer's App Clip, which plays a shared video or live link without installing the app. Leave empty to turn App Clips off." }
  mobile.apple.appAttest: { anchor: apple-app-attest, kind: setting, text: "When on, the iPhone, iPad and Mac apps prove to the server that they are the genuine signed app before they post. Needs the Team ID and at least one bundle id.", caution: "Turn it on only for builds with the App Attest capability, or their proofs fail." }
  mobile.apple.appAttestEnvironment: { anchor: apple-app-attest-environment, kind: setting, text: "Production for TestFlight and App Store builds; Development only while testing builds run from Xcode. The server refuses proofs from the other environment." }
  mobile.android.appRole: { anchor: android-app-role, kind: setting, text: "Which of the three apps this package is: Viewer opens the site's links; Studio opens Studio links and uses passkeys; Admin uses passkeys only." }
  mobile.android.packageName: { anchor: android-package-name, kind: setting, text: "The Android application id, like net.alummahnow.app. Play Console shows it under the app's name in All apps; it is applicationId in the app's build.gradle.", caution: "A typo leaves the app out of assetlinks.json and makes Play Integrity refuse it." }
  mobile.android.sha256Fingerprints: { anchor: android-fingerprints, kind: setting, text: "Play Console → the app → Test and release → App integrity → App signing: copy the SHA-256 of the App signing key certificate, and of the Upload key certificate. One per line.", caution: "No fingerprint: the package is left out, so links open in the browser and passkeys are not offered." }
  mobile.android.playIntegrity: { anchor: android-play-integrity, kind: setting, text: "When on, the Android apps installed from Google Play prove they are the genuine app before they post. Needs the Cloud project number, at least one package and the Google service account key.", caution: "Also needs the Google service account key, set in its card on this tab; it cannot be turned on without it." }
  mobile.android.playIntegrityKey: { anchor: android-play-integrity-key, kind: setting, text: "The JSON key of a service account in the Google Cloud project linked in Play Console. The videos API signs in to Google with it to check the Android apps' integrity tokens.", caution: "Write-only: once saved it is never shown again, only the service account's email. Only super admins set, test or remove it." }
  mobile.android.cloudProjectNumber: { anchor: android-cloud-project-number, kind: setting, text: "The number (digits only, not the project ID) of the Google Cloud project linked in Play Console. Google Cloud console → the project → Dashboard → Project info → Project number.", caution: "A wrong number makes the apps' integrity requests fail, so they send no proof." }
  mobile.attestation.enforceClientIds: { anchor: attestation-enforce-client-ids, kind: setting, text: "OAuth client ids of native apps whose comments, posts and reports are refused without an App Attest or Play Integrity proof. Find them in the Auth admin → OAuth Clients.", caution: "Listing an app before its proof works stops everyone using it from commenting, posting or reporting." }
references:
  - { id: apple-team-id, provider: apple, title: "Locate your team ID", url: "https://developer.apple.com/help/account/manage-your-team/locate-your-team-id/", why: "Where the Team ID is in the developer account." }
  - { id: apple-associated-domains, provider: apple, title: "Supporting associated domains", url: "https://developer.apple.com/documentation/xcode/supporting-associated-domains", why: "How iPhone, iPad and Mac read apple-app-site-association, and how often Apple's CDN fetches it." }
  - { id: apple-app-id, provider: apple, title: "Register an App ID", url: "https://developer.apple.com/help/account/identifiers/register-an-app-id/", why: "What a bundle id is and where the developer account lists it." }
  - { id: apple-app-clip, provider: apple, title: "Associating your App Clip with your website", url: "https://developer.apple.com/documentation/appclip/associating-your-app-clip-with-your-website", why: "The appclips entry and the App Clip's bundle id." }
  - { id: apple-app-attest, provider: apple, title: "Establishing your app's integrity", url: "https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity", why: "What App Attest proves and what the app needs for it." }
  - { id: apple-app-attest-env, provider: apple, title: "App Attest Environment entitlement", url: "https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.devicecheck.appattest-environment", why: "Which builds use the development or the production environment." }
  - { id: android-app-id, provider: google, title: "Set the application ID", url: "https://developer.android.com/build/configure-app-module#set-application-id", why: "What the package name (application ID) is." }
  - { id: play-app-signing, provider: google, title: "Use Play App Signing", url: "https://support.google.com/googleplay/android-developer/answer/9842756", why: "The app signing key and the upload key, and where Play Console shows their certificates." }
  - { id: android-app-links, provider: google, title: "Verify Android App Links", url: "https://developer.android.com/training/app-links/verify-android-applinks", why: "How Android checks assetlinks.json and its SHA-256 fingerprints." }
  - { id: play-integrity-setup, provider: google, title: "Play Integrity API: setup", url: "https://developer.android.com/google/play/integrity/setup", why: "Linking a Google Cloud project in Play Console and turning the API on." }
  - { id: gcp-service-account-keys, provider: google, title: "Create and delete service account keys", url: "https://cloud.google.com/iam/docs/keys-create-delete", why: "Where a service account's JSON key is made." }
  - { id: gcp-project-number, provider: google, title: "Identifying projects", url: "https://cloud.google.com/resource-manager/docs/creating-managing-projects#identifying_projects", why: "The difference between a project's name, ID and number." }
screenshots:
  - { id: mobile-apps-android, route: /mobile-apps, anchor: android, focus: mobile-apps.android, caption: "The Android tab of Mobile apps" }
see_also: [platform.settings]
---

Open [Mobile apps](admin:/mobile-apps) to give the native apps' store releases what they need from this site. The Apple and Android values build two public files, apple-app-site-association and assetlinks.json. While those files list an app, the site's links open in that app and the site's passkeys work in Studio and Admin. The same values switch on app attestation (App Attest, Play Integrity). Every value here is public, because it is published in those files, except the Google service account key, which has its own write-only card. Empty values publish nothing. Every admin role can read the page. Admins and super admins change it, and each save is in the audit log.

Each field has a **?** beside it with the short version of its section below.

## Apple (iPhone, iPad, Mac) {#apple}

The Apple tab builds apple-app-site-association. Until the Team ID is set, the site serves no Apple file, so links open in the browser, not the app. The site serves a new file within a few minutes. Apple's CDN fetches it within 24 hours, and a device that already has an app checks for an update about once a week[^apple-associated-domains].

### Apple Team ID {#apple-team-id}

Every Apple app id is the Team ID, a dot and the bundle id, for example `ABCDE12345.net.alummahnow.viewer`. The file lists those ids, and App Attest checks the same app id.

1. Sign in at developer.apple.com/account with the account that publishes the apps.
2. Open **Membership details**.
3. Copy **Team ID**: 10 capital letters or digits[^apple-team-id].

> [!WARNING]
> A Team ID from another account lists app ids that do not exist. Links then open in the browser, the apps cannot use the site's passkeys, and App Attest refuses every proof. App Attest cannot be on while the Team ID is empty.

### App {#apple-app-role}

The **App** picker beside each bundle id says which app it is:

| App | What the file lists for it |
|---|---|
| Viewer | Watch, Shorts, playlist, post and channel links, and on alummahnow.link every short link. The App Clip is listed only when there is a Viewer |
| Studio | Studio links (`/studio`) and passkeys |
| Admin | Passkeys only; it opens no links |

The iPhone and the Mac build of one app are two rows with the same app. A wrong choice sends links to the wrong app, or leaves Studio or Admin without the site's passkeys.

### Bundle ids {#apple-bundle-ids}

One row per Apple build: iPhone and iPad share one, the Mac app has its own. The defaults are the ids the apps are built with. QA builds end in `.qa`.

1. Open App Store Connect → **Apps** and select the app.
2. Open **App Information** (under General).
3. Copy **Bundle ID** exactly, including capitals.

The same id is in Xcode (the target → General → Bundle Identifier) and under Certificates, Identifiers & Profiles → **Identifiers** in the developer account[^apple-app-id]. A typo leaves that app out of the file, so its links open in the browser and App Attest refuses its proofs. Up to 20 rows, each id once.

### App Clip bundle id {#apple-app-clip}

The Viewer's App Clip plays a shared video or live link without installing the app. Its bundle id is listed as `appclips` in both Apple files, only when a Viewer bundle id is listed too. Apple requires it to start with the Viewer's bundle id and a dot[^apple-app-clip].

1. Open App Store Connect → **Apps** → the Viewer app.
2. Find the App Clip section of the version, or open the App Clip target in Xcode → General → Bundle Identifier.
3. Copy it exactly.

Leave it empty to turn App Clips off. A wrong id means no App Clip card appears for shared links. It cannot be the same as a bundle id in the list.

### App Attest {#apple-app-attest}

App Attest lets an app prove it is the unmodified app signed by the Team ID[^apple-app-attest]. When it is on, the apps attest once, then send a proof with comments, posts and reports, and the server accepts the proof in place of the human check. It needs the Team ID and at least one bundle id.

1. In Xcode, add the **App Attest** capability to each app target (Signing & Capabilities).
2. Ship those builds.
3. Fill the Team ID and bundle ids, then turn App Attest on.

The videos API reads the switch within a minute. Nothing is required until a client id is listed under [Require a proof](#enforce). Turning it off while an iPhone app is listed there stops that app from commenting, posting and reporting.

### App Attest environment {#apple-app-attest-environment}

Apple issues App Attest keys in one of two environments, and the server refuses keys from the other one. Apple always uses **Production** for TestFlight and App Store builds; a build run from Xcode uses **Development**[^apple-app-attest-env]. Choose Development only while testing Xcode builds. Development on production refuses every proof from store builds.

## Android {#android}

The Android tab builds assetlinks.json. A package without a fingerprint is left out of it. Android checks the file when the app is installed or updated[^android-app-links], so a phone that already has the app may need the next update.

### App {#android-app-role}

The **App** picker beside each package says which app it is. Viewer opens the site's links and short links (`handle_all_urls`). Studio opens Studio links and uses passkeys (`handle_all_urls`, `get_login_creds`). Admin uses passkeys only (`get_login_creds`). A wrong choice sends links to the wrong app, or leaves Studio or Admin without the site's passkeys.

### Package name {#android-package-name}

The Android application id, like `net.alummahnow.app`[^android-app-id]. The defaults are the ids the apps are built with. QA builds end in `.qa`.

1. Open Play Console → **All apps**.
2. The package name is the grey line under the app's name. It is also on the app's Dashboard.
3. Copy it exactly.

In the source it is `applicationId` in `app/build.gradle.kts`. A typo leaves the app out of assetlinks.json and makes Play Integrity refuse it. Up to 20 packages, each once.

### SHA-256 signing certificate fingerprints {#android-fingerprints}

Android opens the site's links in an app, and offers the site's passkeys in it, only when assetlinks.json lists the package with the fingerprint of the certificate the installed copy is signed with. Play Console shows two certificates, described below[^play-app-signing].

| Certificate | What it signs |
|---|---|
| **App signing key certificate** | Every copy installed from Google Play. Google signs them with this key |
| **Upload key certificate** | What you upload to Play, and builds installed outside Play that you sign yourself |

Add both, one per line:

1. Open Play Console and select the app.
2. Open **Test and release** → **App integrity**.
3. Open **App signing**.
4. Under **App signing key certificate**, copy **SHA-256 certificate fingerprint**.
5. Under **Upload key certificate**, copy **SHA-256 certificate fingerprint**.
6. Paste each on its own line.

Colons and lower case are fine; the site stores them as `AA:BB:…`. Each is 64 hex digits. Use SHA-256, never SHA-1 or MD5. Up to 10 per package.

> [!IMPORTANT]
> With only the upload key, copies installed from Play do not open links in the app. With only the app signing key, builds you install yourself do not. With none, the package is left out: links open in the browser and the app is not offered the site's passkeys.

A debug build is signed with a debug key. Add its SHA-256 (from `./gradlew signingReport`) only on QA.

### Play Integrity {#android-play-integrity}

When it is on, the Android apps installed from Google Play prove they are the genuine app before they post. The apps ask Google Play for an integrity token, and the server decodes it with Google and accepts only a Play-recognised copy of a listed package. It needs the Cloud project number, at least one package and the Google service account key.

1. In Play Console, open the app → **Test and release** → **App integrity** → **Play Integrity API**, and link a Google Cloud project[^play-integrity-setup].
2. In that Google Cloud project, make sure the Play Integrity API is on.
3. Set the project's service account key in the [Google service account key](#android-play-integrity-key) card, and test it.
4. Enter the project number below, then turn Play Integrity on.

Save refuses to turn it on until the key is set and the project number is filled in. Copies not installed from Google Play (sideloaded or debug builds) never pass. Turning it off while an Android app is listed under [Require a proof](#enforce) stops that app from commenting, posting and reporting.

### Google Cloud project number {#android-cloud-project-number}

The apps send it with each Play Integrity request. It is the project's number (digits only), not its project ID (a name with hyphens)[^gcp-project-number].

1. In Play Console, open the app → **Test and release** → **App integrity** → **Play Integrity API** and note the linked project.
2. Open console.cloud.google.com and select that project.
3. On the **Dashboard**, the **Project info** card shows **Project number**.
4. Copy the digits.

A wrong number makes the apps' integrity requests fail, so they send no proof. Play Integrity cannot be on while it is empty.

### Google service account key {#android-play-integrity-key}

The JSON key of a service account in the Google Cloud project linked in Play Console. The videos API signs in to Google with it to check the Android apps' integrity tokens. Only super admins set, test or remove it.

1. Open console.cloud.google.com and select the project linked in Play Console.
2. **IAM & Admin** → **Service accounts**: pick the account, or create one.
3. **Keys** → **Add key** → **Create new key** → **JSON**: a file downloads[^gcp-service-account-keys].
4. In the card, paste the file's contents or choose the file, then **Save key**.

The key is tested as soon as it is saved. **Test key** asks Google for a sign-in token with the Play Integrity scope, which reads and changes nothing. A failed test says why: refused, a damaged file, or Google busy or unreachable.

The key is encrypted when it is saved and is never shown again: the card shows only the service account's email, who set it and when, and the last test. The videos API uses a new key from its next check. Saving it is in the audit log with the service account's email only. Setting, replacing or removing it asks you to confirm it is you.

Until a key is saved here, a key set up with the deployment is used, if there is one; the status then says **Not set here**.

> It cannot be removed while Play Integrity is on and relies on it: turn Play Integrity off and save first. A passing test proves Google accepts the key, not that its project is linked in Play Console: the apps' first check shows that.

## Require a proof {#enforce}

Each native app signs in with its own OAuth client. The line under the list says whether App Attest and Play Integrity are on.

### Client ids that must send a proof {#attestation-enforce-client-ids}

A comment, post or report from a listed client without a valid proof is refused. Clients that are not listed may send a proof but need none. Empty: proofs are accepted when sent and never required.

1. Turn on [App Attest](#apple-app-attest) or [Play Integrity](#android-play-integrity), and check that the apps send proofs.
2. Open the Auth admin → **OAuth Clients** and open the native app.
3. Copy its **Client ID**.
4. Paste it here, one per line.

> [!CAUTION]
> Listing an app before its proof works stops everyone using that app from commenting, posting or reporting, within a minute. An iPhone app needs App Attest on, an Android app Play Integrity.

## What the videos site serves {#files}

The two files the videos site publishes from the Apple and Android values, as they are now. Each file name opens the live file. The apps' links open in the app only once these files list it.

### Served or not {#served}

[Served](badge:success) means the site publishes the file now. [Not served](badge:neutral) means there is nothing to list in it yet: fill in the values it needs and save.

## Short-link domain {#short-links}

The same two files on alummahnow.link, for shared short links and App Clips or Instant Apps. Passkeys stay on the main site only, so these files list links but not passkeys.

## Recent changes {#history}

Each line says what changed, when and who changed it. The [audit log](admin:/audit) has the full history.
