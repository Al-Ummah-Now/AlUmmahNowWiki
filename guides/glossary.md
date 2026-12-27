[← Home](../README.md)

# Glossary

| Term | Meaning |
|---|---|
| **Al Ummah Now / الأمة الآن** | The platform and organisation |
| **api-videos** | The videos API Worker, in the [monorepo](../repos/AlUmmahNow.md) |
| **aun-core, aun-media** | Rust crates in [AlUmmahNowCore](../repos/AlUmmahNowCore.md). "AUN" stands for Al Ummah Now |
| **bknd** | The backend framework the [CMS](../repos/AlUmmahNowCMS.md) is built on |
| **Build once** | A release builds one set of bundles and promotes the same bundles through stage and production |
| **Bunny.net, Bunny Stream** | Third-party video streaming and image storage |
| **Bunny collection** | A folder in a Bunny Stream library. Every video sits in its channel's collection, or its owner's for a channel-less upload. See [Video delivery](video-delivery.md#bunny-libraries-and-collections) |
| **Channel role** | A permission on one channel, held on the videos side. See [roles](roles.md) |
| **D1, R2, KV, Queues, Durable Objects** | Cloudflare's SQL database, object storage, key-value store, message queues and stateful objects |
| **Delivery switch** | The per-environment admin setting that picks Bunny, R2 or a split for playback. See [Video delivery](video-delivery.md) |
| **Display-name rule** | How a person's name is shown everywhere: display name, else first + last name, email only as a last resort. No `@handle` (handles belong to channels) |
| **DLQ** | Dead letter queue, for messages that repeatedly fail |
| **Entitlement** | A feature or limit granted by a plan (Epic 27) |
| **Epic** | A numbered body of product work. 1–8 are in [epics.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/epics.md), native work in [EPICS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/native-apps/EPICS.md) |
| **Expand-only migration** | A schema change that only adds, so old code keeps working during a release |
| **Fanous** | The design system. See [theming](theming.md) |
| **Grandfathering** | Under Epic 27, limits block only new actions and never remove existing content |
| **Issuer** | The auth service for an environment, such as `auth.alummahnow.net` |
| **Leftover check** | A step at the end of an E2E job that fails when anything the run created is still stored. See [Testing and E2E](testing.md) |
| **Identity / acting as** | Who you appear as in public on the videos site: yourself, or a channel you own or help run. Chosen in the account menu's "Acting as" section, where you are tagged **Personal** and each channel **Channel**. **View channel** in the same menu opens a channel's public page without changing who you act as. See [Help and the identity tour](help-and-tour.md) |
| **Local stack** | Every monorepo worker plus the released Auth bundle in one local Miniflare, with fakes for Bunny and email, booted per CI job for E2E. See [Testing and E2E](testing.md) |
| **Lantern, Zujaj, Nahas, Fawanees** | The four [themes](theming.md) |
| **«مرئي / مرئيات»** | The only Arabic word for "video" in any UI (owner rule). See [Arabic wording for video](#arabic-wording-for-video) |
| **Own data** | The rule that an E2E spec creates, through builders, everything it reads or changes, and deletes it afterwards |
| **Placement** | Whether an E2E spec runs `local` (on the local stack) or `deployed` (QA or stage) |
| **OpenAuth** | The OAuth provider library. The organisation maintains a [fork](../repos/openauth.md) |
| **OpenNext** | Adapter that runs Next.js on Cloudflare Workers |
| **PKCE** | An OAuth protection for public clients that have no secret |
| **Quarantine** | A red spec marked `test.fixme` with `quarantined: #<issue> @<owner>` until fixed |
| **Promote** | Moving a new Worker version from 0% to 100% of traffic after smoke tests |
| **`queue` label** | Marks a GitHub issue as accepted follow-up work |
| **R2 delivery** | HLS transcoded into Cloudflare R2 by the `media` Worker and served through Cloudflare's CDN, beside Bunny. See [Video delivery](video-delivery.md) |
| **Release gates** | Checks that must pass before a PR merges or a release reaches production. See [Contributing](contributing.md) and [Release process](release-process.md) |
| **Run account** | A throwaway account an E2E job registers for itself (`e2e+<run>-<attempt>-<name>@e2e.alummahnow.net`) and deletes when it ends |
| **Scholar** | A site role for scholars who write articles in the CMS and have a scholar page on www |
| **Site role** | A platform-wide permission held in auth and issued in tokens. See [roles](roles.md) |
| **Soft delete** | An admin delete that hides an item at once and keeps it restorable for 30 days before an hourly purge. See [Deletion, erasure and cleanup](data-lifecycle.md) |
| **Stage** | Pre-production environment with production's config and separate data |
| **Studio** | The creator apps and tools for uploading and managing content |
| **Theme package** | A site theme as data (format v1): built-in or made in the theme builder, stored in R2 and D1 |
| **TUS** | A protocol for resumable uploads |
| **UniFFI** | Generates Swift, Kotlin and C# bindings for the Rust core |
| **Viewer** | The consumer-facing native app |
| **Workers** | Cloudflare's serverless platform, used for every server-side app |
| **Wrangler** | Cloudflare's CLI and config format |
| **www** | The public site, from [AlUmmahNowUI](../repos/AlUmmahNowUI.md) |

## Arabic wording for video

Every Arabic string in every app (web, admin, www, CMS, emails, player, Android, Apple, Desktop, Core) uses «مرئي» for "video". Never use «فيديو», «فيديوهات», «مقاطع الفيديو», or a bare «مقطع / مقاطع» that means a video.

| Use | Arabic |
|---|---|
| a video / the video | «مرئي» / «المرئي» (for example «رفع مرئي»، «تعديل المرئي») |
| videos / the videos | «مرئيات» / «المرئيات» (for example «مشغّل المرئيات»، «فهارس المرئيات») |
| your videos | «مرئياتك» (one video: «مرئيك») |
| indefinite object | with tanween: «اختر مرئيًا»، «انشر مرئيًا ليظهر هنا» |
| 1 / 2 | «مرئي واحد» / «مرئيان» (after a preposition or in idafa: «مرئيين») |
| 3–10 / 11–99 / 100+ and 0 | «٣ مرئيات» / «١١ مرئيًا» / «١٠٠ مرئي» / «لا توجد مرئيات» |
| a count with no plural forms | «{count} من المرئيات» |

Exceptions that stay as they are:

- «مقطع قصير / المقاطع القصيرة» for Shorts.
- «مقطع تعريفي» for a channel trailer.
- «مقطع» for live-stream HLS segments.
- The Apple video editor's timeline clips («مقطع / مقاطع مصدر»).
- Quran and other religious quotations.
- Brand names, code identifiers and URLs.

The translation store (`translations/ar.json` in each environment's `global_settings` bucket) serves the repo text for every key that is not in its `overrides` list. A wording change in the repo therefore reaches each environment on its next release. Check `overrides` only when an admin has edited the key.
