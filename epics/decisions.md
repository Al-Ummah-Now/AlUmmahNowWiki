[← Epics](README.md) · [Home](../README.md)

# Decision log

Owner decisions that shape the epics, with their status and what each one blocks. Status values: **decided**, **pending** (waiting on the owner), **open** (only a recommendation exists so far), **deferred**, **rejected**.

IDs come from the source documents. Where two documents reuse an ID, the second one gets a prefix (see the note on `EMB-`).

| ID | Decision | Status | Date | Blocks |
|---|---|---|---|---|
| [D1](decisions.md#d1-app-stack) | App stack | **decided** | 2026-11-08 | Epics 11–19, 23, 30 |
| [D2](decisions.md#d2-video-delivery) | Video delivery | **decided** | 2026-11-10 | Was blocking 9.6 (R2 adapter), Epic 14 (downloads), D3 and through it Epics 17, 18.7 and 19.7, D11, and E4 (embed delivery cost). All unblocked now; the migration itself is AlUmmahNow#687. |
| [D3](decisions.md#d3-live-provider) | Live provider: both providers, new streams assigned round-robin | **decided** | 2026-11-11 | Epic 17, 18.7, 19.7, 29.17 chat, 28.12, live-streaming Phase 2 |
| [D4](decisions.md#d4-monetisation) | Monetisation: none at launch, except ads and sponsorships our own team places (2027-01-01) | **decided** | 2027-01-01 | Epic 24, 27.6 provider management, 27.7, P1 |
| [D5](decisions.md#d5-kids-content-policy) | Kids content policy (superseded by [O45](decisions.md#o45-no-in-app-kids-mode-support-the-systems-parental-controls): no kids catalog) | **rejected** | 2026-11-24 | Nothing |
| [D6](decisions.md#d6-fonts) | Fonts | **open** | 2026-11-08 | 10.2, 30.6 |
| [D7](decisions.md#d7-prayer-time-data) | Prayer-time data | **decided** | 2026-11-23 | 21.1 (Epic 21 decision E21-D1) |
| [D8](decisions.md#d8-brand-naming) | Brand naming | **open** | 2026-11-08 | Epics 10, 12, 15 |
| [D9](decisions.md#d9-linux-ui-toolkit-for-c) | Linux UI toolkit for C# | **decided** | 2026-11-08 | Epics 16, 19 (Linux) |
| [D10](decisions.md#d10-transcription-location) | Transcription location | **decided** | 2026-11-14 | 18.9, 19.4, 30.4, 28.7 |
| [D11](decisions.md#d11-who-encodes-renditions) | Who encodes renditions | **decided** | 2026-11-14 | 19.3 |
| [T1](decisions.md#t1-plans-are-admin-managed) | Plans are admin-managed | **decided** | 2026-11-07 | Epic 27, every tiered feature |
| [T2](decisions.md#t2-billing-provider) | Billing provider | **decided** | 2026-11-07 | 27.7, Epic 24 |
| [P1](decisions.md#p1-first-paid-providers) | First paid providers | **decided** | 2026-11-19 | 27.7 |
| [QF1](decisions.md#qf1-quran-foundation-content-use) | Quran Foundation content use (QF's answers 2026-11-21 and 2026-11-22; the derived index is never used for ML training or evaluation) | **decided** | 2026-11-22 | AUN-CAPTIONS, TOOLS-ADMIN, DISCOVERY, any feature that shows Quran text |
| [AUN-SUBS](AUN-SUBS-subscriptions-plan.md) | Site-wide subscriptions plan (decisions S1–S18) | **pending** | 2026-11-11 | Epic 27, Epic 24, every tiered feature, P1 |
| [AUN-MEMBERS](AUN-MEMBERS-creator-support.md#15-owner-decisions) | Supporting creators (decisions MEM-D2–MEM-D24; D1 and D16 withdrawn: payout rail, hold, payout threshold and schedule, payout fees, chargebacks after payout, unclaimed balances, payout approvals, countries no rail covers, who pays fees, minimum, who may receive, supporter visibility, messages, refunds, ages, payment methods, legal entity, charity route, perks, business costs, apps) | **pending** | 2026-11-22 | AUN-MEMBERS build, [Epic 24](E24-creator-support-premium.md) story 24.1 |
| [AUN-PLAYER-LINKS](AUN-PLAYER-LINKS-in-video-links.md#16-owner-decisions) | In-video links (decisions PL-D1–PL-D20: caps, who may add external links, allowlist only, interstitial, the QF credit tied to Quran text, no payment links, affiliate, creator credits, Up next hand-off, TV, kids and flagged videos, scanning, tier defaults) | **pending** (phase 0 built to PL-D4 and PL-D5) | 2026-11-23 | AUN-PLAYER-LINKS phases 1–5 |
| [AUN-CHANNEL-CLAIM](AUN-CHANNEL-CLAIM-channel-claim-transfer.md#13-owner-decisions) | Channel claim, transfer and self-service move (CC-D1–CC-D12: self-moves only to the channel's own admins, every tier, no wait, old owner loses access, claims and paid-channel moves approved by admins on AUN-WORKFLOWS, free-form proof, everything moves, badge stays with the channel, official handles taken back, always told with the reason, channel limit refuses) | **decided** | 2026-11-23 | AUN-CHANNEL-CLAIM phases B and C, AUN-WORKFLOWS |
| [E14](E14-offline-listen.md#11-owner-decisions) | Offline & Listen mode (decisions E14-D1–E14-D8: plain unencrypted R2 `video.mp4` downloads with no DRM/licenses/expiry, same rights for everyone under an admin-configurable per-user rate limit, sign-in required for both Listen mode and downloads, reuse existing HLS audio streams with no `audio.m4a` or `audio_extract`, web Listen mode + plain Download button via `/dl/` with `Content-Disposition: attachment` and no in-browser offline library, store portal approvals for CarPlay/Android Auto, next-sync cleanup plus cacheable `videoId`-only revocations feed for CSAM/urgent legal takedowns) | **decided** (E14-D7 store portal action open) | 2026-11-24 | Epic 14 |
| [E22-D6](decisions.md#e22-d6-notification-quiet-hours-and-prayer-time-quiet-windows) | Notification quiet hours and prayer-time quiet windows: one daily quiet window + optional prayer-times toggle (using Epic 21's prayer-time windows); optional notifications stay in inbox without push; account/security notices always push; no summary push | **decided** | 2026-11-23 | [Epic 22](E22-notifications-sharing-events.md) story 22.1, [Epic 21](E21-islamic-experience.md) story 21.1 |
| [E22-D7](decisions.md#e22-d7-event-calendar-online-events-only-one-upcoming-model-with-epic-17) | Event calendar: online events only (scheduled live streams, premieres, halqas, with reminders; no in-person venues), sharing one upcoming model with [Epic 17](E17-live-in-apps.md) (separate group-watch system dropped: "it's a live video with chat") | **decided** | 2026-11-23 | [Epic 22](E22-notifications-sharing-events.md) stories 22.3–22.4, [Epic 17](E17-live-in-apps.md) |
| [E22-D8](decisions.md#e22-d8-app-clips-and-google-play-instant-apps) | App Clips & Google Play Instant Apps: build once store accounts are set up (open a shared video or short link and play it, ≤ 15 MB); build non-store code and AASA/assetlinks plumbing now | **decided** | 2026-11-23 | [Epic 22](E22-notifications-sharing-events.md) story 22.2, [Epic 23](E23-release-engineering.md) |
| [AUN-ADMIN-NATIVE](AUN-ADMIN-NATIVE-native-admin-app.md) | Native admin app (decisions AD1–AD14) | **decided** | 2026-11-13 | AUN-ADMIN-NATIVE build (held until the owner says go) |
| [AUN-MULTI-AUDIO](AUN-MULTI-AUDIO-multiple-audio-tracks.md) | Multiple audio tracks (decisions MA1–MA10: demuxed HLS alternate audio from R2, tier limit per video, review of each track) | **decided** | 2026-11-14 | AUN-MULTI-AUDIO build |
| [AUTH-PASSKEYS](AUTH-PASSKEYS-passkeys-everywhere.md) | Passkeys everywhere, required for staff (from AD6; PK1–PK8 built to recommendation, owner may change) | **built to recommendation** | 2026-11-13 | AUTH-PASSKEYS, AUN-ADMIN-NATIVE step 0b |
| [AUTH-R4](AUTH-R4-auth-docs-dx.md#owner-decisions) | Auth docs (AR4-D1–AR4-D3: no outside developers on our sign-in; tested Python and Go examples; GitHub Packages only) | **decided** | 2026-11-23 | AUTH-R4; the developer portal is not built |
| [E17](E17-live-in-apps.md#12-owner-decisions) | Live in apps (decisions E17-D1–E17-D8: chat kept with the recording, held and removed purged after 30 days; 2 s cooldown, slow mode, 120 a minute per address; signed-in posting with a subscribers-only option; a fast filter, then the AI scan holds what it flags for the moderators, as far as the creator chose (None, Basic or Strict; Basic by default), inside Epic 28's rules and never for `religious_authenticity`; links from owner and moderators only; reminders 30 minutes before and at the start; four event tags; seek-back an admin setting, 2 hours unless changed, at most 12). No circles product (owner): a circle is a live video with chat. One upcoming model with Epic 22 | **decided** | 2026-11-24 | [Epic 17](E17-live-in-apps.md), [Epic 22](E22-notifications-sharing-events.md) |
| [E20](E20-system-parental-controls.md#11-owner-decisions) | System parental controls (decisions E20-D1–E20-D11: 13+ everywhere; under-13s watch as guests with nothing stored; 13–17 without live chat under 16, age-restricted videos or money; "date of birth in profile" as the single source of truth, no device signals; no Texas-specific handling; D6 moot, the owner asked to follow YouTube and Google and invent no cases; secondary category Entertainment; age-restricted videos need a signed-in 18+ account on every surface and made-for-kids videos have comments, chat and personalization off; a release checklist per store; an under-13 date disables the account at once and deletes it after 30 days; nobody makes themselves older, staff correct on request) | **decided** | 2026-11-24 | Epic 20 build, first public store release |
| [AL](decisions.md#al-analytics-lake-plan) | Analytics lake plan (AL-D1 lake plan with live public counts and hourly Studio totals; AL-D2 plain R2 files, no Pipelines tokens; AL-D3 no backfill, 14-day gate) | **decided** | 2026-12-03 | [AUN-ANALYTICS-LAKE](AUN-ANALYTICS-LAKE-analytics-lake.md), [AUN-D1-SCALING](AUN-D1-SCALING-d1-capacity-and-scaling.md) D1-3b |
| [E1](decisions.md#e1-embed-host-domain) | Embed host domain | **deferred** | 2026-11-07 | 25.4 |
| [E2](decisions.md#e2-default-thread-scope) | Default thread scope | **open** | 2026-11-07 | 26.4 |
| [E3](decisions.md#e3-guest-commenting) | Guest commenting | **open** | 2026-11-07 | 26 |
| [E4](decisions.md#e4-delivery-cost-for-embeds) | Delivery cost for embeds | **open** | 2026-11-07 | 25.9 |
| [EMB-D1](decisions.md#emb-d1-embeds-on-the-videos-host) | Embeds on the videos host | **decided** | 2026-11-07 | 25.4 |
| [EMB-D10](decisions.md#emb-d10-discussions-v1-read-only) | Discussions v1 read-only | **decided** | 2026-11-07 | Epic 26 |
| [EMB-D11](decisions.md#emb-d11-no-signed-in-embeds-in-v1) | No signed-in embeds in v1 | **decided** | 2026-11-07 | 26 |
| [EMB-D12](decisions.md#emb-d12-embeds-consult-no-entitlement-in-v1) | Embeds consult no entitlement in v1 | **decided** | 2026-11-07 | 25.6, 27 |
| [Q27-1](decisions.md#q27-1-epic-27-is-plumbing-only) | Epic 27 is plumbing only | **decided** | 2026-11-08 | 27 |
| [Q27-2](decisions.md#q27-2-available-on-plan-is-plain-text) | "Available on {plan}" is plain text | **decided** | 2026-11-08 | 27 UI |
| [Q27-3](decisions.md#q27-3-who-manages-plans) | Who manages plans | **decided** | 2026-11-08 | 27.6 |
| [Q27-4](decisions.md#q27-4-free-has-real-limits) | Free has real limits | **decided** | 2026-11-08 | 27.4 |
| [M1](decisions.md#m1-extension-classifier-model) | Extension classifier model | **open** | 2026-11-07 | Epic 28 |
| [M2](decisions.md#m2-auto-hide-scope) | Auto-hide scope | **open** | 2026-11-07 | Epic 28 |
| [M3](decisions.md#m3-religious_authenticity-flags) | `religious_authenticity` flags | **open** | 2026-11-07 | Epic 28 |
| [M4](decisions.md#m4-csam-coverage-for-r2-served-media) | CSAM coverage for R2-served media | **open** | 2026-11-07 | Epic 28 |
| [M5](decisions.md#m5-reviewer-staffing--slas) | Reviewer staffing & SLAs | **open** | 2026-11-07 | Epic 28 |
| [M6](decisions.md#m6-transparency-reporting) | Transparency reporting | **open** | 2026-11-07 | Epic 28 |
| [SM-1](decisions.md#sm-1-network-priority) | Network priority | **decided** | 2026-11-09 | Social media management |
| [SM-2](decisions.md#sm-2-x-link-post-cost) | X link-post cost | **decided** | 2026-11-09 | Social media management |
| [SM-3](decisions.md#sm-3-default-for-auto-posts) | Default for auto-posts | **decided** | 2026-11-09 | Social media management |
| [SM-4](decisions.md#sm-4-legal-entity) | Legal entity | **decided** | 2026-11-09 | Social media management |
| [SM-5](decisions.md#sm-5-async-work-and-errors-standing-rule) | Async work and errors (standing rule) | **decided** | 2026-11-09 | Social media management |
| [SM-6](decisions.md#sm-6-register-a-business-for-meta) | Register a business for Meta? | **decided** | 2026-11-14 | Social media management |
| [O1](decisions.md#o1-cost-conscious-design) | Cost-conscious design: prefer low per-video and per-view unit costs | **decided** | 2026-11-07 | D2, every epic's infrastructure |
| [O2](decisions.md#o2-native-apps-viewer-and-studio) | Native apps, viewer and Studio | **decided** | 2026-11-07 | Epics 9–24 |
| [O3](decisions.md#o3-embeds-comments-widget-everything-tiered) | Embeds, comments widget, everything tiered | **decided** | 2026-11-07 | Epics 25–27 |
| [O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans) | Pluggable payment providers, never Stripe, admin-managed plans | **decided** | 2026-11-07 | Epics 24, 27 |
| [O5](decisions.md#o5-ai-moderation-on-cloudflare) | AI moderation on Cloudflare | **decided** | 2026-11-07 | Epic 28 |
| [O6](decisions.md#o6-core-web-completion-epic) | Core web completion epic | **decided** | 2026-11-07 | Epic 29 |
| [O7](decisions.md#o7-start-sprint-a) | Start Sprint A | **decided** | 2026-11-07 | Epic 29 |
| [O8](decisions.md#o8-bunny-token-signing) | Bunny token signing | **decided** | 2026-11-07 | 9.6, Bunny delivery until the R2 move |
| [O9](decisions.md#o9-findings-are-actioned-at-once) | Findings are actioned at once | **decided** | 2026-11-07 | All work |
| [O10](decisions.md#o10-stage-slot-before-production-spec--plan--implement) | Stage slot before production; spec → plan → implement | **decided** | 2026-11-08 | Release pipeline |
| [O11](decisions.md#o11-production-only-from-tags-on-main) | Production only from tags on main | **decided** | 2026-11-08 | Release pipeline |
| [O12](decisions.md#o12-protect-main-merge-own-prs-when-green) | Protect main; merge own PRs when green | **decided** | 2026-11-08 | All repos |
| [O13](decisions.md#o13-signed-in-once-means-signed-in-everywhere) | Signed in once means signed in everywhere | **decided** | 2026-11-08 | Auth, all apps |
| [O14](decisions.md#o14-auth-is-a-separable-sso-provider) | Auth is a separable SSO provider | **decided** | 2026-11-09 | Identity platform, admin content |
| [O15](decisions.md#o15-account-is-only-a-redirect) | `account.*` is only a redirect | **decided** | 2026-11-09 | Account hub |
| [O16](decisions.md#o16-channel-roles-separate-from-site-roles-only-super-admins-transfer-ownership) | Channel roles separate from site roles; only super admins transfer ownership | **decided** | 2026-11-09 | Channel roles, claim/transfer |
| [O17](decisions.md#o17-super-admins-claim-and-assign-official-channels) | Super admins claim and assign official channels | **decided** | 2026-11-09 | Channel claim |
| [O18](decisions.md#o18-four-themes-fawanees-default) | Four themes, Fawanees default | **decided** | 2026-11-09 | Themes |
| [O19](decisions.md#o19-themes-in-the-native-apps-too) | Themes in the native apps too | **decided** | 2026-11-09 | Native themes |
| [O20](decisions.md#o20-buildable-theme-packages-in-admin) | Buildable theme packages in admin | **decided** | 2026-11-10 | Themes |
| [O21](decisions.md#o21-english-default-on-sign-in-and-profile) | English default on sign-in and profile | **decided** | 2026-11-09 | Auth, openauth, account hub |
| [O22](decisions.md#o22-cms-keeps-bknd-under-our-own-admin-screens) | CMS keeps bknd under our own admin screens | **decided** | 2026-11-09 | CMS admin UI |
| [O23](decisions.md#o23-www-is-the-ui-cms-its-admin-both-auth-clients) | www is the UI, CMS its admin; both auth clients | **decided** | 2026-11-08 | CMS/www |
| [O24](decisions.md#o24-cost-dashboard-per-channel-cost-later-opt-in-alerts) | Cost dashboard; per-channel cost later; opt-in alerts | **decided** | 2026-11-08 | Cost monitoring |
| [O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers) | Invite-only uploads with admin-assigned creator tiers. **Replaced on 2026-12-23 by [O47](decisions.md#o47-uploads-are-open-to-every-account)** | superseded | 2026-11-10 | Creator tiers, Epic 27 |
| [O26](decisions.md#o26-always-async-with-admin-visible-errors) | Always async, with admin-visible errors | **decided** | 2026-11-10 | All work |
| [O27](decisions.md#o27-one-short-rule) | One Short rule | **decided** | 2026-11-10 | Shorts |
| [O28](decisions.md#o28-home-timeline-in-weekly-kv-buckets) | Home timeline in weekly KV buckets | **decided** | 2026-11-10 | www home timeline |
| [O29](decisions.md#o29-keep-the-openauth-fork) | Keep the openauth fork | **decided** | 2026-11-07 | Auth |
| [O30](decisions.md#o30-social-media-answers) | Social media answers | **decided** | 2026-11-09 | Social media management |
| [O35](decisions.md#o35-arabic-uses-eastern-arabic-hindi-numerals) | Arabic uses Eastern Arabic (Hindi) numerals ٠–٩ everywhere | **decided** | 2026-11-15 | Every app and email; [Numbers and dates](../guides/numbers-and-dates.md) |
| [O37](decisions.md#o37-with-tier-requests-off-and-no-payment-provider-upgrade-is-an-off-feature) | Requests off and no payment provider: /upgrade is an off feature (404 feature_off, no entry points; the tier still shows in Settings) | **decided** | 2026-11-19 | [AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md), [AUN-SUBS](AUN-SUBS-subscriptions-plan.md) |
| [O38](decisions.md#o38-numbers-never-grouped-in-arabic-counts-compact-from-1000) | Numbers: Arabic never grouped («٤٨٨٧»); counts compact from 1,000, cut not rounded («٤٫٨ ألف», «١٫٢ م»); standalone «١٢ ألفًا»; Arabic separates values with «، »; replaces O35's «٬» and the «مليون» forms | **decided** | 2026-11-21 | Every app and email; [Numbers and dates](../guides/numbers-and-dates.md) |
| [O39](decisions.md#o39-one-features-page-server-enforced) | One Features page in the videos admin for every switchable feature; the server refuses an off feature (`feature_off`) and every client hides it; switches in the search D1, 30 s server bound, 2 min everywhere; admins change most, super admins only Uploads, Creating channels, Live and Caption download for viewers | **decided** | 2026-11-22 | [AUN-FEATURES](AUN-FEATURES-feature-switches.md) |
| [O40](decisions.md#o40-server-written-error-messages) | Server-written error messages: one envelope (`code`, localized `message`, `action`, `retryAfter`, `helpUrl`, `reference`) and one en/ar catalogue; unknown codes show the server's message; `feature_off` carries a message, shown once when an action still reaches an off feature (amends Hidden when off) | **decided** | 2026-11-22 | [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [Product rules](../guides/product-rules.md), every client |
| [O41](decisions.md#o41-creator-support-is-a-gift-0-to-the-platform-never-hold-funds) | Creator support is a gift with nothing unlocked; the platform takes 0% (no fee, margin or float); paid perks only as a separate optional section, default off. "Never hold funds" replaced by [O42](decisions.md#o42-paygood-collects-only-creators-paid-through-a-separate-payout-rail) | **decided** | 2026-11-22 | [AUN-MEMBERS](AUN-MEMBERS-creator-support.md) |
| [O42](decisions.md#o42-paygood-collects-only-creators-paid-through-a-separate-payout-rail) | PayGood only collects support into the organisation's merchant account; creators are paid through a separate payout rail (never Stripe); the organisation holds creators' money in trust, never the owner | **decided** | 2026-11-22 | [AUN-MEMBERS](AUN-MEMBERS-creator-support.md) |
| [O44](decisions.md#o44-one-approval-workflow-system-for-sensitive-admin-changes) | One generic, admin-configurable approval workflow system for sensitive admin changes (propose, approve or reject, effective; rules per action type; diff; append-only log; notices), used instead of one-off approval code; first for creator-support fee changes and payouts | **decided** | 2026-11-23 | [AUN-WORKFLOWS](AUN-WORKFLOWS-approval-workflows.md), [AUN-MEMBERS](AUN-MEMBERS-creator-support.md), [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [AUN-CHANNEL-CLAIM](AUN-CHANNEL-CLAIM-channel-claim-transfer.md) |
| [O45](decisions.md#o45-no-in-app-kids-mode-support-the-systems-parental-controls) | No in-app Kids Mode (no PIN, time limits, curated catalog or child profiles); support the parental controls of Apple, Android, Windows and browsers instead. Supersedes D5 and KIDS-D1 to KIDS-D17 | **decided** | 2026-11-24 | Epic 20, E14, E17 |
| [O46](decisions.md#o46-crypto-stablecoin-payments-are-an-optional-provider-off-by-default) | Crypto (stablecoin) payments are an optional provider, `onchain`, off by default and enabled by a super admin like PayGood; our own adapter and immutable contract, no processor; tiers pay the organization's wallet, creator support goes wallet to wallet (non-custodial); additional to PayGood, every earlier decision stands | **decided** | 2026-12-05 | [AUN-CRYPTO](AUN-CRYPTO-onchain-provider.md), [AUN-SUBS](AUN-SUBS-subscriptions-plan.md), [AUN-MEMBERS](AUN-MEMBERS-creator-support.md) |
| [O47](decisions.md#o47-uploads-are-open-to-every-account) | Uploads are open to every account: new accounts get the Free tier, and Free can create a channel and upload; tiers stay admin-assigned and still set what each account may do. Supersedes O25 | **decided** | 2026-12-23 | [Creator tiers](CHAT-CREATOR-TIERS-creator-tiers.md), [AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md), every app |
| [APPUPD-D15](decisions.md#appupd-d15-public-app-download-pages-on-www-videos-and-studio-default-off-per-platform-toggles) | App downloads pages live on www and videos behind the `appDownloads` admin switch (default off) plus per-app, per-platform visibility toggles; Studio mentions Studio; phones mention mobile apps and computers mention desktop apps | **decided** | 2026-12-02 | [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md), www, videos, admin |
| [APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store) | Studio for Mac ships through the Mac App Store and TestFlight, not as a direct download; the Sparkle self-update plan is dropped | **decided** | 2026-12-23 | [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md), [E19](E19-studio-desktop.md) |
| [APPUPD-D16](decisions.md#appupd-d16-not-signed-does-not-mean-preview) | Release channel (stable, beta, preview) is derived only from pre-release flags/version tags, never from code-signing status; unsigned installers show plain unknown-publisher help text only where `!osSigned` | **decided** | 2026-12-02 | [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md), www, videos |
| [APPUPD-D18](decisions.md#appupd-d18-open-in-app-goes-under-the-video) | The "Open in app" bar for Android phones stands in the page under the video, not fixed at the bottom of the screen | **decided** | 2026-12-31 | [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md), videos |
| [RPT-1](decisions.md#rpt-1-a-ban-over-an-item-that-is-gone) | A ban over an item that is gone: a report with no recorded owner says nothing about who made it | **decided** (by the orchestrator) | 2026-11-25 | Content reports (Epic 6) |
| [RPT-2](decisions.md#rpt-2-the-data-export-has-the-outcome-of-ones-own-reports) | The data export has the outcome of one's own reports and its date | **decided** (by the orchestrator) | 2026-11-25 | Content reports (Epic 6), data export |
| [TIER-O34](decisions.md#tier-o34-admins-pick-the-default-tier) | Stored tier for every account; Free is the one minimum tier and the default | **decided** | 2026-11-15 | Creator tiers, AUN-TIER-REQUESTS |
| [TIER-O35](decisions.md#tier-o35-the-upgrade-page-mode-has-two-inputs) | The Upgrade page mode has two inputs (provider enabled, Allow tier requests) | **decided** | 2026-11-15 | AUN-SUBS, AUN-TIER-REQUESTS |
| [TP-D1](decisions.md#tp-d1-delete-the-winappdriver-uitests-stub) | Delete the archived WinAppDriver `AlUmmahNow.VisualImporterUno.UITests` stub | **decided** | 2026-11-23 | [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-2`, `TP-3`) |
| [TP-D2](decisions.md#tp-d2-follow-maktaba-encoder-policy) | Follow Maktaba's encoder policy in Tools (OS-scoped hardware-first incl. Linux VA-API `/dev/dri/renderD*`, 0.2 s test-encode probe, `refusedSession` 30 s pause + 30 s fallback window) plus `TOOLS_ENCODER`, Windows AMF/MF, `libopenh264`, and local output verification | **decided** | 2026-11-23 | [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-4`), [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-12, TA-19) |
| [TP-D3](decisions.md#tp-d3-keep-1080p-default-with-off-by-default-720p-lecture-resolution-limit) | Keep 1080p now; add an admin setting to limit lectures to 720p, off by default, for use only when R2 rendition storage passes ~10 TB | **decided** | 2026-11-23 | [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-4`), [AUN-COST](AUN-COST-cost-monitoring.md), `apps/media` |
| [TP-D4](decisions.md#tp-d4-remove-legacy-bunny-client-code-from-tools-now) | Remove the old Bunny client code from `AlUmmahNowTools` now (do not wait for TA-14) in a dedicated PR after auditing callers | **decided** | 2026-11-23 | [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-5`, `TP-6`), [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-14) |
| [TP-D5](decisions.md#tp-d5-cross-platform-folder-watcher-without-localdb) | Cross-platform folder watcher (Windows, macOS, Linux, nothing extra to install); drop SQL Server LocalDB | **decided** | 2026-11-23 | [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-7`), [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-14) |
| [TP-D6](decisions.md#tp-d6-renditions-are-not-capped-by-the-size-of-the-source) | Best quality stays: no rendition is capped by the size of its source, on the server or in Tools | **decided** | 2026-12-26 | [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-4`), [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-12) |
| [AH-D1](decisions.md#ah-d1-laws-and-store-rules-in-the-help) | Laws and store rules in the admin help: stated as facts with the official source linked and a "not legal advice" footer | **decided** | 2026-12-03 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [AH-D2](decisions.md#ah-d2-who-edits-the-help-text) | Who edits the admin help text: defaults in code; admins may override any entry from the admin. **Replaced on 2026-12-09 by [AH-D3](decisions.md#ah-d3-no-overrides-the-wiki-is-the-only-source)** | superseded | 2026-12-03 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [AH-D3](decisions.md#ah-d3-no-overrides-the-wiki-is-the-only-source) | Admin help text comes only from the wiki's `help/` folder: no in-admin editing, no emergency override; a fix is a wiki PR | **decided** | 2026-12-09 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [AH-D4](decisions.md#ah-d4-a-merged-change-shows-within-15-minutes-everywhere) | A merged help change shows in every environment (QA, stage, production) within 15 minutes, with no release: a scheduled, queued sync job with retry, a DLQ, Sync now and step progress | **decided** | 2026-12-09 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [AH-D5](decisions.md#ah-d5-every-admin-sees-every-help-page-tagged-by-role) | Every admin sees every help page, tagged with the roles that can use it; nothing is hidden by role | **decided** | 2026-12-09 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [AH-D6](decisions.md#ah-d6-no-guided-tours-in-the-admin) | No guided tours in the admin | **decided** | 2026-12-09 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [AH-D7](decisions.md#ah-d7-no-was-this-helpful-feedback) | No "Was this helpful?" feedback in the admin help | **decided** | 2026-12-09 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [AH-D8](decisions.md#ah-d8-pictures-on-every-page-article-and-task-guide) | Pictures on every page article and task guide: 8 versions from the real admin on the local stack, sample data only, stored in the wiki, refreshed on each release | **decided** | 2026-12-09 | [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) |
| [FR-D2](decisions.md#fr-d2-a-pinned-featured-video-is-the-featured-video) | A pinned featured video is the featured video for everyone it targets, watched or not, whatever the surface's Manual/Automatic setting (overrides F2 for pins; the mode no longer hides pins). A pinned rail video takes its slot when it is published and fits the row; a pin that can't is never dropped silently | **decided** | 2026-12-10 | [AUN-FEED-RANKING](AUN-FEED-RANKING-home-explore-featured.md) §3.2, [Epic 7](E07-content-discovery.md#discovery-ranking) |
| [FR-D](decisions.md#fr-d-ranking-featured-related-and-randomness-the-recommended-values) | Home, Explore and featured ranking: every recommendation in the spec (R1–R16, F1–F12, RV1–RV10, RD1–RD7) stands as decided; admins may retune values later | **decided** | 2026-12-03 | [AUN-FEED-RANKING](AUN-FEED-RANKING-home-explore-featured.md) |
| [AUN-SCHOLAR-SITES](AUN-SCHOLAR-SITES-scholar-sites.md#12-decisions-for-the-owner) | White-label scholar sites (every decision SS1–SS18 answered by the owner on 2026-11-13, revision 9) | **decided** | 2026-11-13 | Scholar sites phases 1–3, the shared post and block schema |
| [LIC](decisions.md#lic-repo-licence-for-core-and-the-app-repos) | Repo licence for Core and the app repos | **open** | 2026-11-08 | Core 1.0, app repos |
| [GDPR](decisions.md#gdpr-gdpr-defaults-retention-consent) | GDPR defaults (retention, consent) | **open** | 2026-11-07 | Epic 1 story 1.3 |
| [AUN-AGENTS](decisions.md#agent-access-aun-agents) | Agent access (decisions `AGT-D1`–`AGT-D13`: stateless KV MCP + DO-free `2025-11-25` compat; conditional MCP Apps; open CIMD with strict validation, tier/revocation gates & audited denylist; `agentAccess` opt-in; explicit channel; caller + owner tiers; upload visibility defaults; `RequestOrigin` `m2m` + `clientId`; Service Binding + RFC 8693; 30d soft delete only, no permanent deletes; masked secrets; filtered `tools/list` + `403` step-up) | **decided** (owner answers `2026-12-02`; `AGT-D2` gated on CSP spike) | 2026-12-02 | [AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md) |
| [AUN-AGENTS-LOCAL](decisions.md#agent-access-aun-agents) | Agents driving desktop Studio (decisions `AGT-D14`–`AGT-D23`: the `aun` CLI over a same-user pipe/socket, off per computer, approve once per agent app, Studio's own sign-in with a reported agent marker, allowed folders, banner + Stop, `aun` opens Studio, Mac App Intents, no agent model downloads; `AGT-D18`: Studio does it) | **decided** (owner answers 2026-12-02; `AGT-D18` 2026-12-03) | 2026-12-03 | [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md) |

## Native apps and platform (D-series, `docs/native-apps/EPICS.md` §9)

### D1: App stack

**Status:** decided · **Date:** 2026-11-08

Native everywhere: Swift (Apple incl. macOS), Kotlin (Android/TV), C# (Windows WinUI 3, Linux GTK 4, Tizen), shared Rust core, webOS as web. The owner overruled the earlier TypeScript/Tauri/.NET-Uno proposals (chat 2026-11-08 15:19 UTC, position 6381); recorded in PR #323.

**Blocks / affects:** Epics 11–19, 23, 30

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)

### D2: Video delivery

**Status:** decided · **Date:** 2026-11-10 · **Page:** [D2-video-delivery.md](D2-video-delivery.md)

**R2 + Cloudflare CDN.** Confirmed in writing by Cloudflare Support: HLS stored in R2 and served through a custom domain on our zone meets the CDN Service-Specific Terms on a self-serve plan (Workers Paid / Pro) while R2 is subscribed; no published usage level forces Enterprise. Cloudflare Stream ruled out. Details on the [D2 page](D2-video-delivery.md). Chat: the owner pasted Cloudflare's written reply on 2026-11-10 16:55 UTC (position 15208).

**Blocks / affects:** Was blocking 9.6 (R2 adapter), Epic 14 (downloads), D3 and through it Epics 17, 18.7 and 19.7, D11, and E4 (embed delivery cost). All unblocked now; the migration itself is AlUmmahNow#687.

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md); [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686) (merged 2026-11-10 as `f4cca7db`); [AlUmmahNow#687](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/687)

### D3: Live provider

**Status:** decided · **Date:** 2026-11-11 · **Page:** [D3-live-provider.md](D3-live-provider.md)

**Decided 2026-11-11:** both providers (Bunny Stream Live and self-hosted) ship to production together, new streams are assigned round-robin, and the choice is made on data. Built in [#867](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/867), [#871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/871) and [#872](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/872). Earlier history: **unblocked** once D2 was decided. Recommendation: self-hosted RTMP/SRT ingest → HLS in the same R2 bucket (instead of Bunny Stream Live, which is in preview). **Owner decision pending.** Details on the [D3 page](D3-live-provider.md). Earlier (2026-11-07 02:04 UTC) the assistant had called Bunny Stream Live the best fit.

**Blocks / affects:** Epic 17, 18.7, 19.7, 29.17 chat, 28.12, live-streaming Phase 2

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md); [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686) (merged 2026-11-10 as `f4cca7db`)

### D4: Monetisation

**Status:** decided · **Date:** 2026-11-08, changed by the owner 2027-01-01

None at launch. Payments parts of Epic 27 deferred.

**Changed 2027-01-01 (owner), for direct sponsorships only:** "ads from admin, mainly sponsorships, not Google ads nor other services, direct managed ads by us", "We don't need advertising sdks". Our own team places ads from the admin: mainly paid sponsorships, and also promotions for our own other apps. No ad networks, no advertising SDKs. What the ads may do is written in the Privacy Policy and the Terms; when the store answers change is in [Store compliance](../guides/store-compliance.md#ads-and-sponsorships). The rest of D4 stands.

**Blocks / affects:** Epic 24, 27.6 provider management, 27.7, P1

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md); [docs/specs/EPIC-27-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-27-PLAN.md)

### D5: Kids content policy

**Status:** rejected, superseded by [O45](#o45-no-in-app-kids-mode-support-the-systems-parental-controls) · **Date:** 2026-11-24 (asked 2026-11-08)

The recommendation was a moderator-curated allow-list with age bands 3–6 and 7–12. The owner decided on 2026-11-24 that there is no curated kids catalog.

**Blocks / affects:** nothing

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)

### D6: Fonts

**Status:** open · **Date:** 2026-11-08

Tokens carry IBM Plex Sans Arabic + Plex and Noto Kufi Arabic + Inter (both OFL); active pair is `system` until the owner chooses.

**Blocks / affects:** 10.2, 30.6

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md); [docs/native-apps/EPIC-10-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPIC-10-PLAN.md); [AlUmmahNow#365](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/365)

### D7: Prayer-time data

**Status:** decided · **Date:** 2026-11-23

**Owner decision:** prayer times come from an online API through our anonymous, cached city proxy. The device sends only the city, the month window, the method and the Asr method; never a user id, cookies or exact coordinates. The Worker calls AlAdhan first with the city's coordinates, caches per city and fixed month window, and serves the cache or a clear error during an outage, never invented times. The Hijri date comes from the same API and cache. Epic 21 records this as [E21-D1](E21-islamic-experience.md#e21-d1--prayer-times) and [E21-D2](E21-islamic-experience.md#e21-d2--hijri-date); its other decisions are E21-D3 to E21-D9 in the same section.

This replaces the earlier on-device-calculation recommendation. Research: `research/prayer-times-2026-11-23.md`.

**Blocks / affects:** 21.1, 21.2

**Sources:** [Epic 21 §3](E21-islamic-experience.md#3-prayer-times-and-hijri-the-city-proxy); [AlAdhan API](https://aladhan.com/prayer-times-api); [AlAdhan terms](https://aladhan.com/credits-and-terms)

### D8: Brand naming

**Status:** open · **Date:** 2026-11-08

Confirm "Lamahat", "Sakinah", "Fanous" and Arabic forms. ("Ummah Kids" is no longer needed: [O45](#o45-no-in-app-kids-mode-support-the-systems-parental-controls).) "Fanous" used for the token package meanwhile.

**Blocks / affects:** Epics 10, 12, 15

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md); [AlUmmahNow#365](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/365)

### D9: Linux UI toolkit for C#

**Status:** decided · **Date:** 2026-11-08

GTK 4 + libadwaita via Gir.Core 0.8.1, not Avalonia: the Desktop CI spike found the editor (19.5) feasible with a small native shim. Decided by the spike's finding (2026-11-08 18:25 UTC); the owner didn't explicitly confirm.

**Blocks / affects:** Epics 16, 19 (Linux)

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md); [AlUmmahNowDesktop/docs/D9-FINDING.md](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/blob/0bc3371825c4533b416d77293bf3a55e33e92c75/docs/D9-FINDING.md)

### D10: Transcription location

**Status:** decided · **Date:** 2026-11-14

**Decision (owner, 2026-11-14: "desktop decisions we do it", accepting the recommendation):** transcription runs on the server by default (Workers AI Whisper turbo plus the Quran layer). The desktop Studio also offers free on-device transcription (Core's whisper.cpp) as an option. Both produce the same caption draft, which the creator edits and publishes.

Earlier recommendation (2026-11-08): hybrid (on-device desktop and short mobile clips; server-side Workers AI for long uploads and web).

Evidence (2026-11-11, [AUN-CAPTIONS](AUN-CAPTIONS-transcription-translation.md)):
- **Server:** Workers AI Whisper turbo costs $0.00051 per minute. Raw WER was 6% on Quran recitation and 13% on English.
- **Desktop:** Core's whisper.cpp turbo q5_0 on an M3 Ultra ran at 40× real time on GPU and 3× on CPU. Raw Quran WER was worse (33%), 7.6% after the Quran layer.
- **Spec proposal:** server by default, plus a free on-device option in the desktop Studio. Phones are not measured yet.

**Blocks / affects:** 18.9, 19.4, 30.4, 28.7

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)

### D11: Who encodes renditions

**Status:** decided · **Date:** 2026-11-14

**Decision (owner, 2026-11-14: "desktop decisions we do it", accepting the recommendation):** the server encodes renditions by default. The desktop Studio can pre-encode renditions locally as an option; the server verifies them before use and falls back to its own encode when they fail verification.

Earlier recommendation (2026-11-08): server by default; desktop pre-encode as an option once D2 settles. D2 is now settled.

**Blocks / affects:** 19.3

**Sources:** [docs/native-apps/EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/native-apps/EPICS.md)

## Plans, payments and embeds (`docs/specs/EMBEDS-COMMENTS-TIERS.md` §7)

### T1: Plans are admin-managed

**Status:** decided · **Date:** 2026-11-07

Plans are custom and fully admin-managed in admin-web (create, version, price, publish, retire). The Free/Plus/Pro/Institution table is seed data only.

**Blocks / affects:** Epic 27, every tiered feature

**Sources:** [docs/specs/EMBEDS-COMMENTS-TIERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EMBEDS-COMMENTS-TIERS.md)

### T2: Billing provider

**Status:** decided · **Date:** 2026-11-07

Pluggable `PaymentProvider` interface; manual provider always present; app-store adapters for IAP. **Never Stripe.**

Built 2026-11-14 under [AUN-SUBS](AUN-SUBS-subscriptions-plan.md), off by default: a PayGood adapter behind one interface (a Paddle adapter was removed 2026-11-19, P1), a `manual` provider for complimentary tiers, and a test provider for QA and local only. The build brief suggested Stripe, but this decision stands, so Stripe is not used. Creator tiers are the plans (no separate Epic 27 plans). [P1](#p1-first-paid-providers) is decided: PayGood only, off until the owner enables it.

**Blocks / affects:** 27.7, Epic 24

**Sources:** [docs/specs/EMBEDS-COMMENTS-TIERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EMBEDS-COMMENTS-TIERS.md)

### P1: First paid providers

**Status:** decided · **Date:** 2026-11-19

**PayGood only, off until the owner enables it** (owner, 2026-11-19: *"only PayGood, and off"*).

- PayGood is the one payment provider. It ships off: no provider is enabled until the owner turns it on in the videos admin Payments page.
- Paddle, built 2026-11-14 from the pending [S16](AUN-SUBS-subscriptions-plan.md) shortlist while P1 was open, was never the owner's choice. It was removed completely ([AlUmmahNow#1653](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1653)): adapter, webhook route, admin settings (tax category and tax mode included), copy, tests and docs. Search migration 0067 drops any stored Paddle config.
- The provider framework, `manual` (complimentary tiers) and the QA/local test provider stay. Never Stripe ([T2](#t2-billing-provider)).

Earlier wording (2026-11-07): pick one global merchant-of-record plus 1–2 MENA gateways by the 27.7 criteria; waits on D4.

**Blocks / affects:** 27.7

**Sources:** [docs/specs/EMBEDS-COMMENTS-TIERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EMBEDS-COMMENTS-TIERS.md)

### E1: Embed host domain

**Status:** deferred · **Date:** 2026-11-07

Spec: `embed.alummahnow.net`. v1 serves `{videos host}/embed/...` instead (EMB-D1); the move is queued.

**Blocks / affects:** 25.4

**Sources:** [docs/specs/EMBEDS-COMMENTS-TIERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EMBEDS-COMMENTS-TIERS.md); [docs/embeds/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/embeds/PLAN.md)

### E2: Default thread scope

**Status:** open · **Date:** 2026-11-07

Recommendation: `shared` (one community per video). v1 ships the shared thread only.

**Blocks / affects:** 26.4

**Sources:** [docs/specs/EMBEDS-COMMENTS-TIERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EMBEDS-COMMENTS-TIERS.md)

### E3: Guest commenting

**Status:** open · **Date:** 2026-11-07

Recommendation: off by default; Pro+ with pre-moderation.

**Blocks / affects:** 26

**Sources:** [docs/specs/EMBEDS-COMMENTS-TIERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EMBEDS-COMMENTS-TIERS.md)

### E4: Delivery cost for embeds

**Status:** open · **Date:** 2026-11-07

Tie to D2 (now decided: R2 + CDN); meter per Site for fair use.

**Blocks / affects:** 25.9

**Sources:** [docs/specs/EMBEDS-COMMENTS-TIERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EMBEDS-COMMENTS-TIERS.md)

### EMB-D1: Embeds on the videos host

**Status:** decided · **Date:** 2026-11-07

Embeds served at `{videos host}/embed/...`, not yet `embed.alummahnow.net`.

**Blocks / affects:** 25.4

**Sources:** [docs/embeds/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/embeds/PLAN.md)

### EMB-D10: Discussions v1 read-only

**Status:** decided · **Date:** 2026-11-07

Epic 26 ships read-only first; posting needs a public OAuth client, Sites, moderation, anti-abuse (queued #261).

**Blocks / affects:** Epic 26

**Sources:** [docs/embeds/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/embeds/PLAN.md)

### EMB-D11: No signed-in embeds in v1

**Status:** decided · **Date:** 2026-11-07

Third-party cookies are blocked; the popup + token design waits on the auth client work.

**Blocks / affects:** 26

**Sources:** [docs/embeds/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/embeds/PLAN.md)

### EMB-D12: Embeds consult no entitlement in v1

**Status:** decided · **Date:** 2026-11-07

Everything in v1 is on every plan's Free tier until Epic 27 exists.

**Blocks / affects:** 25.6, 27

**Sources:** [docs/embeds/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/embeds/PLAN.md)

### Q27-1: Epic 27 is plumbing only

**Status:** decided · **Date:** 2026-11-08

Payment parts deferred per D4.

**Blocks / affects:** 27

**Sources:** [docs/specs/EPIC-27-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-27-PLAN.md)

### Q27-2: "Available on {plan}" is plain text

**Status:** decided · **Date:** 2026-11-08

No link and no price shown.

**Blocks / affects:** 27 UI

**Sources:** [docs/specs/EPIC-27-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-27-PLAN.md)

### Q27-3: Who manages plans

**Status:** decided · **Date:** 2026-11-08

Only `admin` and `super_admin` until `billing_admin` / `billing_viewer` exist (AlUmmahNowAuth#227).

**Blocks / affects:** 27.6

**Sources:** [docs/specs/EPIC-27-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-27-PLAN.md)

### Q27-4: Free has real limits

**Status:** decided · **Date:** 2026-11-08

Free plan has real limits; existing content is grandfathered.

**Blocks / affects:** 27.4

**Sources:** [docs/specs/EPIC-27-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-27-PLAN.md)

## AI moderation (`docs/specs/AI-MODERATION.md` §13)

### M1: Extension classifier model

**Status:** open · **Date:** 2026-11-07

Pick by golden-set eval (Arabic precision first); default `llama-4-scout-17b-16e-instruct` meanwhile.

**Blocks / affects:** Epic 28

**Sources:** [docs/specs/AI-MODERATION.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/AI-MODERATION.md); [docs/specs/EPIC-28-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-28-PLAN.md)

### M2: Auto-hide scope

**Status:** open · **Date:** 2026-11-07

Only spam/scam (high confidence + low trust) and CSAM matches; everything else hold-for-review. AI never deletes.

**Blocks / affects:** Epic 28

**Sources:** [docs/specs/AI-MODERATION.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/AI-MODERATION.md); [docs/specs/EPIC-28-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-28-PLAN.md)

### M3: `religious_authenticity` flags

**Status:** open · **Date:** 2026-11-07

Opt-in, scholar-review queue only; never auto-action.

**Blocks / affects:** Epic 28

**Sources:** [docs/specs/AI-MODERATION.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/AI-MODERATION.md); [docs/specs/EPIC-28-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-28-PLAN.md)

### M4: CSAM coverage for R2-served media

**Status:** open · **Date:** 2026-11-07

Confirm with Cloudflare whether the CSAM tool covers R2 custom-domain traffic; else perceptual hashing on upload. Relevant again now that D2 puts video on R2.

**Blocks / affects:** Epic 28

**Sources:** [docs/specs/AI-MODERATION.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/AI-MODERATION.md); [docs/specs/EPIC-28-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-28-PLAN.md)

### M5: Reviewer staffing & SLAs

**Status:** open · **Date:** 2026-11-07

E.g. 1 h for violent extremism/CSAM, 24 h for the rest. Nobody on call yet.

**Blocks / affects:** Epic 28

**Sources:** [docs/specs/AI-MODERATION.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/AI-MODERATION.md); [docs/specs/EPIC-28-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-28-PLAN.md)

### M6: Transparency reporting

**Status:** open · **Date:** 2026-11-07

Publish periodic moderation stats (en/ar).

**Blocks / affects:** Epic 28

**Sources:** [docs/specs/AI-MODERATION.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/AI-MODERATION.md); [docs/specs/EPIC-28-PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/EPIC-28-PLAN.md)

## Social media management (`docs/specs/social-media-management.md` §19)

### SM-1: Network priority

**Status:** decided · **Date:** 2026-11-09

Facebook and X first, then Telegram, Instagram, YouTube, TikTok, Threads, LinkedIn, Bluesky, Mastodon; share kits for WhatsApp Channels and Snapchat.

**Blocks / affects:** Social media management

**Sources:** [docs/specs/social-media-management.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/social-media-management.md)

### SM-2: X link-post cost

**Status:** decided · **Date:** 2026-11-09

Default everywhere is the video itself posted natively; on X the watch link is an opt-in reply showing its $0.20 price; platform-wide X spend cap (admin-configurable; starts at $0 in code).

**Blocks / affects:** Social media management

**Sources:** [docs/specs/social-media-management.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/social-media-management.md)

### SM-3: Default for auto-posts

**Status:** decided · **Date:** 2026-11-09

Whole video, Short and Link post offered equally per account; no automatic fallback to a link.

**Blocks / affects:** Social media management

**Sources:** [docs/specs/social-media-management.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/social-media-management.md)

### SM-4: Legal entity

**Status:** decided · **Date:** 2026-11-09

No entity exists. Ship what works without one; Meta networks only for own accounts + a 50-channel beta.

**Blocks / affects:** Social media management

**Sources:** [docs/specs/social-media-management.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/social-media-management.md)

### SM-5: Async work and errors (standing rule)

**Status:** decided · **Date:** 2026-11-09

Always async: queues, retry, DLQ; failures flag the admin Errors page.

**Blocks / affects:** Social media management

**Sources:** [docs/specs/social-media-management.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/social-media-management.md)

### SM-6: Register a business for Meta?

**Status:** decided · **Date:** 2026-11-14

No. The owner: *"no auto post to meta"*. No Facebook, Instagram or Threads auto-posting and no Meta Business Verification. Auto-post covers X, Telegram, Bluesky and Mastodon.

For creators who use a scheduler, the owner: *"if someone uses hootsuite or similar we need to be able help them somehow"*. So every channel gets RSS feeds, link previews (Open Graph, Twitter cards, oEmbed), signed webhooks and a Studio share kit, with a help page for Hootsuite and Buffer. A scheduler can then post to Meta networks for the creator.

(Recommendation before the decision: Business Verification would unlock Facebook/Instagram/Threads for every channel.)

**Blocks / affects:** Social media management

**Sources:** [docs/specs/social-media-management.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/specs/social-media-management.md)

## Quran Foundation terms ([AUN-CAPTIONS](AUN-CAPTIONS-transcription-translation.md))

### QF1: Quran Foundation content use

**Status:** decided · **Date:** 2026-11-22 (attribution format updated 2026-11-23)

**Decision (Quran Foundation's written answers, 2026-11-21, 2026-11-22 and 2026-11-23):**
- **Captions:** store verse keys and our own timestamps only. Text and translation are loaded when a track is served, from the Content API or from our Content Sync copy, which is synced at least every 7 days. Nothing else from QF is kept for more than a week.
- **The derived index** (normalised words + locations, built from the Content Sync copy) is allowed for matching. **It is never used to train, fine-tune or evaluate a machine-learning or AI model.** The same applies to the synced text and QF timings. Tests and evals use synthetic fixtures only.
- **`mushafs:4`** (Uthmani Hafs) is synced. Its `mushaf_word` rows, linked by `word_id`, cut verses into words and are not stored twice.
- **Subtitle downloads:** a viewer may download one video's subtitle file. The verse text is filled at download time, unaltered, and the attribution and edition go inside the file.
  - **Viewer downloads: built, off by owner decision 2026-11-22.** QF allows it, but the owner chose to ship it switched off: an admin switch (`viewerCaptionDownload`, default off) hides the player's row. While it is off, only the video's owner, its channel's caption editors and admins download, from Studio ([AlUmmahNow#1735](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1735), merged 2026-11-22, not released yet).
- **Offline device copies** are allowed when refreshed from our synced backend at least every 7 days. A copy expires only when a refresh is missed.
- **Web pages and JSON-LD** may carry verse text that is rendered fresh.
- **Every call to QF:** on HTTP 429, back off and honour `Retry-After`. Use granular scopes, and access QF only from the backend.
- **Attribution** (QF 2026-11-23, replacing the full line everywhere): next to the captions (and wherever QF text shows), the short credit "Source: Quran Foundation" / «المصدر: مؤسسة القرآن», linked to https://quran.foundation/. The full line, "Quran data provided by Quran Foundation (https://quran.foundation/)", with the name of each translation edition used, goes on a page viewers can easily reach: the web Credits page (`/{locale}/credits`), and inside downloaded files. QF's words: "Yes, a shorter format is fine. Next to the captions, a short credit such as 'Source: Quran Foundation', linked to https://quran.foundation/, is enough. Please show the full line, 'Quran data provided by Quran Foundation (https://quran.foundation/)', together with the name of each translation edition you use, on a page viewers can easily reach, such as your FAQ or the page footer." ([QF FAQ](https://api-docs.quran.foundation/docs/tutorials/faq#what-attribution-or-copyright-information-should-i-show); [AlUmmahNow#1767](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1767))

**Blocks / affects:** AUN-CAPTIONS, TOOLS-ADMIN, DISCOVERY, any feature that shows Quran text

**Sources:** AlUmmahNow spec `docs/specs/TRANSCRIPTION-TRANSLATION.md` §9.5–9.6; [AlUmmahNow#1716](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1716), [AlUmmahNow#1722](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1722), [AlUmmahNow#1734](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1734), [AlUmmahNow#1735](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1735)

## Owner decisions and standing rules recorded only in chat (O-series, wiki IDs)

### O1: Cost-conscious design

**Status:** decided · **Date:** 2026-11-07

Cost-conscious design: prefer low per-video and per-view unit costs. Basis of D2.

**Blocks / affects:** D2, every epic's infrastructure

**Sources:** [AlUmmahNow#892](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/892), [AlUmmahNow#686](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/686)

### O2: Native apps, viewer and Studio

**Status:** decided · **Date:** 2026-11-07

"Spec epics for native apps on all platforms… both player apps and studio apps, get inspiration from youtube" → Epics 9–24.

**Blocks / affects:** Epics 9–24

**Sources:** [AlUmmahNow#164](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/164), [AlUmmahNow#323](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/323)

### O3: Embeds, comments widget, everything tiered

**Status:** decided · **Date:** 2026-11-07

Embeds with comments for third-party sites; all features have tiers built in for a future subscription system; videos shareable with our player → Epics 25–27.

**Blocks / affects:** Epics 25–27

**Sources:** [AlUmmahNow#164](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/164)

### O4: Pluggable payment providers, never Stripe, admin-managed plans

**Status:** decided · **Date:** 2026-11-07

"Plugable payment providers, never stripe, custom tier plans admin managed." Overrode an assistant suggestion of Stripe made minutes earlier; recorded as T1/T2.

**Blocks / affects:** Epics 24, 27

**Sources:** [AlUmmahNow#164](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/164)

### O5: AI moderation on Cloudflare

**Status:** decided · **Date:** 2026-11-07

"Spec using ai from cloudflare for moderation and flagging" → Epic 28.

**Blocks / affects:** Epic 28

**Sources:** [AlUmmahNow#164](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/164)

### O6: Core web completion epic

**Status:** decided · **Date:** 2026-11-07

Channels, posting, comments, profiles, likes, search, subscriptions and explore were incomplete and unowned → Epic 29 with Sprints A/B/C.

**Blocks / affects:** Epic 29

**Sources:** [AlUmmahNow#164](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/164)

### O7: Start Sprint A

**Status:** decided · **Date:** 2026-11-07

"Yes start on e spint a." Done and on QA the same day.

**Blocks / affects:** Epic 29

**Sources:** [AlUmmahNow#168](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/168), [AlUmmahNow#169](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/169), [AlUmmahNow#170](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/170)

### O8: Bunny token signing

**Status:** decided · **Date:** 2026-11-07

"Make it sign": Bunny embed-view token authentication with directory tokens, behind `BUNNY_SIGN_URLS`; prod key added the same evening. Today's 9.6 playback adapter wraps `lib/bunny-signing.ts`.

**Blocks / affects:** 9.6, Bunny delivery until the R2 move

**Sources:** [AlUmmahNow#182](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/182)

### O9: Findings are actioned at once

**Status:** decided · **Date:** 2026-11-07

Every finding is delegated right away or filed as a `queue` issue.

**Blocks / affects:** All work

**Sources:** Owner decision, 2026-11-07 (no public record yet)

### O10: Stage slot before production; spec → plan → implement

**Status:** decided · **Date:** 2026-11-08

Production gets a tested stage slot then a switch; CI tests for every app; data changes need migrations and checks.

**Blocks / affects:** Release pipeline

**Sources:** [AlUmmahNow#203](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/203), [AlUmmahNow#248](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/248)

### O11: Production only from tags on main

**Status:** decided · **Date:** 2026-11-08

Deploy production only from main through CI, using tags to control when.

Exception (2026-11-23): AlUmmahNowAuth releases on every merge to `main` ([AUTH-R6](AUTH-R6-auth-release.md), AR6-D2). openauth publishes on merge to `master`.

**Blocks / affects:** Release pipeline

**Sources:** [AlUmmahNow#286](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/286)

### O12: Protect main; merge own PRs when green

**Status:** decided · **Date:** 2026-11-08

PRs required; agents merge when tests pass.

**Blocks / affects:** All repos

**Sources:** [AlUmmahNow#211](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/211), [AlUmmahNow#286](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/286)

### O13: Signed in once means signed in everywhere

**Status:** decided · **Date:** 2026-11-08

Every app uses SSO; the website shows all signed-in accounts.

**Blocks / affects:** Auth, all apps

**Sources:** [AlUmmahNowAuth#254](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/254), [AlUmmahNowUI#14](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/14)

### O14: Auth is a separable SSO provider

**Status:** decided · **Date:** 2026-11-09

Auth can be split out for other sites; auth and videos are separate apps; the videos admin doesn't link to auth; videos bans don't touch auth; videos admins send moderation requests to auth admins.

**Blocks / affects:** Identity platform, admin content

**Sources:** [AlUmmahNowAuth#275](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/275)

### O15: `account.*` is only a redirect

**Status:** decided · **Date:** 2026-11-09

`account.alummahnow.net` redirects to `profile.auth`; keep both DNS records. Scaled down a full account hub proposal.

**Blocks / affects:** Account hub

**Sources:** [AlUmmahNowAuth#253](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/253)

### O16: Channel roles separate from site roles; only super admins transfer ownership

**Status:** decided · **Date:** 2026-11-09

Owners can add admins but not transfer ownership; channel roles are unrelated to site roles.

**Blocks / affects:** Channel roles, claim/transfer

**Sources:** [AlUmmahNow#462](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/462)

### O17: Super admins claim and assign official channels

**Status:** decided · **Date:** 2026-11-09

Spec rev 2 is the [AUN-CHANNEL-CLAIM](AUN-CHANNEL-CLAIM-channel-claim-transfer.md) page (2026-11-23); the admin transfer exists and handle tools are Phase A.

**Blocks / affects:** Channel claim

**Sources:** [AlUmmahNow#460](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/460)

### O18: Four themes, Fawanees default

**Status:** decided · **Date:** 2026-11-09

Lantern, Zujaj, Nahas, Fawanees; Fawanees as main in production. Switching "with a deploy, not realtime" (see conflict on the themes page).

**Blocks / affects:** Themes

**Sources:** [AlUmmahNow#455](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/455), [AlUmmahNow#492](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/492)

### O19: Themes in the native apps too

**Status:** decided · **Date:** 2026-11-09

"I meant APPs, player APPs, native APPs."

**Blocks / affects:** Native themes

**Sources:** [AlUmmahNowApple#13](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/13), [AlUmmahNow#500](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/500)

### O20: Buildable theme packages in admin

**Status:** decided · **Date:** 2026-11-10

Each theme a JSON file and folder, a package, built in an admin theme builder.

**Blocks / affects:** Themes

**Sources:** [AlUmmahNow#564](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/564), [AlUmmahNow#587](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/587)

### O21: English default on sign-in and profile

**Status:** decided · **Date:** 2026-11-09

Sign-in and profile pages render RTL/LTR from a parameter, **English unless `?lang=ar`**, with no Accept-Language or cookie fallback.

**Blocks / affects:** Auth, openauth, account hub

**Sources:** [AlUmmahNowAuth#261](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/261), [openauth#21](https://github.com/Al-Ummah-Now/openauth/pull/21)

### O22: CMS keeps bknd under our own admin screens

**Status:** decided · **Date:** 2026-11-09

"Bknd UI is bad… I am with option one."

**Blocks / affects:** CMS admin UI

**Sources:** [AlUmmahNowCMS#21](https://github.com/Al-Ummah-Now/AlUmmahNowCMS/pull/21)

### O23: www is the UI, CMS its admin; both auth clients

**Status:** decided · **Date:** 2026-11-08

www hosts videos from the videos app through CMS and the embeds work.

**Blocks / affects:** CMS/www

**Sources:** [AlUmmahNowCMS#6](https://github.com/Al-Ummah-Now/AlUmmahNowCMS/pull/6), [AlUmmahNowUI#2](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/2)

### O24: Cost dashboard; per-channel cost later; opt-in alerts

**Status:** decided · **Date:** 2026-11-08

Alerts are register-based for admins who ask, and cover only our Workers.

**Blocks / affects:** Cost monitoring

**Sources:** [AlUmmahNow#266](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/266)

### O25: Invite-only uploads with admin-assigned creator tiers

**Status:** superseded on 2026-12-23 by [O47](#o47-uploads-are-open-to-every-account) · **Date:** 2026-11-10

"No uploads should be allowed from normal users nor channel creation, tiers should be done so i can assign them"; super admins Unlimited.

**Blocks / affects:** Creator tiers, Epic 27

**Sources:** [AlUmmahNow#630](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/630), [AlUmmahNow#623](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/623)

### O26: Always async, with admin-visible errors

**Status:** decided · **Date:** 2026-11-10

"Always async, queues, retry, errors should flag admin for action"; UI errors reported to the server.

**Blocks / affects:** All work

**Sources:** [AlUmmahNow#589](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/589), [AlUmmahNow#607](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/607), [AlUmmahNow#584](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/584)

### O27: One Short rule

**Status:** decided · **Date:** 2026-11-10

≤ 3 min and vertical/square, uploader override, applied to old videos; sections don't skip Shorts unless there's a reels section.

**Blocks / affects:** Shorts

**Sources:** [AlUmmahNow#591](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/591)

### O28: Home timeline in weekly KV buckets

**Status:** decided · **Date:** 2026-11-10

Built on Workers KV after the owner asked whether KV beats R2; owner first said R2.

**Blocks / affects:** www home timeline

**Sources:** [AlUmmahNowCMS#51](https://github.com/Al-Ummah-Now/AlUmmahNowCMS/pull/51)

### O29: Keep the openauth fork

**Status:** decided · **Date:** 2026-11-07

Keep our fork; don't rebuild auth or move to OpenIddict/C#. The assistant recommended it and the owner didn't object.

**Blocks / affects:** Auth

**Sources:** Owner decision, 2026-11-07 (no public record yet)

### O30: Social media answers

**Status:** decided · **Date:** 2026-11-09

Facebook and X first; post the native video, not links; per-rule choice of whole video, Short or link. Given through an in-app prompt, recorded in the spec §19.

**Blocks / affects:** Social media management

**Sources:** [AlUmmahNow#581](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/581)

### O31: Transcode on Cloudflare Containers

**Status:** decided · **Date:** 2026-11-10

Our own transcoding (FFmpeg) for the R2 pipeline runs on Cloudflare Containers, billed per second while a job runs, rather than on a VPS. Keeping everything in one Cloudflare account is preferred.

**Blocks / affects:** [D2](D2-video-delivery.md), [R2 video migration](AUN-R2-MIGRATION-r2-video-migration.md)

**Sources:** [AlUmmahNow#687 comment](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/687#issuecomment-6774105975); [AlUmmahNow#892](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/892)

### O32: Run Bunny and R2 side by side before switching

**Status:** decided · **Date:** 2026-11-10

Keep Bunny and the new R2 + CDN delivery running at the same time to compare speed and cost on real traffic. New uploads go to both; an admin-managed switch picks which one serves each play (percentage, per video, forced per user), with Bunny as the fallback. The player reports startup time, rebuffering, bitrate and errors per provider, and an admin dashboard compares speed and cost per minute watched. Trial on QA, then a slice of production for 2–4 weeks; then decide whether to migrate and retire Bunny.

**Blocks / affects:** [D2](D2-video-delivery.md), [R2 video migration](AUN-R2-MIGRATION-r2-video-migration.md)

**Sources:** [AlUmmahNow#687 comment](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/687#issuecomment-6774105975); [AlUmmahNow#892](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/892)

### O33: Tiers by request during the beta

**Status:** decided · **Date:** 2026-11-14

An "upgrade subscription" page like other sites', except users *request* a tier instead of paying: every available tier shown, a short form (name, "tell us about yourself"), and a notice that during the beta access is granted on an acceptance basis and paid subscriptions open later. The normal user tier is a real tier (Member) so the owner can later choose whether normal users may create pages.

**Blocks / affects:** Creator tiers, AUN-SUBS, Epic 27

**Sources:** [AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md)

### O34: Pages are built from typed blocks, never HTML

**Status:** decided · **Date:** 2026-11-14

"there should be a way to add elements like squarespace, not pure html". CMS pages are ordered lists of typed blocks with a few theme-token style options (alignment, width, tone, spacing), edited in a picker-and-preview builder; no HTML or CSS input anywhere. One renderer and one stylesheet (canonical in AlUmmahNow `packages/shared-types`, vendored byte for byte by the CMS and UI) draw them in the editor preview, on www, on scholar sites and on the videos site.

**Blocks / affects:** [AUN-CMS-PAGE-BUILDER](AUN-CMS-PAGE-BUILDER-cms-page-builder.md), [CMS-PAGE-BLOCKS](CMS-PAGE-BLOCKS-cms-page-blocks.md)

**Sources:** owner in chat, 2026-11-14; [AlUmmahNowCMS#136](https://github.com/Al-Ummah-Now/AlUmmahNowCMS/pull/136)

### O35: Arabic uses Eastern Arabic (Hindi) numerals

**Status:** decided · **Date:** 2026-11-15

Arabic pages use Eastern Arabic (Hindi) numerals ٠–٩ everywhere: numbers, counts, dates, times, durations, percentages and money, on the public site, Studio, admin, emails and native apps. English uses Arabic numerals 0–9. Formatting is deterministic: one shared formatter per repo with an explicit numbering system (`ar-u-nu-arab`), so the server and every browser render the same. Messages carry no hard-coded digits (placeholders filled by the formatter). Money in Arabic uses the currency's Arabic name, «١٢٫٦٩ دولار أمريكي», never «US$». Code, ids, URLs, slugs, versions and what people type stay as written; typed numbers accept both digit systems. This replaces the admin's pin to 0–9 (AlUmmahNow#1473).

**Blocks / affects:** every app and email; [Numbers and dates](../guides/numbers-and-dates.md)

**Sources:** owner decision on [AlUmmahNow#1488](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/1488) and [AlUmmahNow#1496](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/1496), 2026-11-15

### O36: One frosted-glass surface primitive, flat Material elsewhere

**Status:** decided · **Date:** 2026-11-16

Every card, box, dialog panel and menu is frosted glass with a golden edge and glow, from one shared token set and class set, in every app. Everything else is flat Material: solid fills, no gradients, no inner sheen, no heavy shadows. Buttons are flat (filled primary for the main action only), and card buttons go in an end-aligned footer row. Menus are flat lists on the frosted panel, on-screen, mirrored in Arabic and keyboard accessible. Long lists and media cards use a no-blur variant for performance.

**Blocks / affects:** [Epic 10](E10-fanous-design-system.md), [AUN-CMS-PAGE-BUILDER](AUN-CMS-PAGE-BUILDER-cms-page-builder.md)

**Sources:** owner in chat, 2026-11-16; [AlUmmahNow#1523](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1523), [AlUmmahNowUI#125](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/125)

### O37: With tier requests off and no payment provider, /upgrade is an off feature

**Status:** decided · **Date:** 2026-11-19

The Upgrade page has three modes (shared-types `UPGRADE_MODES`): **pay** (a payment provider is on), **request** (no provider, "Allow tier requests" on) and **closed** (no provider, requests off). Closed follows the hidden-feature rule: /upgrade vanishes entirely, with no "not available" text and no hollow page.

- `GET /api/tiers/upgrade` and `POST /api/me/tier-requests` answer the standard `404 {"code":"feature_off"}`; the page renders the site's 404 (server side, and on the client if the mode changes after the page was served).
- No entry points: the header Request tier / Upgrade pill, the account menu's Upgrade item and Settings › Tier's "See all tiers" link are gone.
- The user's current tier still shows where tiers normally show: Settings › Tier reads it from `GET /api/me/tier`, which answers in every mode. Its request history goes with /upgrade while closed.
- A Creator's upload entry points work as usual, so the "request approved" card is not needed anywhere else.

**Blocks / affects:** [AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md), [AUN-SUBS](AUN-SUBS-subscriptions-plan.md), [Product rules → Hidden when off](../guides/product-rules.md)

**Sources:** owner decision in the SUBS review thread, 2026-11-19; AlUmmahNow [#1415](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1415), [#1418](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1418)


### O38: Numbers: never grouped in Arabic, counts compact from 1,000

**Status:** decided · **Date:** 2026-11-21 · **Replaces:** the thousands mark «٬» that [O35](#o35-arabic-uses-eastern-arabic-hindi-numerals) used (2026-11-15), and the million word forms «مليون / مليونا / ملايين» of the 2026-11-20 compact rule

One rule for every platform (web, admin, emails, Android, Apple, Desktop, Tools):

1. **Arabic numbers are never grouped.** «٫» is the only mark inside an Arabic number: «٤٨٨٧», «١٢٣٤٫٥», «٥٠٦٢٫٦ س». No «٬» (U+066C) and no space between digits (a narrow no-break space was tried on AlUmmahNow#1665 and dropped). English keeps its grouping: "4,887". **Why:** «٬» and «٫» are drawn in the same comma shape by most Arabic UI fonts (IBM Plex Sans Arabic, Noto Kufi Arabic, Amiri), so «١٥٬٤١٩٫٩» read as 15,419,9.
2. **Counts are compact from 1,000 on:** view counts, subscriber counts, stat tiles, chart ticks and cards. Cut to one decimal, never rounded up: 4,887 → "4.8K" / «٤٫٨ ألف»; 1,299 → "1.2K" / «١٫٢ ألف». Under 1,000 stays full: "887" / «٨٨٧».
3. **Arabic scale words.** Thousands and billions agree with the number shown: exactly 1 is the word alone («ألف مشاهدة», «مليار»), exactly 2 the dual alone («ألفان», «ألفا مشاهدة» before a noun; «ملياران», «مليارا»), whole 3–10 the plural («٣ آلاف مشاهدة», «٣ مليارات»), 11+ and every decimal the singular («١١ ألف مشاهدة», «١٫٣ ألف مشاهدة»). **Standing alone** (a stat tile or chart tick with no noun after it), a whole number whose last two digits are 11–99 takes the accusative: «١٢ ألفًا», «١٢٠ ألفًا», «٩٩ ألفًا», «١٢ مليارًا»; 100, 200 and decimals stay singular («١٠٠ ألف», «١١٫٥ ألف»). Before a noun it stays singular: «١٢ ألف مشاهدة». **Millions are always the digit and «م»:** «١ م», «٢ م», «١٫٢ م مشاهدة», «١٥ م». The noun after a scale word is singular. English: "1K", "1.2K", "1M", "1.2M views", "2B".
4. **Separators between values.** In Arabic a dot between two values («·» or « • ») reads as the digit zero next to Arabic digits («عام • ١٢ ألف» reads as «١٢٠ ألف»), so Arabic separates values with the Arabic comma: «الأمة الآن، ٣ م مشاهدة»; «١٢ ألف مشاهدة، قبل ٣ أيام». English keeps its mark: "Al Ummah Now · 3M views". Applies to cards, watch meta, channel rows, Studio rows, admin lists and tooltips.
5. **Exact values stay exact** (ungrouped in Arabic): analytics table cells where the exact figure is the point (Top content, traffic sources, a chart's data table and hover readout), admin list columns, watch-time hours («٥٠٦٢٫٦ س»), money («١٢٣٤٫٥٠ دولار أمريكي»), file sizes, small notices ("{count} selected") and screen-reader labels.

| Value | English | Arabic |
|---|---|---|
| 887 views | 887 views | ٨٨٧ مشاهدة |
| 1,000 views | 1K views | ألف مشاهدة |
| 2,000 views | 2K views | ألفا مشاهدة |
| 3,000 views | 3K views | ٣ آلاف مشاهدة |
| 4,887 (tile) | 4.8K | ٤٫٨ ألف |
| 12,000 (tile) | 12K | ١٢ ألفًا |
| 12,000 views | 12K views | ١٢ ألف مشاهدة |
| 120,000 (tile) | 120K | ١٢٠ ألفًا |
| 100,000 (tile) | 100K | ١٠٠ ألف |
| 11,500 (tile) | 11.5K | ١١٫٥ ألف |
| 12,000,000,000 (tile) | 12B | ١٢ مليارًا |
| 1,000,000 | 1M | ١ م |
| 1,250,000 views | 1.2M views | ١٫٢ م مشاهدة |
| 3,000,000,000 | 3B | ٣ مليارات |
| 4,887 (table cell) | 4,887 | ٤٨٨٧ |
| 5,062.6 hours | 5,062.6 hr | ٥٠٦٢٫٦ س |
| channel and views | Al Ummah Now · 3M views | الأمة الآن، ٣ م مشاهدة |

**How:** each repo has one formatter. AlUmmahNow: `numberFormat` in `@al-ummah/shared-types` locale-format sets `useGrouping: false` for Arabic whatever the caller asks (and the push service worker's copy); `formatCompact` builds the Arabic scale words (`beforeNoun` picks the singular before a noun; `formatCountNoun` passes it); `metaSeparator` / `joinMeta` give the separator (web `<MetaSep />` and admin `<Sep />` for rows of elements, admin message `common.sep`); tiles call `formatCompact` (admin `formatStat`), table cells `formatNumber`. Desktop: `Localizer.Stat` / `Compact` / `Views` (e684263); Desktop #69 and Android #51 add the standalone accusative and the Arabic comma. Typed numbers still accept «٬» or a space and drop it.

**Blocks / affects:** every app and email, native apps ([AlUmmahNowApple#75](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/75), commit 7d5b0fe); [Numbers and dates](../guides/numbers-and-dates.md)

**Sources:** owner decisions relayed by MOBILE-DESIGN, 2026-11-21; [AlUmmahNow#1665](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1665)

### O39: One Features page, server enforced

**Status:** decided · **Date:** 2026-11-22

Every feature that can be switched on or off is listed in one registry (`packages/shared-types/src/feature-registry.ts`) and switched on one page in the videos admin, **Features** (`/features`). Each row has the name, help text in English and Arabic that says what people lose while it is off, the switch, who changed it last and when, and dependency notes.

- **The server is the source of truth.** Every gated route and job is mapped to its key, and the server refuses an off feature with `404 feature_off`. `GET /api/me/features` includes the switches, and every client (web, Apple, Android, Desktop, Tools, www) hides what is off.
- **Storage:** the switches live in the search D1, with a change history and an admin audit entry. Servers refuse within 30 seconds of a change, and every surface follows within 2 minutes.
- **Who changes them:** admins and super admins (`features:manage`). Uploads, Creating channels, Live streaming and Caption download for viewers can be changed only by super admins. There is no new role and no Auth RBAC.
- **Existing switches move here.** Allow tier requests, YouTube import, Social, AI category suggestions, Caption translation, the Translate button and Translated titles keep their stored values. Their old pages keep their setup and show a status line.
- **Background jobs park** while their feature is off and resume when it is back on, through a queued job. If resuming gives up, the Errors page shows it with Retry.

**Blocks / affects:** [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [Product rules](../guides/product-rules.md), [O37](#o37-with-tier-requests-off-and-no-payment-provider-upgrade-is-an-off-feature) (its switch moves, its rule doesn't change)

**Sources:** owner request 2026-11-22: "enable and disable features, from videos admin on one page for all features with help text, enforced on web and native apps"

### O40: Server-written error messages

**Status:** decided · **Date:** 2026-11-22 · **Amends:** [Product rules → The `feature_off` convention](../guides/product-rules.md#the-feature_off-convention)

Every API error carries one envelope:

- a stable `code`;
- a whole-sentence `message` in the request's language (`Accept-Language`, else `X-App-Locale`);
- an `action` (retry, sign in, update app, contact support, none);
- optionally `retryAfter`, `helpUrl` and a `reference`.

The messages come from one English and Arabic catalogue on the server. A client keeps its tailored handling for the codes it knows. For **any other code** it shows the server's message in one generic component (inline, toast or full page), so a client that doesn't know a code yet still shows it properly.

**`feature_off` now carries a message**, for example "Live streaming isn't available right now." / «البث المباشر غير متاح الآن.» Entry points the client knows about stay hidden, as before. The message appears only when an action still reaches an off feature: an old app version, or a page opened before the switch. It shows once, then the client re-reads the features and the entry point disappears. It never mentions tiers, never upsells and never links to /upgrade.

**Blocks / affects:** [AUN-FEATURES](AUN-FEATURES-feature-switches.md), every API and client

**Sources:** owner addition 2026-11-22: a generic server error so "errors coming from the server can be shown even when a client doesn't support them yet", e.g. "This feature is not currently available"; owner the same day: the server side is spelled out as its own stories

### O41: Creator support is a gift, 0% to the platform, never hold funds

**Status:** decided · **Date:** 2026-11-22

The owner, 2026-11-22, on the members spec: no paid perks now; the product is support for a creator, one-time or monthly, with nothing unlocked in return. Paid perks (badges, member-only posts, videos and live, early access) are a separate optional section, designed but not in the build order, behind their own switch, default off. The same day: the platform takes nothing: 0% cut, no platform fee, no margin, no float. "Fees" means only what vendors (payment provider, exchange, payout, chargeback) and governments (tax) take.

Consequences in [AUN-MEMBERS](AUN-MEMBERS-creator-support.md): the supporter sees every vendor fee and tax and what the creator receives before paying; Apple guideline 3.2.1(vii) applies because 100% goes to the creator and nothing is unlocked.

**Blocks / affects:** [AUN-MEMBERS](AUN-MEMBERS-creator-support.md), [Epic 24](E24-creator-support-premium.md)

**Sources:** owner messages relayed by the orchestrator thread, 2026-11-22

**Updated 2026-11-22:** the original "the creator is the payee and the platform never holds funds" is replaced by [O42](#o42-paygood-collects-only-creators-paid-through-a-separate-payout-rail). The 0% rule stands.

### O42: PayGood collects only, creators paid through a separate payout rail

**Status:** decided · **Date:** 2026-11-22

The owner, 2026-11-22: "how others do it, youtube patreon, we will not use paygood to pay creators". PayGood ([P1](#p1-first-paid-providers)) only **collects** support, into the organisation's own merchant account. Creators are paid through a **separate payout rail**, never Stripe or a service built on it ([T2](#t2-billing-provider)). The organisation (the waqf / nonprofit, [SM-4](#sm-4-legal-entity)) holds creators' money in a separate non-interest account until payout; the owner never holds, signs for, approves or receives it.

Consequences in [AUN-MEMBERS](AUN-MEMBERS-creator-support.md) revision 2: a double-entry ledger with daily three-way reconciliation; a hold, threshold and monthly payout cycle; queued, idempotent payout jobs with retry, DLQ and admin Errors; money permissions only for the organisation's finance list. Recommended rails (owner decision MEM-D17): Wise Business primary, PayPal Payouts fallback, Trolley later. Money transmission, PayGood's "third party payments" rule and the rails' own rules are open legal questions before launch.

**Blocks / affects:** [AUN-MEMBERS](AUN-MEMBERS-creator-support.md), [Epic 24](E24-creator-support-premium.md)

**Sources:** owner message relayed by the orchestrator thread, 2026-11-22

### O44: One approval workflow system for sensitive admin changes

**Status:** decided · **Date:** 2026-11-23

Asked whether a change to a creator-support fee rate should need a second approver, the owner said on 2026-11-23: "build a workflow system." Sensitive admin changes go through one generic system instead of one-off approval code: a change request is proposed, reviewed, approved or rejected, and takes effect only once approved (at once or on a chosen date); it can be withdrawn and it expires. Admins configure the rules per action type on an admin page (approvers needed, who may approve, exclusions, step-up, expiry, notices), within floors the page can't lower: the proposer never approves their own request, and tech staff and the owner never approve money ([O42](#o42-paygood-collects-only-creators-paid-through-a-separate-payout-rail)). Every request shows a before/after diff, every step is in an append-only log, and approvers are told in the admin and by email.

The details are in [AUN-WORKFLOWS](AUN-WORKFLOWS-approval-workflows.md). **Decided the same day (WF-D1 to WF-D10, §11 there):** anything related to money needs approval (fee rates, payout batches, ledger adjustments, the finance list, removing a tech-staff mark, support policy, lifting the emergency stop, turning `creatorSupport` on, the last superseded by the owner on 2026-11-24: switching a feature is not handling money, so `creatorSupport` is direct like every switch, WF-D9), with a second finance-list approver for fees and MEM-D24's counts as the rule; everything else is registered but takes effect at once until an admin adds approvers; the owner is excluded through the tech-staff mark; nothing is approved from an email; **no effective dates**: an approved change takes effect at approval (fees are charged live from the vendor's quote, so nothing is re-priced); money records kept 7 years, others 2; no Features-page switch; requests expire after 7 days (5 for payout batches, 1 to lift the emergency stop).

**Blocks / affects:** [AUN-WORKFLOWS](AUN-WORKFLOWS-approval-workflows.md), [AUN-MEMBERS](AUN-MEMBERS-creator-support.md) (fees, payout batches, ledger adjustments, finance list), [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [AUN-CHANNEL-CLAIM](AUN-CHANNEL-CLAIM-channel-claim-transfer.md), [AUN-ADMIN-NATIVE](AUN-ADMIN-NATIVE-native-admin-app.md)

**Sources:** owner message relayed by the orchestrator thread, 2026-11-23

### O45: No in-app Kids Mode, support the system's parental controls

**Status:** decided · **Date:** 2026-11-24

There is no Kids Mode in our apps: no PIN, no time limits of our own, no curated kids catalog and no child profiles. The owner, 2026-11-24: "parental controls are for the apps to allow parents use SYSTEM settings to limit their children access" and "THE EPIC IS TO build anything needed for apple parental control features if there is anything the app should do"; confirmed the same day to be the same for Android, then Windows and the web.

[Epic 20](E20-system-parental-controls.md) is rewritten for this. The old spec ([wiki #209](https://github.com/Al-Ummah-Now/AlUmmahNowWiki/pull/209)) and its PRs (AlUmmahNow [#1778](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1778), [#1780](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1780), [#1794](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1794), [#1801](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1801)) are closed and never merged. With them go the `ummahKids` switch, the `kidsMode` feature key, the `kids:viewer` scope, the `kids_*` tables, and every decision they proposed: **KIDS-D1 to KIDS-D17 are superseded** (KIDS-D9 had already been dropped). [D5](#d5-kids-content-policy) is rejected. [E14](E14-offline-listen.md) and [E17](E17-live-in-apps.md) drop their `kids:viewer` rules in their own PRs.

**Blocks / affects:** [Epic 20](E20-system-parental-controls.md), [Epic 14](E14-offline-listen.md), [Epic 17](E17-live-in-apps.md), [Epic 22](E22-notifications-sharing-events.md), [AUN-PLAYER-LINKS](AUN-PLAYER-LINKS-in-video-links.md)

**Sources:** owner messages relayed by the orchestrator thread, 2026-11-24

### O46: Crypto (stablecoin) payments are an optional provider, off by default

**Status:** decided · **Date:** 2026-12-05

The owner, 2026-12-05: "spec it with crypto as an option that we can turn on as a provider off by default". Earlier the same day: "it doesn't need to be [a US company], and if it's with crypto, we don't care about the user hardships, it's not about ease of use it's about freedom", and on subscriptions: "the system is notified of a payment and gives subscription based on it".

- **One more provider, `onchain`,** in the [AUN-SUBS](AUN-SUBS-subscriptions-plan.md) framework. Off by default; a super admin enables it on the Payments page, audited, with step-up, like PayGood. It counts as an enabled provider for [TIER-O35](#tier-o35-the-upgrade-page-mode-has-two-inputs).
- **Additional.** PayGood stays ([P1](#p1-first-paid-providers)); never Stripe ([T2](#t2-billing-provider)); card creator support keeps [O42](#o42-paygood-collects-only-creators-paid-through-a-separate-payout-rail).
- **Our own adapter and a tiny immutable contract** that forwards the stablecoin from payer to recipient in the same transaction, never holds funds and has no admin key. One external audit before use outside QA and testnets.
- **Tiers** pay the organization's wallet (keys held by its finance list, never the owner). **Creator support** goes wallet to wallet, non-custodial, behind `creatorSupport` plus the provider switch; 0% to the platform ([O41](#o41-creator-support-is-a-gift-0-to-the-platform-never-hold-funds)).
- **The system grants from what it sees on the chain:** vendor webhooks and our own poller feed one idempotent store; a queued grant job waits for finality and re-checks the receipt.
- Coins and networks are admin allowlists. Recommended default: BOLD on Ethereum mainnet (freedom); USDC on Base as an optional second entry (liquidity). Nothing goes live until the lawyer, accountant and scholar answer and the organization ([SM-4](#sm-4-legal-entity)) exists.

**Blocks / affects:** [AUN-CRYPTO](AUN-CRYPTO-onchain-provider.md), [AUN-SUBS](AUN-SUBS-subscriptions-plan.md), [AUN-MEMBERS](AUN-MEMBERS-creator-support.md)

**Sources:** owner messages relayed by the orchestrator thread, 2026-12-05

### O47: Uploads are open to every account

**Status:** decided · **Date:** 2026-12-23

The owner, 2026-12-23: "free has access", and on the texts that said uploads need an invitation: "remove by invitation from all places". This supersedes [O25](#o25-invite-only-uploads-with-admin-assigned-creator-tiers).

- A new account gets the **Free** tier ([TIER-O34](#tier-o34-admins-pick-the-default-tier)), and Free can create a channel and upload.
- Tiers stay admin-assigned. They still set what each account may do and its limits, and the server still checks the tier on every upload and channel creation.
- Nothing about channel roles or admin invites changes: a person is still invited to a channel's team, and an admin can still invite someone with a tier.
- **Where this is set:** Free's access is a setting on the videos admin's Tiers page in production, as reported by the owner on 2026-12-23. The shipped default in the code for Free is still uploads off and channels off (`packages/shared-types/src/creator-tiers.ts`), so a new environment needs the same setting.

**Blocks / affects:** [Creator tiers](CHAT-CREATOR-TIERS-creator-tiers.md), [AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md), [Epic 27](E27-plans-entitlements.md), the texts of every app

**Sources:** owner messages relayed by the orchestrator thread, 2026-12-23; texts: [AlUmmahNow#2731](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2731), [AlUmmahNowAndroid#195](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/195), [AlUmmahNowDesktop#268](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/268), [AlUmmahNowUI#196](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/196)

### E22-D6: Notification quiet hours and prayer-time quiet windows

**Status:** decided · **Date:** 2026-11-23 · **Page:** [E22-notifications-sharing-events.md](E22-notifications-sharing-events.md#10-owner-decisions)

Keep quiet hours simple behind the `quietHours` feature switch (default off): one user setting for a daily quiet window (`start_minute`–`end_minute`, default `22:00`–`06:00` / `1320`–`360` in the user's IANA timezone), plus one optional "quiet during prayer times" toggle that syncs daily `[startMinute, endMinute)` windows on-device from [Epic 21](E21-islamic-experience.md)'s prayer-time service once `21.1` ships (never sending GPS coordinates or city names to `NOTIFICATIONS_DB`, re-syncing daily or on timezone change, ignored server-side if older than 7 days, and hidden in UI until `21.1` supplies windows). During quiet hours, optional notifications are not pushed and wait in the in-app inbox; `account` and security notices always come through; no summary push is sent afterwards.

**Blocks / affects:** [Epic 22](E22-notifications-sharing-events.md) story 22.1, [Epic 21](E21-islamic-experience.md) story 21.1

**Sources:** owner message relayed by the orchestrator thread, 2026-11-23

### E22-D7: Event calendar: online events only, one upcoming model with Epic 17

**Status:** decided · **Date:** 2026-11-23 · **Page:** [E22-notifications-sharing-events.md](E22-notifications-sharing-events.md#10-owner-decisions)

1. **Separate group-watch system retired:** Asked who hosts group watch sessions (`E22-D1`), the owner ruled: *"it's a live video with chat, why make it special."* Watching and chatting together runs on [Epic 17](E17-live-in-apps.md)'s live-streaming and moderated live-chat stack (`E22-D1`–`E22-D5` and `E22-D9` retired).
2. **Online events only, unified upcoming model:** Channels post upcoming online events — scheduled live streams, premieres, and halqas (`halqa`) — with reminders. There are **no in-person venues**. Epic 22 shares [Epic 17](E17-live-in-apps.md)'s single upcoming model (`live_stream_metadata` + `live_reminders`) rather than creating a second `channel_events` or `event_reminders` model.

**Blocks / affects:** [Epic 22](E22-notifications-sharing-events.md) stories 22.3–22.4, [Epic 17](E17-live-in-apps.md)

**Sources:** owner messages relayed by the orchestrator thread, 2026-11-23

### E22-D8: App Clips and Google Play Instant Apps

**Status:** decided · **Date:** 2026-11-23 · **Page:** [E22-notifications-sharing-events.md](E22-notifications-sharing-events.md#43-app-clips-ios-and-google-play-instant-apps-android)

Build Apple App Clips and Google Play Instant Apps once the App Store Connect and Google Play Console accounts are set up. Scope: open a shared video or `alummahnow.link` short link and play the HLS stream immediately (`≤ 15 MB` payload/module limit, unauthenticated playback + full-app install prompt). Specify signing, associated domains, and store setup in [Epic 22 §4.3–§4.4](E22-notifications-sharing-events.md#43-app-clips-ios-and-google-play-instant-apps-android), and build all code and `/.well-known/*` plumbing that does not require store accounts now.

**Blocks / affects:** [Epic 22](E22-notifications-sharing-events.md) story 22.2, [Epic 23](E23-release-engineering.md)

**Sources:** owner message relayed by the orchestrator thread, 2026-11-23

### APPUPD-D15: Public app download pages on www, videos, and Studio, default off, per-platform toggles

**Status:** decided · **Date:** 2026-12-02

The owner decided verbatim on 2026-12-02: `"WWW, VIDEOS should have them, STUDIO page should mention STUDIO, on mobile MENTION mobile apps, but this is a feature disabled in admin until we publish such apps"`. Public Apps download pages on `www` (`/{locale}/apps/`) and `videos` (`/{locale}/apps`) plus footer/nav links, sitemaps, and the Studio dashboard Studio-apps card sit behind the admin `appDownloads` feature switch (default **off**; 404 / omitted everywhere when off). Admin App config → Releases adds per-app, per-platform visibility switches (`downloads-visibility`, default hidden, `admin` never exposed) so desktop builds can be shown while unreleased mobile apps stay hidden. On phones, both download pages put mobile apps first and Studio mentions mobile Studio access; on computers, desktop installers and desktop Studio apps lead.

**Blocks / affects:** [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md#14-public-download-pages-and-endpoint-appupd-14), www, videos, api-videos, admin

**Sources:** owner message (2026-12-02), [AlUmmahNow#2247](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2247), [AlUmmahNowUI#169](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/169)

### APPUPD-D16: Not signed does not mean preview

**Status:** decided · **Date:** 2026-12-02

The owner decided verbatim on 2026-12-02: `"NOT SIGNED DOESNT MEAN PREVIEW"`. Code-signing status (`osSigned`) and release channel (`channel` / `prerelease` / version suffix) are independent facts: an unsigned build is never labeled **Preview** unless it is an actual pre-release or preview/beta tag. Unsigned installers show plain help text only for files with `!osSigned` (for example, that Windows may warn the installer is from an unknown publisher).

**Blocks / affects:** [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md#14-public-download-pages-and-endpoint-appupd-14), www, videos

**Sources:** owner message (2026-12-02), [AlUmmahNow#2247](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2247), [AlUmmahNowUI#169](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/169)

### APPUPD-D17: Studio for Mac ships through the Mac App Store

**Status:** decided · **Date:** 2026-12-23

Studio for Mac is released like Al Ummah Now for Mac: signed for the App Store, uploaded to App Store Connect, tested in TestFlight, then the Mac App Store. The App Store Connect records exist for `net.alummahnow.studio.mac` and `net.alummahnow.studio.mac.qa`. There is no download outside the store, and AlUmmahNowApple's GitHub releases carry notes only.

This drops the plan to sign it with a Developer ID, notarize a `.dmg` and update it with Sparkle: an app from the Mac App Store may not update itself (App Review guideline 2.4.5(vii)). Its update notice opens the store, like the other Apple apps.

**Blocks / affects:** [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md#7-apple), [E19](E19-studio-desktop.md), [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md)

**Sources:** owner message relayed by the orchestrator thread, 2026-12-23; [AlUmmahNowApple#244](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/244)

### APPUPD-D18: Open in app goes under the video

**Status:** decided · **Date:** 2026-12-31

On Android phones the videos site offers the page in the Viewer app with one small bar. It stands in the page under the video, not fixed at the bottom of the screen, so it covers nothing.

A Short fills the phone and its page does not scroll, so there the bar is a row between the player and the tab bar.

**Blocks / affects:** [AUN-APP-UPDATES](AUN-APP-UPDATES-app-updates.md#142-open-in-app-android-phones-videos-site), videos

**Sources:** owner message relayed by the orchestrator thread, 2026-12-31; [AlUmmahNow#3076](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3076)

### RPT-1: A ban over an item that is gone

**Status:** decided by the orchestrator, as the safe default · **Date:** 2026-11-25

When a reported item is gone, its owner is known only from the copies its reports keep. A report with no recorded owner says nothing: it neither names anybody nor stands against what the others say. The ban is offered when every report that has an owner names the same account, and that account still exists. When no report has one, or two differ, nobody can be banned over the item and the report can only be dismissed.

**Blocks / affects:** [Epic 6](E06-community-moderation.md#content-reports)

**Sources:** orchestrator thread, 2026-11-25; AlUmmahNow `lib/moderation/reportDecision.ts` (`knownOwner`)

### RPT-2: The data export has the outcome of one's own reports

**Status:** decided by the orchestrator · **Date:** 2026-11-25

The export of a person's data (Art. 15) says for each report they filed what became of it (kept, action taken, dismissed, or not decided yet) and the date of the decision. It never has the moderator, their notes or the other party's data. There is no switch for it.

**Blocks / affects:** [Epic 6](E06-community-moderation.md#content-reports), [Data lifecycle](../guides/data-lifecycle.md)

**Sources:** orchestrator thread, 2026-11-25; [AlUmmahNow#2068](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2068)
### TIER-O34: Admins pick the default tier

**Status:** decided · **Date:** 2026-11-15

Every account has a stored tier: the invite's, otherwise the current default written at sign-up. The default is only what new sign-ups get; changing it never changes existing users. **Free** («مجاني») is the one minimum tier: Member renamed, keeping its id. It is shipped, undeletable and the default out of the box, seeded with today's no-tier rights, with every limit editable. (Since 2026-12-23 Free can create a channel and upload in production: [O47](#o47-uploads-are-open-to-every-account).) "None" is gone, and accounts without a tier get Free written to them. There is no "Use default tier" option and no assigned-vs-default filter; users show their tier's name only, and "Default" marks the default tier on the Tiers list only. A tier that users, pending invites or the default depend on cannot be deleted (409 with the count; Delete off with the reason). An admin rank orders the Upgrade page and every picker; upgrades are the tiers ranked above the current one.

Invites give a tier, not a Creator/Viewer role (2026-11-16): the tier alone decides what an account may do; an invite can add only the Scholar auth role.

**Blocks / affects:** Creator tiers, AUN-TIER-REQUESTS, AUN-SUBS, invites

**Sources:** [AUN-TIER-REQUESTS › Default tier](AUN-TIER-REQUESTS-tier-requests.md#default-tier), [AlUmmahNow#1443](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1443)

### TIER-O35: The Upgrade page mode has two inputs

**Status:** decided · **Date:** 2026-11-15

The request-or-pay switch on `/upgrade` depends only on whether any payment provider is enabled and on the admin setting "Allow tier requests" (Tier requests page; audited, with Undo).
- A provider enabled: pay (prices and Pay/Subscribe, no request form).
- No provider, requests allowed: the request form.
- No provider, requests off: [O37](#o37-with-tier-requests-off-and-no-payment-provider-upgrade-is-an-off-feature) hides the page and removes its entry points.

No per-tier, env or feature-flag switch takes part. A request in pay mode returns 403 `tier_requests_off`. A request in closed mode returns 404 `feature_off` under O37.

**Blocks / affects:** AUN-SUBS, AUN-TIER-REQUESTS

**Sources:** [AUN-SUBS › Payments framework](AUN-SUBS-subscriptions-plan.md#payments-framework-shipped-off-by-default), [AlUmmahNow#1415](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1415), [#1418](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1418), [#1419](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1419)

### LIC: Repo licence for Core and the app repos

**Status:** open · **Date:** 2026-11-08

Repos are `UNLICENSED`; asked 2026-11-08 18:21 UTC, no answer in chat.

**Blocks / affects:** Core 1.0, app repos

**Sources:** [AlUmmahNowCore/docs/PLAN.md](https://github.com/Al-Ummah-Now/AlUmmahNowCore/blob/45d873a0b0fa908bead87d91f28bd33a2b41bedb/docs/PLAN.md); Licence question to the owner, 2026-11-08 (no public record yet)

### GDPR: GDPR defaults (retention, consent)

**Status:** open · **Date:** 2026-11-07

Proposed: 18 months history, 13 months raw events, consent re-asked every 6 months, legal review of watch history. No owner answer.

The 18 and 13 months run as defaults in the daily cleanup (`apps/api-videos/src/lib/privacy/retention.ts`). The Privacy Policy texts of 2027-01-01 (AlUmmahNowUI#211) state them; the owner confirms the periods by approving those texts.

**For the legal review:**

- May we keep watch history for a signed-in person without asking first? Today it is on from the first video, as part of the service (contract), and the person can pause it, remove a video or clear it all. Videos about a religion can show someone's belief, which GDPR Art. 9 protects, so the lawyer should say whether it needs explicit consent.

**Blocks / affects:** Epic 1 story 1.3

**Sources:** [docs/compliance/GDPR.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/compliance/GDPR.md) (proposed defaults, "Decision needed")

## Tools consolidation, testing & research ([TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md))

### TP-D1: Delete the WinAppDriver UITests stub

**Status:** decided · **Date:** 2026-11-23

Delete the archived WinAppDriver `AlUmmahNow.VisualImporterUno.UITests` stub project and standardize on cross-platform xUnit ViewModel tests (`AlUmmahNow.VisualImporterUno.Tests`) plus `TOOLS_DEMO` / `TOOLS_SCREENSHOT` headless smoke tests (Ubuntu `xvfb-run` on PR CI; packaged Windows, macOS, and Linux smoke in `release.yml`).

**Blocks / affects:** [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-2`, `TP-3`)

**Sources:** Owner decision relayed via orchestrator, 2026-11-23; [AlUmmahNowTools#63](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/63) (merged)

### TP-D2: Follow Maktaba encoder policy

**Status:** decided · **Date:** 2026-11-23

Adopt Maktaba's current (`origin/main`) encoder policy in `AlUmmahNow.ToolsCore/Import/Renditions.cs`: OS-scoped hardware-first ordering (macOS `h264_videotoolbox`, Linux `h264_nvenc` → `h264_qsv` → `h264_vaapi` with `/dev/dri/renderD*` probing, Windows `h264_nvenc` → `h264_qsv`), `check.go:parseCodecs` `------` legend skipping, 0.2 s black-frame null test-encode probing (`-allow_sw 0 -realtime 1` for VideoToolbox), environment override (`MAKTABA_HWACCEL_PREFER` in Maktaba; `TOOLS_ENCODER` in Tools), and transient `refusedSession` 30 s pause (`channel/nvenc.go:nvencRefusedPause` + `transcode.go:refusedSession`) + 30 s `fallbackWindow` (`transcode.go`). Extend for Tools / TA-19 with Windows `h264_amf` → `h264_mf`, LGPL `libopenh264` fallback, per-file candidate-chain retry (committing permanent blacklisting only after a fallback succeeds), and local pre-upload verification aligned with `apps/media/container/prebuilt.mjs` (`verifyRenditions`).

**Blocks / affects:** [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-4`), [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-12, TA-19)

**Sources:** Owner decision relayed via orchestrator, 2026-11-23; [AlUmmahNowTools#60](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/60) (open)

### TP-D3: Keep 1080p default with off-by-default 720p lecture resolution limit

**Status:** decided · **Date:** 2026-11-23

Keep 1080p as the default encoding ladder now. Add an admin setting to limit lectures to 720p, **off by default**, intended for use only when R2 rendition storage passes ~10 TB (~$150/month).

**Blocks / affects:** [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-4`), [AUN-COST](AUN-COST-cost-monitoring.md), `apps/media`

**Sources:** Owner decision relayed via orchestrator, 2026-11-23

### TP-D4: Remove legacy Bunny client code from Tools now

**Status:** decided · **Date:** 2026-11-23

Remove the old Bunny client code (`AlUmmahNow.BunnyBulkUploader`, `BunnyStorageClient`, `BunnyRetry`, `BunnyStreamClient`, `BunnyVideo`, `BunnyCDN.Net.Storage`, and `VideoImporter.ImportFromBunnyApiAsync`) from `AlUmmahNowTools` now rather than waiting for `TOOLS-ADMIN` TA-14, after auditing callers across Tools and open PRs (`#54`, `#59`–`#62`) and keeping the app building and all tests passing in a dedicated PR.

**Blocks / affects:** [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-5`, `TP-6`), [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-14)

**Sources:** Owner decision relayed via orchestrator, 2026-11-23; [AlUmmahNowTools#64](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/64) (merged)

### TP-D5: Cross-platform folder watcher without LocalDB

**Status:** decided · **Date:** 2026-11-23

The folder watcher must be cross-platform, working identically on Windows, macOS, and Linux with nothing extra to install, and must **drop the SQL Server LocalDB dependency**. Recommended implementation ([Tools folder watcher research](../guides/tools-folder-watcher-research.md)): an in-process watcher in `AlUmmahNow.ToolsCore` using .NET `FileSystemWatcher` + periodic polling fallback for network drives, Maktaba-style debounce + size/mtime settling, SQLite (WAL) for state, and catch-up scan on app start (with optional launch-at-login / per-user agent in Phase 2 once builds are code-signed). Scheduled as story `TP-7` after `TOOLS-ADMIN` TA-14 moves watch + approvals uploads onto `admin-api`; `TP-7` itself retires `AlUmmahNow.FileScanService` and SQL Server LocalDB (superseding interim `TP-1` daemon hardening).

**Blocks / affects:** [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-7`), [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-14)

**Sources:** Owner decision relayed via orchestrator, 2026-11-23; [Tools folder watcher research](../guides/tools-folder-watcher-research.md)

### TP-D6: Renditions are not capped by the size of the source

**Status:** decided · **Date:** 2026-12-26

Keep the best quality. The encoding settings stay as they are, on the server and in Tools: CRF 23 up to each rung's maximum rate on the server, and the matching settings of each encoder in Tools. A rendition is not limited to a multiple of its source's size. **Do not propose this again.**

The renditions of a video that is already strongly compressed can together be several times its size. This is expected and not a fault. The server's own encode does the same.

**What was asked:** an import of 585 MB gave 3.4 GB of renditions (5.8×). Measured on 10-second test clips of about 834 kbps at 1080p, all three rungs together were 5.4 to 8.6 times the source with the server's settings, and 5.8 to 6.4 times with a Mac's hardware encoder. A cap of about 2× per rung on 720p and 1080p was offered. With one, the 1080p picture lost 0.001 to 0.031 SSIM on those clips. NVIDIA's encoder was not measured.

The off-by-default 720p limit for lectures ([TP-D3](decisions.md#tp-d3-keep-1080p-default-with-off-by-default-720p-lecture-resolution-limit)) is a separate decision and stays.

**Blocks / affects:** [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (TA-12), [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (`TP-4`), [Video delivery](../guides/video-delivery.md#rendition-layout), `apps/media`

**Sources:** Owner decision relayed via orchestrator, 2026-12-26

---

## Admin setting help ([AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md))

### AH-D1: Laws and store rules in the help

**Status:** decided · **Date:** 2026-12-03

The guide states each law or store rule a setting touches as a fact, with a link to the official text, and every guide page shows a "not legal advice" footer in English and Arabic. It never tells an admin what is legal for them. The reviewer on each area PR checks every note against its source; counsel can review the whole set later without changing the design.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) §"Legal and safety", the content format's `rules` field

**Sources:** owner answer on Lawh, page `open-specs`, decision `ah-d1-laws-in-help`, 2026-12-03 (owner request of 2026-11-24: "what laws or cautions")

### AH-D2: Who edits the help text

**Status:** superseded by [AH-D3](#ah-d3-no-overrides-the-wiki-is-the-only-source) on 2026-12-09 · **Date:** 2026-12-03

The default help text ships in code: reviewed PRs, English and Arabic together, and the build check that every setting has help. On top of that, an admin may override any entry's text from the admin (story AH-16). The override is stored outside the repo with the translation store's override pattern: only the overridden fields beat the repo text, a value set back to the default returns to the repo, and every save writes an admin audit entry. Ids, anchors, option values and sources are never overridden. The owner's note on the answer was "in a db?", read as: editable by admins, not only by the team.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) §"Content model" (Admin overrides), AH-1 (the loader applies overrides), AH-16 (the overrides screen), AH-13 and AH-14 (vendored into Auth and the CMS)

**Sources:** owner answer on Lawh, page `open-specs`, decision `ah-d2-who-edits-help`, 2026-12-03, with the note "in a db?"; the translation store's overrides (`packages/shared-types/src/i18n-overrides.ts`, [Glossary](../guides/glossary.md))

### AH-D3: No overrides: the wiki is the only source

**Status:** decided · **Date:** 2026-12-09

Admin help text comes only from the wiki's [`help/`](../help/README.md) folder. There is no in-admin editing of help text, no emergency override and no override store: [AH-D2](#ah-d2-who-edits-the-help-text) and its story AH-16 are dropped. A fix is a wiki pull request; every page in the admin links to its file with **Edit on GitHub**. The wiki and the admin can never disagree.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) (content model, AH-16 removed); the `packages/admin-help` JSON in AlUmmahNow moves to the wiki

**Sources:** owner answers on the approved admin help design, 2026-12-09 (the design page and its frames are in the owner's review folder `admin-help-design/2026-12-09`)

### AH-D4: A merged change shows within 15 minutes everywhere

**Status:** decided · **Date:** 2026-12-09

A merged wiki change to the help shows in every environment (QA, stage and production) within 15 minutes, with no release. The sync is a scheduled admin job: queued, with retry and a dead letter queue, a **Sync now** button and live step-by-step progress. Help status shows the last sync, the wiki commit it synced from, and any errors. The wiki is public, so the job reads it without a token. Pages about a feature that is switched off in an environment stay hidden there.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) (help-dist, the Help sync job, Help status)

**Sources:** owner answers on the approved admin help design, 2026-12-09 (the design page and its frames are in the owner's review folder `admin-help-design/2026-12-09`)

### AH-D5: Every admin sees every help page, tagged by role

**Status:** decided · **Date:** 2026-12-09

Every admin role sees every help page. Each page says which roles can use what it describes ("For: Admins, super admins"), so a moderator knows what to ask for and whom to ask. Buttons inside the help, such as Run now, still follow the admin's own permissions.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) (the `roles` field, the panel and articles)

**Sources:** owner answers on the approved admin help design, 2026-12-09 (the design page and its frames are in the owner's review folder `admin-help-design/2026-12-09`)

### AH-D6: No guided tours in the admin

**Status:** decided · **Date:** 2026-12-09

The admin has no guided tours: the help panel, the tooltips and the articles only.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md)

**Sources:** owner answers on the approved admin help design, 2026-12-09 (the design page and its frames are in the owner's review folder `admin-help-design/2026-12-09`)

### AH-D7: No "Was this helpful?" feedback

**Status:** decided · **Date:** 2026-12-09

The admin help has no "Was this helpful?" row and stores no feedback. Fixes go through the wiki.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) (articles, the help panel and Help status show no feedback)

**Sources:** owner answers on the approved admin help design, 2026-12-09 (the design page and its frames are in the owner's review folder `admin-help-design/2026-12-09`)

### AH-D8: Pictures on every page article and task guide

**Status:** decided · **Date:** 2026-12-09

Every page article and every task guide shows the admin page it describes. The pictures are generated from the real admin on the local stack, the way the videos site's help pictures are: 8 versions each (English and Arabic, light and dark, desktop and phone), with realistic sample data only, never real user data. They are stored in the wiki and refreshed automatically on each release.

**Blocks / affects:** [AUN-ADMIN-HELP](AUN-ADMIN-HELP-admin-setting-help.md) (the `screenshots` field, the capture run)

**Sources:** owner answers on the approved admin help design, 2026-12-09 (the design page and its frames are in the owner's review folder `admin-help-design/2026-12-09`)
---

## Home, Explore and featured ranking ([AUN-FEED-RANKING](AUN-FEED-RANKING-home-explore-featured.md))

### FR-D2: A pinned featured video is the featured video

**Status:** decided · **Date:** 2026-12-10

The owner reported that the videos they pinned did not show: "pinned was supposed to be the featured video on home, but its not", "same for explore". Two rules hid them. On a surface set to Automatic, pins were kept but not shown (Explore was on Automatic). A signed-in viewer who had finished a pinned video skipped it (F2), and the owner had watched their own pinned ad.

Decision:

- A live pin (inside its schedule, video public) is the featured video on its surface for every viewer it targets (audience and language), signed in or not, and whether or not they already watched it. This overrides F2 for pins. Only the automatic pick still skips what a signed-in viewer watched (R4).
- The surface's Manual/Automatic setting no longer hides pins. When no pin applies to a viewer, the automatic pick shows. The switch stays on the admin page for now (it changes nothing a viewer sees); the Pins redesign removes it.
- Rail pins (Discovery › Pinned): a pinned video takes its slot when it is published and fits the row's own rules: no Shorts in rows that leave Shorts out, the row's category, and Explore's content-language filter. An old video, an imported one, or one the ranking would not list all count. A pin that can't be placed is never dropped silently: each ranking run records the pin and the reason, and the admin shows it.

**Blocks / affects:** [AUN-FEED-RANKING](AUN-FEED-RANKING-home-explore-featured.md) §3.2, §3.5, §7, §9 (F1, F2); [Epic 7](E07-content-discovery.md#discovery-ranking) admin pins

**Sources:** the owner in chat, 2026-12-10, through the orchestrator

---

### FR-D: Ranking, featured, related and randomness: the recommended values

**Status:** decided · **Date:** 2026-12-03

The owner approved the AUN-FEED-RANKING spec with every recommendation in its §9 standing as decided: R1–R16 (ranking), F1–F12 (the featured video), RV1–RV10 (related videos) and RD1–RD7 (randomness and exploration), each at the value the page recommends. R2 (language is a boost, never a filter), R9 (Pause watch history is the "don't personalise" switch) and R14 (Explore is not personalised) were already settled by E07's Discovery ranking (owner brief 2026-11-21) and keep those answers. Admins may change any value later on the spec's tuning page; changing a recommendation in the wiki needs the owner again.

**Blocks / affects:** [AUN-FEED-RANKING](AUN-FEED-RANKING-home-explore-featured.md) §2–§5 (rollout phases 1–5), [Epic 7](E07-content-discovery.md) (the rails already shipped)

**Sources:** owner answer on Lawh, page `open-specs`, decision `approve-spec-108`, 2026-12-03; the recommendations in the spec's §9

---

## Agent access ([AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md))

| ID | Topic | Decision | Status | Date | Source |
|---|---|---|---|---|---|
| **AGT-D1** | MCP server statefulness on Cloudflare | **(A)** Stateless Worker (`POST /mcp`) using KV for upload/connect/idempotency and `2025-11-25` compat sessions; no Durable Objects ([O1](#o1-cost-conscious-design)). | **decided** | 2026-12-02 | orchestrator engineering call, 2026-12-02 |
| **AGT-D2** | MCP Apps interactive UIs | **(A)** Four MCP Apps panels (`ui://aun/uploader`, `publish-card`, `captions-review`, `analytics-card`), conditional on CSP/CORS spike (`claude-ai-mcp#40`); plain-text + Studio links & CLI fallback otherwise. | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D3** | Third-party client registration | Open CIMD (any app publishing valid HTTPS metadata) + pre-registered `aun-cli`, Claude, and ChatGPT; open DCR stays off; drop admin approval allowlist. Keep strict CIMD validation, verified domain/loopback/unknown consent warnings, tier & per-client revocation gates, and an audited client/domain denylist (kill switch) enforced at Auth and `apps/mcp`. | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D4** | Which tiers include `agentAccess` | **(A)** Off by default on Free & standard Creator; opt-in per tier by admins (with `creator_agent_overrides`). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D5** | Missing `channel_id` behavior | **(A)** Agent must name the channel (`channel_id` / `--channel`); single-channel accounts default to that channel, multi-channel accounts prompt (`MRTR`) / exit `2`. | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D6** | Teammates on another owner's channel | **(A)** Both caller's `agentAccess` (`resolveAgentCallerAccess`: tier or `creator_agent_overrides`) and channel owner's tier limits apply (`resolveCreator`). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D7** | Default upload visibility when omitted | **(B)** Follow the channel's usual upload defaults (like human Studio uploads; can publish right away if defaults say so) with identical pre-publication review and AI moderation; no upload visibility prompt. Changing an existing non-public video to public still requires confirmation. *(Reverses prior `(A)` recommendation.)* | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D8** | Request provenance in `RequestOrigin` | **(A)** Keep `surface: 'api'`, pass `m2m: true` into `surfaceOf()`, and add `clientId`/`clientName` fields for `"via <client name>"` audit attribution. | **decided** | 2026-12-02 | orchestrator engineering call, 2026-12-02 |
| **AGT-D9** | How `apps/mcp` calls `api-videos` | **(C)** Service Binding (`API_VIDEOS`) + RFC 8693 Token Exchange minting an access-only `aud=videos.api` JWT with `act: { sub: "https://mcp.alummahnow.net/mcp", client_id, client_name }`; fail closed (`503`) and reject `aud=mcp` everywhere in `api-videos`. | **decided** | 2026-12-02 | orchestrator engineering call, 2026-12-02 |
| **AGT-D10** | Destructive & privilege writes | No permanent deletes through agents: agents can only soft-delete videos (30-day restore), with confirmation for bulk soft delete. Permanent video deletion (`DELETE /api/videos/:id/permanent`, `bulk-purge`) and permanent channel deletion (`DELETE /api/channels/:id`, which permanently deletes the channel record, handle history, tabs, social connections, posts, and sections) stay in Studio and Admin only. Team changes, invite accept/decline, move offers, ending active streams, and changing an existing video to public still require confirmation. *(Reverses permanent-delete part of prior recommendation.)* | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D11** | Live RTMP keys & webhook secrets | **(A)** Masked (`****`) by default; `reveal_secret: true` is audit-logged. | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D12** | Filtering `tools/list` & step-up scopes | **(A)** Filter `tools/list` per caller (`cacheScope: "private"`, `ttlMs: 0`), keep `aun_whoami` visible, return `403 WWW-Authenticate: insufficient_scope` + `_meta["mcp/www_authenticate"]`, and `404 feature_off` when switch is off. | **decided** | 2026-12-02 | orchestrator engineering call, 2026-12-02 |
| **AGT-D13** | Supporting `2025-11-25` MCP hosts alongside `2026-07-28` | **(A)** Dual-era via `MCP-Protocol-Version`: `2026-07-28` stateless primary + KV-backed `2025-11-25` compat (`confirmToken`, `GET -> 405`), without Durable Objects. | **decided** | 2026-12-02 | orchestrator engineering call, 2026-12-02 |
| **AGT-D14** | How agents reach desktop Studio | **The `aun` CLI** (owner note "cli"): `aun studio …` and `aun mcp` talk to the running Studio over a same-user named pipe or Unix socket. No TCP port, no separate helper. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D15** | Local control on by default? | **(A)** Off per computer until the person turns on "Agents on this computer" (shown only when `agentAccess` is on). See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D16** | Approving each agent app | **(A)** Once per agent app per computer until removed; Studio asks again when its signer or path changes. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D17** | Identity on server calls from the desktop | **Studio's own sign-in** (owner note: "the studio is the one doing the actual calls"). No token exchange, no Auth change. Studio marks agent-session calls (`X-AUN-Agent`). `api-videos` applies the agent gate, limits and "via <assistant> in Studio" audit to marked calls from verified Studio clients. The marking is reported, not provable. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D18** | Who publishes, schedules or edits details while Studio is open (revision 2) | **(A)** Studio does it: `aun studio …` asks Studio over the pipe or socket and Studio makes every server call with its own sign-in (the only one needed); the CLI holds no tokens and does no OAuth for it; calls carry the reported `X-AUN-Agent` marker. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-03 | owner via Lawh, 2026-12-03 (revision 2) |
| **AGT-D19** | Files an agent can use | **(A)** Files picked in Studio or inside folders allowed in Settings; outputs only to Studio's folder. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D20** | What the person sees | **(A)** Banner with Stop, live changes, shared undo stack, 30-day activity list. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D21** | Studio not open | **(A)** `aun` opens Studio (window visible) and waits up to 30 s. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D22** | OS assistants | **(A)** Mac App Intents now; Windows agent connectors once GA and able to reach the user session. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |
| **AGT-D23** | Agent-started model downloads | **(B)** Never; the person downloads models in Studio and tools return `model_missing`. See [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23). | **decided** | 2026-12-02 | owner via Lawh, 2026-12-02 |

---

## Analytics lake ([AUN-ANALYTICS-LAKE](AUN-ANALYTICS-LAKE-analytics-lake.md))

### AL: Analytics lake plan

**Status:** decided · **Date:** 2026-12-03

| ID | Decision | Status | Date | Source |
|---|---|---|---|---|
| **AL-D1** | **Lake plan.** Every view and analytics event goes to low-cost file storage (R2), and exact totals are rebuilt from it every hour. Public view counts stay live (the view counter). Studio totals refresh hourly. [AlUmmahNow#1909](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1909) (D1-3a) merges now and carries Popular until the lake takes over. Safety valve: if the lake is not live by 20,000 MAU, D1-3b ships instead. | **decided** | 2026-12-03 | owner via Lawh, page `admin-discovery`, decision `analytics-plan-1909` ("Lake plan, and merge #1909 now") |
| **AL-D2** | **Plain R2 files, no Pipelines for now.** The processor writes gzip NDJSON batch files straight to an R2 bucket created by `ensure-resources`, and an hourly Worker job (admin job `analytics.lake-rebuild`) aggregates them. **Reason:** Cloudflare Pipelines needs R2 Data Catalog and R2 SQL tokens, and only the owner can mint those. The file layout (`events/v1/dt=…/hr=…/`) is Pipelines-compatible, so if the owner later mints the tokens, Pipelines can take over the ingest and R2 SQL the aggregation without moving data. The owner is not asked for the tokens now. | **decided** | 2026-12-03 | orchestrator engineering call, 2026-12-03 |
| **AL-D3** | **No backfill, and a 14-day gate.** The lake starts from the day it goes live on each environment. Nothing is backfilled on stage or production, because production has one real user and gets no data backfills. Studio (L3) and Popular/Trending (L4) switch to the lake only after 14 consecutive final days with no reconcile mismatches. | **decided** | 2026-12-03 | orchestrator, 2026-12-03 (standing no-backfill rule) |

**Blocks / affects:** [AUN-ANALYTICS-LAKE](AUN-ANALYTICS-LAKE-analytics-lake.md) L1–L4; [AUN-D1-SCALING](AUN-D1-SCALING-d1-capacity-and-scaling.md) D1-3b (superseded unless the safety valve trips); [Epic 7](E07-content-discovery.md) Popular and Trending (L4)

---

## Channel design ([AUN-CHANNEL-DESIGN](AUN-CHANNEL-DESIGN-channel-design.md))

| ID | Topic | Decision | Status | Date | Source |
|---|---|---|---|---|---|
| **CD-D1** | Which tiers get it | Per-tier `channelDesign` entitlement in videos admin › Tiers. On by default for **Unlimited only** (super admins hold Unlimited); every other tier, the scholar-sites tier included, off until an admin turns it on. The channel owner's tier decides. | **decided** | 2026-12-05 | owner in chat, 2026-12-05: "unlimited gets it" |
| **CD-D2** | Who edits | Channel owner and channel admins (`channel.design`); channel roles, never Auth RBAC. | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |
| **CD-D3** | Theme colour | One colour; the server derives the accent tokens per theme and mode and clamps each to WCAG AA (4.5:1 text, 3:1 UI). Unreadable results can't be stored or shown. | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |
| **CD-D4** | Channel theme | Any installed theme package, version-pinned; a full per-component design. | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |
| **CD-D5** | Modes, and who wins | The creator picks Light and dark, Light only or Dark only. The channel's theme **prevails** on its pages over the viewer's site theme, and over the viewer's light/dark choice when it offers one mode. | **decided** | 2026-12-05 | owner in chat, 2026-12-05: "the channel theme should be available in both light or dark or only one and is the prevailing theme" |
| **CD-D6** | The one exception | OS accessibility signals (forced colours, more contrast, reduced motion) always apply. | **decided** | 2026-12-05 | owner in chat, 2026-12-05 |
| **CD-D7** | Platform chrome | Header, account menu, language and theme controls and logo stay the platform's (UNIFY) and render in the channel's mode; the theme colour never applies to them. | **decided** | 2026-12-05 | owner in chat, 2026-12-05 |
| **CD-D8** | Viewer opt-out | None: "Show channels in my own theme" is dropped. | **decided** | 2026-12-05 | owner in chat, 2026-12-05 |
| **CD-D9** | Layout | The Home tab is typed page-builder blocks plus a section entry kind; sections migrate losslessly; no HTML or CSS ([O34](#o34-pages-are-built-from-typed-blocks-never-html)). | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |
| **CD-D10** | Fonts | A short curated list of self-hosted pairs with proper Arabic; no uploads. | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |
| **CD-D11** | Publishing | Versioned with Draft, Publish and Undo; publish is a queued idempotent job with retry, DLQ and an Errors page entry with Retry ([O26](#o26-always-async-with-admin-visible-errors)). Admins can view and reset a design (audited). | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |
| **CD-D12** | Without the entitlement | Studio shows the upgrade state for the Upgrade page's mode (Pay, Request, Closed); the public page renders the platform default; the saved design is kept. | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |
| **CD-D13** | Where it shows | Web channel page, embeds, share cards, the creator's scholar site, the public API as tokens, Apple, Android and Desktop channel screens; all in this epic, not later. | **decided** | 2026-12-05 | orchestrator brief, 2026-12-05 |

## AUN-DUPLICATES

See the [epic and API contract](AUN-DUPLICATES-find-and-remove-duplicates.md).

| ID | Decision | Date |
|---|---|---|
| DUP-D1 | Keep counters and comments with the original. Duplicate removal uses recoverable trash and transfers only the specified playlist and metadata relationships. | 2026-12-12 |
| DUP-D2 | Cross-channel video matches are staff review flags only. Bulk removal is limited to exact, same-channel evidence. | 2026-12-12 |
| DUP-D3 | The duplicates switch defaults off. Every creator and signed-in viewer is eligible while it is enabled. | 2026-12-12 |

## AUN-JOBS-DASHBOARD

See the [epic](AUN-JOBS-DASHBOARD-live-jobs-dashboard.md).

| ID | Decision | Date |
|---|---|---|
| JOBS-D1 | Keep sanitized job logs and exports for 30 days after the job finishes. Erase them sooner when a deletion request requires it. | 2026-12-13 |
| JOBS-D2 | **Retry all failed** works on one selected pipeline at a time in the first release. It is disabled until a pipeline is chosen, and the confirmation shows the count and the pipeline. | 2026-12-13 |

## AUN-PLAYLIST-SUGGEST

See the [epic, decisions D1–D23 and API contract](AUN-PLAYLIST-SUGGEST-suggested-playlists.md#decisions). Series reuse `lib/series.ts`; three or more videos with three different numbers; one suggestion per video; dismissals persist per channel by group key; create goes through the existing playlist API; switch `playlistSuggestions` on by default. 2026-12-15 (owner): seasons «series ｜ subtitle» are separate suggestions and a playlist-named group is that playlist's (D17); a numbered part groups across varying names (D18); drafted names go to the field of their script (D19); older channels get a full scan on their next visit and the Studio entry always shows (D20). 2026-12-31 (owner): the number on a series name is its season when it repeats across the channel and its episode when it differs on nearly every video; each season is its own suggestion (D21). The player's next video uses the same reading, the channel's own name is no topic, and "Not now" follows its videos to a new key (D22). A video uploaded twice is suggested once, and no two suggestions have one name (D23).

## Channel collaborations ([AUN-COLLAB](AUN-COLLAB-channel-collaborations.md))

The owner asked for collaborations "like youtube" on 2026-12-28. YouTube's behaviour is the default; these settle what it leaves open. They come from the spec, or from the review of the plan the same day.

| ID | Topic | Decision | Status | Date | Source |
|---|---|---|---|---|---|
| **COLLAB-D1** | Who agrees | The invited channel accepts before anything shows. Its owner and admins answer; the video's channel invites through its owner, admins and editors. Either side ends it without approval. | **decided** | 2026-12-28 | spec |
| **COLLAB-D2** | What stays with the owner channel | Editing, comments moderation, views, reports, strikes and any future income. A collaboration gives nobody a role. | **decided** | 2026-12-28 | spec |
| **COLLAB-D3** | Videos made for kids | They show the names without links or Subscribe. There are no approved-channel rules to apply ([O45](#o45-no-in-app-kids-mode-support-the-systems-parental-controls)). | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D4** | Search by a channel's name | It finds the channel's own and credited videos, after videos whose own text matches. This holds for every channel, with or without collaborations. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D5** | Comment badges | "Creator" and "Collaborator" come together, in every app that shows comments. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D6** | Notices | In the app and as push, no email. Their own group, on by default, which people can turn off. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D7** | Invitation limits | The numbers of team invitations, counted apart, so one never uses up the other. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D8** | Live recordings | They can credit channels and show in the Live tab and the Home section, not in the subscription feed, as before. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D9** | Counts | A channel's counts stay its own videos. A tab that holds only collaborations is shown. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D10** | Viewer blocks | New-video notices of a credited video skip people who blocked any credited channel. History and playlists stay as they were. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D11** | A video that moves to another channel | Its waiting invitations are cancelled. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D12** | Shared analytics | Off by default, chosen per collaborator; for the owner and admins of the collaborating channel. | **decided** | 2026-12-28 | review of the plan |
| **COLLAB-D13** | Scholar sites | They show credited videos only when the site's owner turns it on. | **decided** | 2026-12-28 | spec |
| **COLLAB-D14** | When it goes on | The switch goes on last: after the scholar-sites Worker is deployed and the apps have a label for the new Home section. | **decided** | 2026-12-28 | review of the plan |
