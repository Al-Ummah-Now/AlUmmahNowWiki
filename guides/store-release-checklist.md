[← Home](../README.md) · [Epic 23](../epics/E23-release-engineering.md) · [Release process](release-process.md) · [Store compliance](store-compliance.md)

# Store release: what the owner pastes where

Every store pipeline, store listing, universal-link file and attestation check is already built ([NAT-REL](../epics/E23-release-engineering.md)). Each one waits for a value only the owner can get. Until that value is pasted in, the step **skips with a notice and never fails the build**, the file is **not served**, and the check stays **off**. This page lists every value: where it comes from, and the one place it goes.

Nothing on this page is committed to a repo. GitHub secrets go in **repo → Settings → Secrets and variables → Actions → New repository secret** (or the org's secrets, to share them across the native repos). Values in videos admin are typed into the page, saved per environment and audited.

## 1. Before anything: D-U-N-S and the store accounts

| Step | Where | Why |
|---|---|---|
| D-U-N-S number for the organisation | [Dun & Bradstreet D-U-N-S lookup for Apple developers](https://developer.apple.com/enroll/duns-lookup/) (free) | Apple and Google both need it to open an **organisation** account, so the store shows the organisation, not a person, as the seller |
| Apple Developer Program, organisation | [developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll/) | Team ID, signing, TestFlight, App Store |
| Google Play Console, organisation | [play.google.com/console/signup](https://play.google.com/console/signup) | Play internal track, Play App Signing, Play Integrity |
| Microsoft Partner Center, company | [Open a Microsoft Store developer account](https://learn.microsoft.com/en-us/windows/apps/publish/partner-center/open-a-developer-account) | Microsoft Store listing and Store-signed MSIX |
| App records | App Store Connect → Apps → New App (one per bundle id below); Play Console → Create app (one per package); Partner Center → New product → MSIX app (reserve the name) | The pipelines upload into these records; they never create them |

Store submission for review stays a person's click in each console. The pipelines stop at TestFlight, the Play internal track and a Partner Center draft.

## 2. The app ids (already decided)

| App | Apple bundle id | Android package |
|---|---|---|
| Viewer | `net.alummahnow.viewer` (Mac `net.alummahnow.viewer.mac`, Apple TV `net.alummahnow.viewer.tv`) | `net.alummahnow.app` (TV and Fire TV: `net.alummahnow.tv`) |
| Studio | `net.alummahnow.studio` (Mac `net.alummahnow.studio.mac`) | `net.alummahnow.studio` |
| Admin (internal) | `net.alummahnow.admin` (Mac `net.alummahnow.admin.mac`) | `net.alummahnow.admin` |

QA builds add `.qa` to each id. Videos admin → Mobile apps starts with these ids filled in for its environment; only the Team ID and the fingerprints are empty.

## 3. Videos admin → Mobile apps (once per environment)

Open **videos admin → Site → Mobile apps** on production (`admin.alummahnow.net/mobile-apps`), and again on stage and QA if you test there. Only an Admin or Super admin can save. The page has five tabs: **Apple**, **Android**, **Attestation**, **Published files** and **History**; each opens on its own link (`/mobile-apps?tab=android`). One **Save** below the tabs saves every tab, and switching tabs keeps unsaved edits; a tab with unsaved changes shows a dot, and a tab with a value to fix shows **!** (Save opens the first such tab). Every save is kept on the History tab with who changed what.

| Field (tab) | Where to find the value | What it turns on |
|---|---|---|
| **Apple Team ID** (10 characters) (Apple) | [developer.apple.com/account](https://developer.apple.com/account) → Membership details → Team ID | `https://videos.alummahnow.net/.well-known/apple-app-site-association` (Viewer and Studio links open in the app, Studio and Admin passkeys) and the passkey file on `alummahnow.net`. Empty: neither file lists Apple apps |
| Apple bundle ids (Apple) | Filled in; change only if an App Store Connect record uses a different id | The same file |
| **Android SHA-256 fingerprints**, per package (Android) | Play Console → the app → Test and release → Setup → **App signing**: copy *both* "App signing key certificate" and "Upload key certificate" SHA-256 lines (the upload one also from `keytool -list -v -keystore upload.jks -alias aun-upload`). QA's Studio (`net.alummahnow.studio.qa`) uses the CI pre-release key `5A:1B:3D:2B:57:6E:9A:2D:F0:BF:1B:E3:F1:8C:40:20:13:F9:5C:09:EA:EE:7C:F7:31:10:C4:2F:B5:69:DD:C0` | `https://videos.alummahnow.net/.well-known/assetlinks.json` (verified App Links, passkeys) and the passkey file on `alummahnow.net`. A package with no fingerprint is left out; with none at all the file is not served |
| App Attest on, environment (Apple) | Turn on once the Team ID is set and an App Store / TestFlight build is out. **Production** for TestFlight and App Store builds, **Development** only for builds run from Xcode | iPhone and iPad apps can prove they are the real app (see [Bot protection](bot-protection.md)) |
| Play Integrity on, **Cloud project number** (Android) | Play Console → Test and release → App integrity → Play Integrity API → link a Google Cloud project; the number is on that project's dashboard in [console.cloud.google.com](https://console.cloud.google.com) | Android apps can prove they are the real app. Also needs the Google service account key, set by a super admin in the same tab (§5) |
| Require a proof from these clients (Attestation) | Leave empty until the apps that send a proof are released. Then add the native client ids one at a time | Writes from a listed client without a valid proof are refused (403) and show on the Abuse page as "App write without attestation refused" |

The **Published files** tab shows the exact files a save produces for the videos site and for the short-link domain, each marked Served or Not served, with links to the live ones.

## 4. GitHub secrets per repo

### AlUmmahNowApple

Full steps: [docs/OWNER_INPUTS.md](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/OWNER_INPUTS.md) and [docs/RELEASING.md](https://github.com/Al-Ummah-Now/AlUmmahNowApple/blob/main/docs/RELEASING.md). Until these exist a tag builds every app unsigned; each one turns its step on at the next tag.

| Secret / variable | Where to get it | Used for |
|---|---|---|
| `APPLE_TEAM_ID` | Same Team ID as §3 | Signing |
| `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` | App Store Connect → Users and Access → Integrations → App Store Connect API → **Team Keys** → Generate API Key with **Admin** access. Key ID, the Issuer ID above the list, and the whole `.p8` file including its BEGIN and END lines (it downloads once) | Signing in CI, creating the identifiers on the first signed build, TestFlight uploads |
| Variable `APPLE_LISTINGS` (optional) | `viewer-ios,viewer-tv,viewer-mac,studio-ios,studio-mac` | From the next tag, CI uploads those apps' store texts and screenshots. Submitting for review stays a button in App Store Connect |

Identifiers (Xcode creates them through the API key; otherwise developer portal → Identifiers), each with a `.qa` twin with the same capabilities: `net.alummahnow.viewer` and `net.alummahnow.viewer.mac` (Associated Domains), `net.alummahnow.viewer.tv` (none), `net.alummahnow.studio` (Associated Domains and **App Attest**), `net.alummahnow.studio.mac` (Associated Domains).

App Store Connect records (Apps → + → New App, primary language English (U.S.), add Arabic): Al Ummah Now (iOS, `net.alummahnow.viewer`), Al Ummah Now TV (tvOS, `net.alummahnow.viewer.tv`), Al Ummah Now for Mac (macOS, `net.alummahnow.viewer.mac`), Al Ummah Now Studio (iOS, `net.alummahnow.studio`), Al Ummah Now Studio for Mac (macOS, `net.alummahnow.studio.mac`), and the same five with "QA" and the `.qa` ids. Studio for Mac ships through the Mac App Store and TestFlight since 2026-12-23 ([APPUPD-D17](../epics/decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)); both of its records exist. Then for each production record: a TestFlight internal group; App Privacy from `store/apple/app-privacy.md` (viewer apps for iPhone, iPad and Mac: the signed-in data listed there; Apple TV: Device ID for live viewer counts; Studio: Email Address, Name, User ID, Photos or Videos, Other User Content, plus Device ID on iPhone and iPad, all App Functionality, no tracking); category Photo & Video, content rights, age rating; a dedicated reviewer account with creator access, never yours.

**Ads:** the age rating answer "Advertising" stays false until [the release that first shows an ad](store-compliance.md#ads-and-sponsorships).

Enforcing proofs later (§3 "Require a proof"): Studio iOS client ids `6f8073c6-754b-4d63-bf80-0546214e0d62` (production) and `45364a42-21f4-4359-a76c-0a1e6615fd7b` (QA).

### AlUmmahNowAndroid

Full steps: [docs/RELEASE.md](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/blob/main/docs/RELEASE.md). Secrets go in the repo's `play-release` and `github-release` environments.

| Secret / variable | Where to get it | Used for |
|---|---|---|
| `AUN_UPLOAD_KEYSTORE_BASE64`, `AUN_UPLOAD_KEYSTORE_PASSWORD`, `AUN_UPLOAD_KEY_ALIAS`, `AUN_UPLOAD_KEY_PASSWORD` | Create the upload key once: `keytool -genkeypair -v -keystore upload.jks -alias aun-upload -keyalg RSA -keysize 4096 -validity 10000`; `base64 -i upload.jks` into the first secret, the alias is `aun-upload` | Signed bundles (artifact `play-bundles`), the Fire TV APK and a full (not pre-release) GitHub release. Without them releases use the CI pre-release key |
| `PLAY_SERVICE_ACCOUNT_JSON` | Google Cloud → enable the Google Play Android Developer API → IAM → Service accounts → create one → Keys → JSON (paste it whole). Play Console → Users and permissions → give it **Release manager** on all four apps | Upload of each app's bundle, listing and screenshots to the internal testing track |
| Variables `PLAY_VIEWER_READY`, `PLAY_STUDIO_READY`, `PLAY_TV_READY`, `ADMIN_PLAY_READY` | Set each to `true` once that app's **first** `.aab` was uploaded by hand under Internal testing (Play requires the first upload to be manual; take it from the `play-bundles` artifact of a tag run; Admin's bundle is built locally, see RELEASE.md). Leave `PLAY_TV_READY` off until the TV app has its real screens | Turns the automatic upload on per app |
| `ADMIN_GOOGLE_SERVICES_JSON` (optional) | Firebase project of the internal Admin app | Admin review alerts |
| `AMAZON_APPSTORE_CLIENT_ID`, `AMAZON_APPSTORE_CLIENT_SECRET`, `AMAZON_APPSTORE_APP_ID` | Amazon Developer Console → create the app `net.alummahnow.tv` (App ID `amzn1.devportal.mobileapp.…`) → API Access → App Submission API security profile (client id and secret) | Puts the Fire TV APK into an open edit; you press **Submit** in the console |

Play Console, once per app (`net.alummahnow.app`, `net.alummahnow.tv`, `net.alummahnow.studio`, `net.alummahnow.admin`): create it with Play App Signing on; App content (privacy policy and account-deletion URLs, App access with a dedicated reviewer account for Studio and Admin, never yours, ads declaration **No** until [the release that first shows an ad](store-compliance.md#ads-and-sponsorships), content rating, target audience, Data safety copied from `store/play/data-safety.md`); store settings (category, contact email, website); a 1024×500 feature graphic per app and a 1280×720 TV banner.

### AlUmmahNowDesktop

Full steps: [docs/RELEASE.md](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/blob/main/docs/RELEASE.md). Every value is optional; a missing one skips its step with a notice.

| Secret / variable | Where to get it | Used for |
|---|---|---|
| Variables `WINDOWS_PUBLISHER`, `WINDOWS_VIEWER_PACKAGE_NAME`, `WINDOWS_STUDIO_PACKAGE_NAME` (and `WINDOWS_PUBLISHER_DISPLAY_NAME` only if it is not "Al Ummah Now") | Partner Center: reserve **Al Ummah Now** and **Al Ummah Now Studio** (New product → MSIX or PWA app), then each app's Product management → Product identity: `Package/Identity/Publisher` (`CN=…`) and `Package/Identity/Name` | The MSIX identity (a placeholder until set) |
| Variables `MSSTORE_VIEWER_PRODUCT_ID`, `MSSTORE_STUDIO_PRODUCT_ID` | The Store ID (`9N…`) of each app | Which product the draft submission goes to |
| `MSSTORE_TENANT_ID`, `MSSTORE_SELLER_ID`, `MSSTORE_CLIENT_ID`, `MSSTORE_CLIENT_SECRET` | Partner Center → Account settings → User management → Microsoft Entra applications → add one with the Manager role → Add new key (tenant id, client id, the key's value, shown once, up to 2 years). Seller ID: Legal info → Developer | Each full release tag puts the MSIX and listing into a **draft** submission |
| Variable `MSSTORE_PRIVACY_POLICY_URL` | The public privacy policy page | Required by the Store, because both apps send personal information |
| Variable `MSSTORE_COMMIT` (optional) | `true` | Submit the draft for certification automatically instead of leaving it for you |
| `WINDOWS_CERT_PFX_BASE64`, `WINDOWS_CERT_PASSWORD` (optional) | An OV code-signing certificate exported as a password-protected PFX, `base64 -i codesign.pfx` | Signed MSIX in the GitHub release (the Store copy needs none) |
| `TIZEN_AUTHOR_P12_BASE64`, `TIZEN_AUTHOR_PASSWORD`, `TIZEN_DISTRIBUTOR_P12_BASE64`, `TIZEN_DISTRIBUTOR_PASSWORD` | Samsung Seller Office account; Tizen Studio Certificate Manager → Samsung TV profile (distributor Partner or Public) with your test TV's DUID; `base64 -i` each `.p12` | A Samsung-signed TPK. Seller Office has no upload API, so the TPK is uploaded by hand |
| `ADMIN_WINDOWS_CERT_PFX_BASE64`, `ADMIN_WINDOWS_CERT_PASSWORD`, `ADMIN_WINDOWS_PUBLISHER`, `ADMIN_WINDOWS_PACKAGE_NAME`, `ADMIN_RELEASE_BUCKET` | Internal Admin app's private MSIX channel ([ADMIN_WINDOWS](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/blob/main/docs/ADMIN_WINDOWS.md)) | Admin for Windows |

**Ads:** Microsoft and Samsung are told "no ads" until [the release that first shows an ad](store-compliance.md#ads-and-sponsorships).

The first Microsoft Store submission of each app is made by hand in Partner Center (pricing Free and markets; category Photo & video; privacy and IARC answers and the `runFullTrust` justification from `store/microsoft/privacy.md`; the MSIX from the run's `msix-*` artifact; en-us and ar-sa listings from the repo and screenshots from the Store screenshots workflow). After that CI uploads each release. Flathub, Snap and winget are documented, not automated.

### AlUmmahNowTools

The staff import app's GitHub releases ([docs/RELEASE.md](https://github.com/Al-Ummah-Now/AlUmmahNowTools/blob/master/docs/RELEASE.md)). Same names and values as Desktop and Apple, except the Developer ID certificate, which only Tools uses; set them on AlUmmahNowTools too (or once as organization secrets). Each is optional: without it the files ship unsigned with a warning in the notes.

| Secret | Same value as | Used for |
|---|---|---|
| `WINDOWS_CERT_PFX_BASE64`, `WINDOWS_CERT_PASSWORD` | AlUmmahNowDesktop | Authenticode on the exe and the `.msi` |
| `DEVELOPER_ID_P12` (a *Developer ID Application* certificate exported from Keychain Access as `.p12`, `base64 -i developer-id.p12`), `DEVELOPER_ID_P12_PASSWORD` (its export password), `APPLE_TEAM_ID` | Only Tools uses the certificate; the Team ID is the same as AlUmmahNowApple's | Signing the macOS app and `.dmg` (hardened runtime) |
| `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` | AlUmmahNowApple | Notarizing and stapling the `.dmg` |

## 5. Play Integrity: the Google service account key

A super admin sets it in Videos admin → Mobile apps → Android → **Google service account key**, on each environment. Get it from Google Cloud → the Cloud project linked in §3 → IAM & Admin → Service accounts → Keys → Add key → JSON, with the Play Integrity API on in that project. Paste the whole JSON or choose the file, then **Save key**: it is tested at once and is never shown again. Play Integrity cannot be turned on until it is set.

The `api-videos` worker secret `PLAY_INTEGRITY_SERVICE_ACCOUNT` still works and is used while no key is saved in admin. Without either, Play Integrity checks answer 503 `not_configured` and Android apps keep working as before. App Attest needs no key.

## 6. After pasting: how to check

- **Links and passkeys.** Open `https://videos.alummahnow.net/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json`: they show your Team ID and fingerprints within a minute or so of saving (cached up to 5 minutes). Apple's CDN refetches the file on its own schedule.
- **Pipelines.** Push the next release tag in a native repo. The run summary says which upload steps ran and which skipped, and why.
- **Attestation.** After turning it on, the Abuse page counts refused app writes. Add client ids to "Require a proof" only after the apps that send a proof are out.
