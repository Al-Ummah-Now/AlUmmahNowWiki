[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Transcription, translation and inline translation (Quran-aware)

| | |
|---|---|
| **ID** | `AUN-CAPTIONS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (later AlUmmahNowCMS for the shared provider layer, and the native Studio apps) |
| **Status** | **in progress**: transcription is live: the Quran index (v2026.11.13.10), caption drafts, transcription jobs and caption minutes per tier with grants (v2026.11.14), and Studio's Transcribe button (v2026.11.14.3); AlUmmahNow #1303, #1311, #1312, #1315, #1318, #1332. On-device desktop transcription (D10) is in review in [AlUmmahNow#1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386) and [AlUmmahNowCore#43](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/43). Translation is in review in [AlUmmahNow#1398](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1398): Studio's Translate on a caption draft (queued per language, counted in caption minutes), Quran in the channel's Quran Foundation edition, the inline en/ar Translate button, and labelled viewer titles (an admin setting, on by default, waiting for the owner, P4). Transcript search is in review in [AlUmmahNow#1401](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1401). **QF terms (2026-11-21):** audit and backend fixes in [AlUmmahNow#1716](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1716); attribution in every Quran cue and in Studio in [AlUmmahNow#1722](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1722), held for the owner's screenshots (see below). **QF answers (2026-11-22):** one-video subtitle downloads, `mushafs:4` word cuts and the no-ML guard in [AlUmmahNow#1734](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1734), **live in v2026.11.22**. Creators download their own captions (tracks and drafts, .vtt/.srt) in Studio in [AlUmmahNow#1743](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1743), held for the owner's screenshots |
| **Last updated** | 2026-12-28 |

> v1 spec merged in [#816](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/816). The v2 update is in PR [#819](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/819): [spec](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/72b76733fe10c4aa4185433ac3f1b23bdb47f93c/docs/specs/TRANSCRIPTION-TRANSLATION.md) · [research](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/72b76733fe10c4aa4185433ac3f1b23bdb47f93c/docs/research/TRANSCRIPTION-TRANSLATION-RESEARCH.md). v2 adds the zero-mistake Quran design, Quran identify-vs-store split (QF permission email drafted), DeepL measured, and the full price comparison. v3 ([#826](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/826)): quran.com-only Quran fetched live, "Confirm all suggested", DeepL tested on lectures.

## Goal

- **Subtitles on demand:** a creator can ask for subtitles on a video, in its own language and in other languages. Nothing is ever automatic: there is a Transcribe or Translate action in Studio, or a flag at upload.
- **Draft first:** the transcript is a draft that the creator corrects in an editor before publishing.
- **Translated metadata:** titles and descriptions get a Translate button, en↔ar first.
- **Quran, zero mistakes:** ASR text is never shown for Quran. A confirmed span renders the official Uthmani text for its exact word range; anything uncertain shows a reference only, with no text. Quran is never machine-translated or machine-spoken.

## Recommendation (measured 2026-11-11)

| | Choice | Cost |
|---|---|---|
| Speech-to-text | Workers AI Whisper large-v3-turbo, with VAD **off** (VAD deleted speech in tests) | $0.034 per video-hour |
| High-accuracy STT (optional, off by default) | **ElevenLabs Scribe v3 preferred.** Measured best on Quran (WER 1.1–1.4%; Ar-Rahman mujawwad 25/25 ayat vs Workers AI 16/25, DeepL 7/25); 2–5 s per clip. It needs an ElevenLabs plan for production (Creator $22/month ≈ 110 h; Pro $99 ≈ 495 h). DeepL Voice stays an alternative on API Pro. Never in tests or QA | $0.20/h (Scribe), $1.85/h (DeepL) |
| Premium translation (optional, off by default) | DeepL API Pro with a glossary: fast, and the glossary fixes names. It still made meaning slips the default didn't | $27.50 per 1M chars ≈ $1.00/h of speech |
| Transcript translation | DeepSeek V4.1 Flash on Workers AI, falling back to Gemma 4 26B | $0.024/h per language |
| Inline title translation | Gemma 4 26B, falling back to DeepSeek. Free on every tier with a daily fair-use limit (O5); the $20/month budget is the backstop. | about $0.00002 per title |
| Not used | Bunny transcription ($6/h per language, no better), m2m100 (unusable), Cloudflare Stream captions (no Arabic) | |
| Quran: source | **quran.com (Quran Foundation API) only**. Captions store references; the player fetches text and translation live (edge cache ≤ 6 days); QF down → reference plus a quran.com link | free |
| Quran: identify | Now: QF search + Content fetch + our verification (22/55 auto, 0 wrong, 0/20 false). Later: a local index from Content Sync once QF grants it; an index built from regular API responses isn't allowed | free |
| Quran translations | QF `translations` by id, fetched live. Each channel picks its edition per language (platform default Saheeh International, changeable by admins); edition name shown (O7) | free, with attribution |

## Zero-mistake Quran: measured on 20 clips (2026-11-11)

The clips cover 10 reciters, murattal and mujawwad, partial ayat cut at word boundaries, a lecture quote and 6 production lectures.

| Risk | Result |
|---|---|
| Wrong ayah shown | **0** (96 of 110 recited ayat auto-suggested; the rest go to review) |
| Words shown that weren't recited | **0** (91% of recited words shown) |
| False Quran candidates in lectures | 6, all sent to review, **none shown** |
| Ayah-start timing | median **33 ms**, p90 278 ms, after snapping to recitation pauses |

The creator confirms Quran spans before publishing (decided). "Confirm all suggested" covers high-confidence matches, and unsure matches publish as a reference plus a quran.com link.

## Lectures: Workers AI vs DeepL (5.3 min, adjudicated reference)

| Engine | WER |
|---|---|
| DeepL | 3.1% |
| Workers AI | 3.4% |
| local whisper.cpp | 6.9% |
| Bunny | 32.4% |

- Parity on lectures. DeepL is better on hadith and Quran wording; Workers AI hallucinated a subtitle credit at the end of one clip.
- Workers AI stays the default; DeepL remains the paid high-accuracy option.

## Price comparison

Transcription plus one translation language, including the Quran pipeline (≈ $0.001/h):

| Stack | 100 h/month | 1,000 h | 10,000 h |
|---|---|---|---|
| **Default: Workers AI ASR + Workers AI translation** | **$6** | **$59** | **$590** |
| Workers AI ASR + DeepL Pro translation | $109 | $1,044 | $10,393 |
| DeepL Voice STT + DeepL translation (Pro) | $291 | $2,859 | $28,543 |
| Same on DeepL Growth | $272 | $2,840 | not possible (300 voice-hour and 50M-character caps) |
| ElevenLabs Scribe + Workers AI translation | $23 | $228 | $2,280 |
| Default + DeepL second opinion on Quran minutes (10% of audio) | $24 | $244 | $2,440 |
| Bunny | $1,200 | $12,000 | $120,000 |

**DeepL plan:** Growth ($32.50/month) only beats Pro ($5.49/month plus usage) above about 1M characters a month. Pro has no volume cap.

**Cap:** caption allowances and pack prices will be set by the site-wide subscription plan (pending, decision 3/13); until then, captions are by admin grant only. Budgets (O4): captions $100/month and inline translation $20/month, with daily slices and `waiting_budget` plus an admin alert. Jobs over the day's slice wait quietly for the next 00:00 UTC (a delayed queue message, no error per attempt); the admin gets one Errors-page item per UTC day with the whole backlog, the reset time in UTC and ET, and **Check again** ([AlUmmahNow#2346](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2346)). A job keeps the daily budget it was queued with. The **Media diagnostics** workflow's `captions` mode reads the jobs and the budget read-only ([AlUmmahNow#2351](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2351)). The budget is read live: a change applies to the waiting jobs at their next attempt ([AlUmmahNow#2365](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2365)).
  - **Backlog of 2026-12 (production, read 2026-12-06):** an Admin Tools import on 11-30 and 12-01 queued 1,178 translations of published captions (one language per video, minutes waived). The budget is really spent every day: $3.33 charged against a $3.33 cap (no stored settings, so the $100/month default), about 1,100 model calls a day. 530 are done, 63 failed and 585 wait, each about half translated. Every waiting job takes a batch after each reset, so the day's budget is spread over all of them and only about 74 finish a day. About 3,000 batches are left, roughly three to four days of budget if nothing new is queued (an estimate from 431 of the 585 jobs). **Tests never burn the budget:** automated suites use mocked providers, and QA and stage have their own $5 budgets.
  - **Oldest videos first** ([AlUmmahNow#2365](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2365), processor `captions/budget-order.ts`): only the jobs of the four oldest videos in the queue (ordered by each video's first caption job, so a video's translations stay with it) may spend the caption budget at once, and whole videos finish in the order they were asked for. A job that has used a quarter of the period's cap (the day, or the month with no daily limit) goes to the back of the line, so one very long video cannot hold the budget; it still spends when nothing else is waiting. Its spend is counted in REPORTS_DB `ai_budget_daily` as `captions-job:<jobId>`. A job whose turn has not come shows as waiting for the budget and asks again every 10 to 20 minutes while the budget lasts; once the budget is spent every job waits for the reset as before. If the order cannot be read, the job spends (it never stalls).
  - **People first, bulk capped at 80% ([AlUmmahNow#2631](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2631), 2026-12-20):** about 730 imported translations (the Tools importer, TOOLS-ADMIN TA-7) took the whole day's budget every day, so a transcription the owner started waited for the reset. Every job now records who started it (`caption_jobs.origin`: `person`, `auto`, `import`; search migration 0175, older rows classified from what they recorded). A person's job goes before every automatic or imported one, and those reserve at most 80% of the cap, so 20% always stays for people. The cap is never exceeded and there is no override (the spec has none). Within each group the oldest-first order above still holds. The owner's Unlimited tier was metered correctly: unlimited subjects record minutes and are never refused; the wait was only the site budget.
  - **Users never see caps (owner rule 2026-12-20, #2631):** Studio shows the neutral "Waiting to start" / «في انتظار البدء» while a job waits, with no reason or reset time; the cap, reasons and reset are for admins only. The Apple and Desktop Studio apps still carry the old hint (`studio.captions.jobs.waitingBudgetHint`, `studio.edit.translateCaptions.waitingBudgetHint`, `studio.edit.translate.budget`) and need their own change.
  - **More budget wakes the waiting jobs (#2631):** a Caption settings save that adds budget queues one resume job (`CaptionBudgetResume` 266). It wakes sleeping jobs in pages of 20 (people's transcriptions, people's translations, then automatic and imported) until the budget is spent again, and repeats every 10 minutes while more wait. A wake claims the job's recorded delayed message, so the old message is a no-op and the job never runs twice. Failures retry, then go to the Errors page with Retry. The save tells the admin how many jobs are starting. The Captions jobs view splits the waiting jobs by kind and who started them, and names who started each job.
  - **Captions jobs view** (admin, **Operations → Captions jobs**, `/operations/caption-jobs`, [AlUmmahNow#2353](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2353)): each job's video, language, kind, provider and model, state (with "waiting for budget until …"), attempts and the cost so far, with Retry and Cancel. **Cancel duplicates** keeps the oldest active job per video, language and kind (at most 100 per click). The header shows today's spend against the daily cap, the reset time and the waiting count. The cost per job is new (search migration 0148, `caption_jobs.cost_usd`): the processor reports each step's real spend, so jobs that ran before it show $0. **Tests never burn the budget:** automated suites use mocked providers, and QA and stage have their own $5 budgets.

**Captions & translation settings (admin › Content, `/captions-settings`; [AlUmmahNow#2365](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2365)):** every setting that changes behaviour is on one page, with where its value comes from: "Default, not set" (with the value for the budgets, e.g. "Default ($100 a month), not set"), "Set by <admin> on <date>", "From the Features page" or "From environment (read-only)". Values live in SEARCH_DB `caption_settings` (migration 0149, one row per setting with who and when); the old R2 `captions/settings.json` is read until an admin saves. The server checks each field (`400 invalid_setting`), and the audit log records each change as `{path, from, to}`.

| Setting | Default | Where it applied before | Now |
|---|---|---|---|
| Monthly caption budget | $100 production, $5 QA and stage | R2 settings file | Budget card; processor reads it live |
| Daily limit | 1/30 of the month | fixed in code | 1/30, 1/15, 1/7 or none (monthly cap only) |
| Transcription model | Whisper large-v3-turbo ($0.000513/min) | R2 settings file | Transcription card, with price |
| Auto-transcribe after upload or import | off | did not exist | Transcription card; caption budget pays, creator minutes untouched |
| Source language | auto-detect | language picked by the requester | auto-detect (Whisper names it on the first chunk) or a fixed language |
| Longest video transcribed automatically | 180 min | did not exist | Transcription card |
| Target languages, order, automatic or on request | the 10 subtitle languages, all on request | hard-coded list | Translation card; Studio offers the same list in this order |
| Languages per video | 10 | hidden constant (admin import) | Translation card; Studio, admin import and automatic translation all use it |
| Translation model and fallback | DeepSeek, then Gemma | R2 settings file | Translation card, with prices |
| DeepL and its languages | off | R2 settings file | Translation card, with price and key status |
| Inline translation: on, items per day, monthly budget | on, 100 items a day, $20 production ($2 QA and stage) | R2 settings file | Inline card |

Fixed values shown read-only: 10-minute audio chunks, 24 h maximum video length, 4 attempts per job. Related settings link both ways and scroll to the exact setting (owner rule 2026-12-06), through the shared settings registry (admin-web `lib/settings-relations.ts`, AlUmmahNow#2359). The links cover Costs (Workers AI, DeepL, thresholds, connections), AI moderation's caps, Category suggestions, Creator tiers, Users, the Features switches, and the site languages on Translations. #2365 adds the `caption-inline` and `translations-languages` entries. With no daily limit the budget notice reports once per UTC month, with the reset on the 1st. The Budget card counts the jobs waiting for the budget and the failed ones, each linking to its tab of **Operations → Captions jobs** (Retry is there); with no daily limit that view shows the monthly cap and the reset on the 1st.

**Also decided 2026-11-11:** viewer-side auto-translated titles, labelled, with per-channel opt-out (O6); Arabic subtitles keep the spoken honorific by default, with ﷺ per channel (O10).

> **2026-11-21:** transcripts are translated into the other site language as caption drafts that a person publishes, labelled machine translated until edited, and local (desktop) transcripts from the admin importer use the on-device route. See [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) TA-7, TA-13 and TA-20.

> **2026-11-22 (TA-20):** a language with no caption draft is translated from its **published** track (e.g. sidecar captions the importer attached as the creator's own subtitles); a draft still wins. See story TA20-PUBLISHED below.

> **Caption validation:** A speech-only cue can discard a stray Quran placeholder and still has to pass the speech quality checks. A cue with Quran references must return each original placeholder exactly once and in order, with no extra placeholders. [AlUmmahNow #2275](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2275)

## Stories (phases)

| Story | What | Status / acceptance notes |
|---|---|---|
| P0 | Provider interfaces, Quran store from Tanzil/QuranEnc (QF sync once cleared), zero-mistake Quran detector, glossary, translation cache, additive entitlement grants | planned |
| P1 | Inline title/description translation (upload, Studio, Set values), Quran-aware titles | Building in [AlUmmahNow#1398](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1398): Translate on every en/ar pair, daily fair-use limit, $20/month backstop with an admin kill switch; `{…}` Quran references kept; p95 ≤ 2 s |
| P2 | On-demand transcription: jobs, queue, audio-extraction container, editor, publish, metering with refunds, budget stop | planned |
| P3 | Transcript translation with official Quran translations; bulk actions (bulk transcription: P3-BULK); upload flag; admin grants | Building in [AlUmmahNow#1398](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1398): Translate on a source draft into up to 6 languages, queued per language with retry/DLQ and refunds, drafts labelled machine translation, channel Quran edition per language; admin grants are live |
| P3-BULK | Transcribe all of a channel's videos that have no captions (owner, 2026-12-20) | In review in [AlUmmahNow#2624](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2624). The **Transcribe** action in Studio → Content → Videos: an icon in the page's one action bar (icons with tooltips; what doesn't fit on a phone is in its More menu), in each row's menu, and a link in each video's Subtitles section. With nothing selected it covers the whole channel; with a selection, only those videos. It always leaves out videos with a caption track, a draft in any language or a caption job at work (Shorts are included). The preview says how many will be transcribed and how many already have captions, their total length, the caption minutes needed and the minutes left (the channel owner's tier + grants; nothing about minutes left for an Unlimited owner). Videos that don't fit are listed as skipped. Confirming starts one queued, idempotent admin job per channel (`video.transcribe-missing`), which goes through the channel or the selection page by page, with no limit on how many of the channel's videos it takes, and starts each video's ordinary caption job: same minutes, refunds and daily budget wait, and never below a balance of 0. Language detected per video, or one chosen for all. Per-video states and Retry show in Studio and, for super admins, on the channel's page in the videos admin (audited); a failed run raises an Errors page item. Needs `video.edit`; 404 `feature_off` while transcription is off. |
| P4 | ElevenLabs/DeepL adapters, viewer-side translated titles (owner decision) | Building in [AlUmmahNow#1398](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1398): DeepL Pro adapter (off by default, admin switch); viewer titles labelled "Auto-translated" with "Show original", en/ar only, with a channel opt-out. Whether viewers see them is **waiting for the owner**, so it is an admin setting (Admin → Captions & translation → "Show viewers machine-translated titles"), on by default as built: either answer is a toggle, not a rebuild. ElevenLabs not built |
| P5 | Transcript search; native Studio Subtitles tab; on-device desktop transcription | On-device transcription building: Studio uploads whisper.cpp segments, the server runs the Quran layer and writes an `on_device` draft with no caption minutes spent ([AlUmmahNow#1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386), [AlUmmahNowCore#43](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/43), [AlUmmahNowApple#36](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/36)). Transcript search building in [AlUmmahNow#1401](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1401): published tracks indexed as timed passages through the queue (Quran never indexed, private videos never match), search lists "Said in videos" and opens the watch page at `?t=`. The native Subtitles tab is planned. |
| DEEPL-KEY | DeepL API key set in the videos admin instead of only a deployment secret | Building in [AlUmmahNow#1728](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1728). **Caption settings → DeepL API key** is for super admins only; other admins see its state. The field is write-only and shows the last 4 characters, the plan (keys ending in `:fx` are Free and go to `api-free.deepl.com`; other keys are Pro), who set it and when, and the last **Test key** result (DeepL `/v2/usage`: characters used of the limit). **Remove** asks first. Every change is audited without the key. admin-api encrypts the key (AES-256-GCM, the cost-credentials scheme, SEARCH_DB `service_credentials`); api-videos and the processor decrypt it in memory for each job. The admin key wins, and the bound `AI_KEY_DEEPL` secret is still used when no admin key is set. A refused (401/403) or used-up (456) key flags the Errors page (`deepl-key`; Retry runs the key test), and the job falls back to Workers AI. The Costs page shows DeepL characters and the estimated cost; this is for information only, since the Workers AI line already includes DeepL. Tests mock DeepL. |
| BULK-TITLES | Translate the titles of many videos at once (owner, 2026-12-20: "I can't translate from English to Arabic in bulk edit?"), as part of the field edit, and a way to move a title typed into the wrong language's field | In review in [AlUmmahNow#2627](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2627). In Studio's bulk edit, **Translate from the other language** is one of the ways to rename, for the English and the Arabic title separately, and a choice of the description; the field being filled sets the direction. It fills only empty fields; **Replace existing translations** asks first. One queued, idempotent admin job per field and language, up to 500 videos of one channel (`video.translate-metadata`, `POST /api/videos/bulk/translate`, `video.edit`), makes the translations. They appear in the same preview as the other rename modes, labelled "Machine translation" and editable, and nothing is saved before **Apply**: the ordinary bulk edit with the other ticked fields, per-video results, Retry and 24-hour Undo. A run left unfinished is offered again when the panel opens, also for its videos outside the selection. A title filled in meanwhile is kept. Quran in `{…}` stays as written; Quran outside it is refused, and Arabic text is not translated while the Quran index cannot be read. Failures raise an Errors page item with Retry. **Swap English and Arabic** (titles and descriptions) moves each field's text to the other one, without machine translation. Only videos whose text is clearly in the wrong field are ticked and marked (Arabic in the English field or the reverse, and the other field empty or wrong too); others can be ticked by hand. With one field filled, the text moves and the other is left empty. The API refuses a swap of texts the video no longer has (`text_changed`). |
| TA20-PUBLISHED | Translate from the published track when the language has no draft | Merged 2026-11-22 in [AlUmmahNow#1751](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1751). The source of a translation is the source language's **draft** when it has one (a draft always wins), otherwise its **published track**: sidecar captions an import attached, or a file the creator uploaded. `source_missing` only when neither exists; a published machine translation is refused like a translated draft (`source_is_translation`). The track is copied into the job's work folder when the job starts (a track replaced meanwhile changes nothing; the sidecar itself is never moved or changed, and no draft is made in its language); an admin's Retry copies it again. Quran: markers of a track published from a draft become references again; a track without markers (a file) goes through the Quran matcher first, so recitation never reaches a model (no fresh Quran copy: the job retries). The result is the same machine-translated draft the creator reviews and publishes, with the same caption minutes, 402, `draft_exists`/replace, `translation_paused`, queue retry, DLQ and Errors page Retry. One code path for Studio's Translate and the Admin Tools importer; each job and each import result says `source: draft \| published` (additive). Search migration 0072 adds `caption_jobs.source_kind`. |

Follow-ups found: [#813](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/813) (moderation still uses m2m100), [#814](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/814) (purge leaves subtitle files).

## Quran text copy: operations

- **The copy** lives in each environment's private media bucket (`quran/current.json` → `quran/text/<version>/`, plus the matcher index), written by the processor's Content Sync (daily cron 03:41 UTC, or **Sync now** on the Errors page item `quran-sync`).
- **2026-11-16 incident:** the sync failed every day from 2026-11-14 in production, stage and QA. Four verses (2:181, 8:6, 13:37, 37:130) each have one QF word written as two (بَعْدَ مَا, إِلْ يَاسِينَ). That word's own Imla'i text has the same space, but the build split the verse on spaces and got one token too many. No copy was ever written, and the passage API answered 503. Fixed in [AlUmmahNow#1506](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1506): a word row spans as many Uthmani tokens as its Imla'i text has words, and the totals must still add up exactly.
- **Hidden while unavailable** (owner rule, "Hidden when off"): `GET /api/me/features` has `quranText`, true only while the copy is synced and fresh (under 7 days, per the QF terms). Without it:
  - `GET /api/v1/quran/passage` answers 404 `feature_off`, with one warning log per isolate. It is not a server error and never reaches the Errors page.
  - Studio's Quran span card shows only the reference and the quran.com link: no text, no "unavailable" note, and no Different reference.

## QF terms (2026-11-21)

Quran Foundation answered our permission email (O13) on 2026-11-21. These terms bind every app that touches Quran text, including the native apps, Tools and search:

> - No caption files that keep Quran text and translation permanently with each video; no exception or partnership.
> - Outside Content Sync, QF content may NOT be stored for more than 1 week. Compliant: store only verse keys + our own timestamps in captions; load text + translation at play time from the Content API, or from a Content Sync copy synced at least every 7 days.
> - Content Sync covers quran_core (Uthmani text, word-level data), translations, word-by-word translations, transliterations, tafsirs, recitations, chapter_recitations (word timing segments), articles.
> - No fixed rate limits; on HTTP 429 back off and honour Retry-After.
> - New backend apps with Client Credentials get granular scopes (content.quran.read, content.translations.read) instead of `content`. Frontend apps get no Content scope and must call Content through our backend.
> - Attribution wherever the text appears: "Quran data provided by Quran Foundation (https://quran.foundation/)" plus the translation edition by name.

The attribution format was relaxed on 2026-11-23: a short linked credit next to captions, the full line on a Credits page ([below](#qf-attribution-format-2026-11-23)).

Refs: [Content Sync, offline content](https://api-docs.quran.foundation/docs/tutorials/content-sync/getting-started#content-available-for-offline-sync) · [Quickstart](https://api-docs.quran.foundation/docs/quickstart/) · [FAQ: rate limits](https://api-docs.quran.foundation/docs/tutorials/faq#are-there-rate-limits) · [Connected apps: attribution](https://api-docs.quran.foundation/docs/connected-apps#content-and-attribution-requirements)

**Where we stand** (full audit table in spec §9.5):
- **Already compliant:**
  - Caption drafts, published tracks, transcript search, the review pipeline, transcript translation, inline translation and on-device captions store verse keys and our own timestamps only.
  - The Content Sync copy syncs daily and is deleted at 7 days.
  - The native apps make no direct QF calls, hold no credentials, keep no offline copies and bundle no Quran text.
  - No stored data violated the terms, so no cleanup job was needed.
- **Fixed in [AlUmmahNow#1716](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1716):**
  - 429 honoured everywhere we call QF (`Retry-After` in seconds or as an HTTP date, bounded backoff with jitter).
  - api-videos requests only `content.quran.read content.translations.read`; the processor requests `content.sync.read`. Both clients already hold these scopes, so nothing changes for the owner.
  - A copy not synced for over 3 days flags the admin (`quran-stale`, **Sync now**).
- **[AlUmmahNow#1722](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1722)**, held for the owner's screenshots:
  - Every served cue with Quran text or a translation ends with QF's attribution line (en, or ar right to left). A translated cue also names its edition.
  - Because the line is part of the cue, the web player, the native apps and embeds all show it without app releases.
  - Studio's span card uses the same wording.
- **Rules for other work:**
  - TOOLS-ADMIN: local transcription, transcript translations and SEO keywords.
  - DISCOVERY: the search index.
  - Store and send references only, never QF text. Quran spans are never machine-translated, never indexed as text, and never used as SEO keywords or descriptions.
  - Any QF text shown comes from our API, with the attribution line. No QF credentials in any app.

## QF answers (2026-11-22)

QF answered yes to all five follow-up questions. Decision record: [QF1](decisions.md#qf1-quran-foundation-content-use).

> 1. The derived index is OK, **never for ML training, fine-tuning or evaluation**.
> 2. `mushafs:4` is available; `mushaf_word` rows carry the Uthmani text, linked to quran_core words by `word_id`.
> 3. A viewer may download the subtitle file for one video with the verse text filled at download time, unaltered, with the attribution inside the file.
> 4. Offline device copies refreshed from our synced backend at least every 7 days are fine.
> 5. Web pages and JSON-LD are OK if the text is served fresh.

**What changed ([AlUmmahNow#1734](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1734), live in v2026.11.22):**
- **Downloads:** `GET /api/v1/videos/:id/subtitles/:lang/download?format=vtt|srt` returns one video's track as a file.
  - The verse text is filled at download time exactly as it is served for viewing.
  - QF's attribution (en + ar) and the edition go in a `NOTE` block in VTT, or a first zero-length cue in SRT.
  - The response is `no-store`, built for each request and never stored.
  - **Viewer downloads: built, off by owner decision 2026-11-22** ([AlUmmahNow#1735](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1735), merged 2026-11-22, not released yet). The player's **Download captions** row («تنزيل الترجمة») is kept behind an admin switch: videos admin → Caption settings → "Let viewers download captions" (`viewerDownload`, default off), which feeds the `viewerCaptionDownload` feature.
    - Off: the player shows no Download row at all.
    - Off: after the video's own read rule, the download API serves only site admins and the video's team with `video.edit` (owner, channel owner/admin/editor), which is how Studio downloads. Everyone else gets `404 feature_off`: anonymous callers, other users and channel moderators.
    - On: anyone who can watch the video can download its shown track from the player.
- **Creators download their own captions in Studio ([AlUmmahNow#1743](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1743), in review, held for the owner's screenshots):**
  - Every ready published track and every caption draft has **Download captions** («تنزيل الترجمة») with WebVTT (.vtt) or SubRip (.srt).
  - It works for private, unlisted and draft videos. The owner and channel staff who may edit captions can download. Channel moderators and other users can't.
  - Drafts come from `GET /api/v1/videos/:id/captions/drafts/:lang/download?format=vtt|srt`. That endpoint is limited to the owner or channel `video.edit`. It renders the draft the way publishing would and fills the Quran text the way a served track is filled: accepted spans get the official text, unconfirmed suggestions get a reference. The attribution goes inside the file, and the file is `no-store` and never stored.
  - Published tracks use the download above, which follows the video's visibility ([AlUmmahNow#1742](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1742)).
  - Studio fetches the file through a same-origin route with the creator's session and saves it under the API's file name. The text is never changed in the browser.
- **Content Sync:** syncs `quran_core:1;mushafs:4`.
  - Verses are cut into words by `mushaf_word.text` (`word_id`), which is not stored twice.
  - It falls back to the Imla'i spans, with a warning, if the mushaf words are missing, not Uthmani, or differ.
- **No-ML guard:** the rule is written where the index is built and read, and in spec §9.4 and §9.6.

**Who may read captions ([AlUmmahNow#1742](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1742), merged 2026-11-22, not released yet):** the caption list, the viewing route and the download follow the video's own read rule (`GET /api/videos/:id`).
- A removed, soft-deleted or pending-deletion video gives 404 to everyone. So does a video that isn't open to anyone (private, draft, scheduled, still processing, held or rejected by review), unless the viewer is allowed to see it. It is the same 404 as the video page, so the video's existence is never revealed.
- The owner and channel members with `video.view_private` read those captions with their token. These answers are never cached (`private, no-store`, no ETag or 304). The list says `restricted`, so the player fetches each track with the token.
- Only a video open to anyone serves its captions with public caching and an ETag.
  - Audit: no pipeline uses the index, the QF text or QF timings as training or evaluation data. Fixtures are synthetic.
  - One 2026-11-11 research timing measurement used QF word segments as ground truth. It predates the answer, its data was never kept, and it is not repeated.
- **Offline and pages:** never restricted in code. No app keeps an offline copy and no page renders verse text today.
  - A future offline copy must refresh from our backend at least every 7 days.
  - A future page renders the text live, with the attribution.

**Rules for TOOLS-ADMIN and DISCOVERY (added):**
- Never export the index, Quran text or QF timings as a dataset, eval set or ML input.
- A download or export holds one video and fills the text at the moment it is made.

## QF attribution format (2026-11-23)

QF's written answer to the owner on 2026-11-23:

> "Yes, a shorter format is fine. Next to the captions, a short credit such as 'Source: Quran Foundation', linked to https://quran.foundation/, is enough. Please show the full line, 'Quran data provided by Quran Foundation (https://quran.foundation/)', together with the name of each translation edition you use, on a page viewers can easily reach, such as your FAQ or the page footer."

Ref: [QF FAQ: what attribution or copyright information should I show](https://api-docs.quran.foundation/docs/tutorials/faq#what-attribution-or-copyright-information-should-i-show). Decision record: [QF1](decisions.md#qf1-quran-foundation-content-use).

**What it changes ([AlUmmahNow#1767](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1767), held for the owner's screenshots):**
- **Caption cues:** every served cue with QF text ends with the short credit in the track's language: "Source: Quran Foundation" / «المصدر: مؤسسة القرآن» (`QURAN_CREDIT`), instead of the full line #1722 added. Players that can't link (the native apps today) show it as caption text.
- **Web player** (watch page, embeds, mini player, fullscreen): the line comes off the cue and shows as a small link to https://quran.foundation/ (new tab, `rel="noopener"`, a screen-reader name), directly under the cue at the cue's end side, in the cue's language, only while such a cue is on screen. The captions menu lists the same link while the shown track has QF text. It is the first use of the in-player link slot ([AUN-PLAYER-LINKS](AUN-PLAYER-LINKS-in-video-links.md) phase 0).
- **Studio's Quran span card:** the short credit, linked.
- **Credits page** (web `/{locale}/credits`, rail → More → Credits / «المصادر»): the full line with its URL linked, and every translation edition in use with its translator, as QF's catalogue names them. The list is generated by `GET /api/v1/quran/credits` from the shipped defaults, the platform's picks (admin) and every channel's pick, never hand-typed. While no Quran text from QF is shown on the site, the page is a 404 and the rail has no link.
- **Downloads** keep QF's full line and the edition, in English and Arabic, in the file's `NOTE` (VTT) or first zero-length cue (SRT).
- **Passage API:** `GET /api/v1/quran/passage` adds `credit` (the short credit and its URL) next to `attribution`.
- **Native apps** (Apple, Android, Desktop): the short credit shows as caption text; a tappable link in their players is AUN-PLAYER-LINKS phase 4.

## Caption versions (owner, 2026-12-28)

> "allow multiple versions of transcriptions and translations, so when i say transcribe it doesnt tell there is already one, just give each an id"

Released on the website (v2026.12.28.5, [AlUmmahNow#2871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2871)), in Studio for Windows and Linux (v2026.12.55) and in the importer (v2026.12.28.4). Studio for Mac, iPhone and iPad is merged and in the next Apple release. Every transcription, translation, uploaded file, on-device transcript, import and review transcript is kept as a **version**, with a number per video and language ("Version 3") and an id to copy. This replaces the two tracks per language of 2026-12-13.

| Rule | How it works |
|---|---|
| A run is always a new version | No "already exists" and no Replace question. Only the same press sent twice is one version: each press carries a `requestId` |
| Nothing overwrites anything | A run never changes, replaces or deletes another version. Editing one changes only that one |
| Viewers see one per language | Publishing a version takes the place of the one before, which stays and can be published again. The database allows one published version per language; of two presses at the same moment the last wins |
| Automatic work never takes over | Jobs nobody pressed for, and imports, publish only where viewers have nothing. A person's Publish may take the place of an uploaded file |
| Translations come from a version | The one picked, else the published one, else the newest. The version says what it was made from ("From Version 2 · Arabic"), also after that one is deleted |
| Delete is for one version | The published one is unpublished or replaced first. Translations made from it stay. Deleting a video for good deletes them all |
| What a run takes | Each run uses caption minutes, shown before it starts. The limit on translation languages counts languages, not versions. "Transcribe everything without captions" still skips videos that have captions |

**What a video had before** becomes versions by itself, the first time its captions are worked on, and viewers see no change. Where a language had two live tracks, the one viewers got by default stays published and the other becomes an ordinary version.

**Quran.** Versions hold verse keys only, as drafts did. A download is made for each request with the official text and its attribution, and is not stored.

**API.** `GET /api/videos/{id}/captions/versions?language=`, then `GET | PUT | DELETE …/{versionId}`, `POST …/publish`, `POST …/unpublish` and `GET …/download?format=vtt|srt`, for the owner and channel roles that may edit videos. Released apps keep working: the endpoints by language use the newest version that is not published. Details are in `docs/specs/TRANSCRIPTION-TRANSLATION.md` §5.6.6 of AlUmmahNow.

| Where a version shows | State |
|---|---|
| Website Studio | Released in v2026.12.28.5, [AlUmmahNow#2871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2871) |
| Videos admin: Captions jobs and the video page show the version id | Released in v2026.12.28.5, [AlUmmahNow#2871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2871) |
| `aun` command line and the MCP app | Released in v2026.12.28.5, [AlUmmahNow#2871](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2871) |
| Studio on Windows and Linux | Released in v2026.12.55, [AlUmmahNowDesktop#316](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/316) |
| Studio on Mac, iPhone and iPad | Merged, in the next Apple release, [AlUmmahNowApple#305](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/305) |
| The importer (Tools) | Released in v2026.12.28.4, [AlUmmahNowTools#222](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/222) |

**In the editor**, text typed while a save is on its way is kept and saved next, and Publish always includes the last edit. Saves and publishes go one at a time, so an editor never conflicts with itself. On the website and in the Apple apps, closing saves first; if that save fails, the editor stays open and says so, and closing again leaves. The Windows and Linux app asks before closing with unsaved changes. Website: v2026.12.28.9, [AlUmmahNow#2915](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2915). Windows and Linux: v2026.12.56, [AlUmmahNowDesktop#324](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/324). Apple: with [AlUmmahNowApple#305](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/305).

**Imports** (Tools, for a video that is already on the site):

| The site has | The file |
|---|---|
| No captions in that language | Is added and published |
| Only machine captions | Is added as a version. Viewers keep what they see until the creator publishes it |
| The same text | Changes nothing |
| The creator's own captions, and they differ | Waits in Studio. The creator uses it, keeps the current captions, or downloads it to compare |

One import waits per language, and the newest wins. A text the creator turned down is not offered again.

**In the players**, a language shows once, named after what is published: "English" for the creator's captions, "English (auto-translated)" or "English (auto-generated)" for the machine's; «الإنجليزية», «الإنجليزية (ترجمة آلية)» or «(تفريغ آلي)».

## A font that adds vowel marks (2026-12-27)

Viewers can choose the font "With vowel marks (tashkeel)" / «بالتشكيل» for Arabic captions. The font, [Tashkeel Kitab](https://github.com/ieasybooks/tashkeel-kitab) 2.2 (SIL OFL 1.1), draws the marks from rules inside the font file. The caption text does not change, and marks already in the text are kept.

- **An option, never the default.** Only Arabic captions change. In the apps the choice shows only when the video has Arabic captions. It is kept with the other caption settings on that device.
- **Its own option on the website too.** The website first offered it as one of Caption style's fonts. It is now a switch beside the font list, and the two never change each other ([AlUmmahNow#2865](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2865), [details](AUN-VIDEO-PLAYER-production-video-player.md#vowel-marks-in-caption-style-2026-12-28)). Because the website's window holds one style for every video, the switch shows there whether or not the video has Arabic captions.
- **It makes mistakes, and the app says so.** By its authors' figures, 92% of modern Arabic words come out fully right. A line under the choice says the marks are added automatically and can have mistakes.
- **Never on Quran text.** The authors' figure for a three-word fragment of an ayah is 81.6%, so the font must not touch one. The players leave these in the usual font, with exactly the served marks:
  - the text between ﴿ and ﴾, over several cues if the verse runs on, with the `(…)` or `[…]` reference after it;
  - a cue credited to the Quran that has no brackets, and a cue with a stray or reversed closing bracket;
  - text that has a sign only the Quran's spelling uses, such as a small high waqf sign or ٱ.
- **One rule, one test file.** The website's `caption-vowel-marks` rule and its 20 test tracks are copied to the Apple, Android and Desktop repositories. A change goes to all four.
- **No new cue data.** The caption pipeline already puts recognized verses between ﴿ ﴾, so the rule reads the caption file itself. A verse that a creator typed without brackets, credit or Quran signs looks like any other sentence, and the font marks it.
- **The file.** `scripts/fonts/build-tashkeel-captions.py` in AlUmmahNow builds "Tashkeel Captions" from the original: the `ss01` form is always on, because Android, Windows and Linux text views cannot all switch a font feature on. Android shapes text one word at a time, which hides the neighbouring words from the font's rules, so its file has the space under a second code (U+205F) that Android does not cut at, and the app draws with that one. The website serves the WOFF2 (1.9 MB) from its own address once the font is chosen. The apps carry it (the same WOFF2 on Apple; a 10 MB TTF, about 3 MB of the download, on Android, Windows and Linux), so it works offline, and read it only once it is chosen.

| Platform | Where the choice is | Pull request |
|---|---|---|
| Website, embed, Shorts, Studio preview | Caption style | [AlUmmahNow#2861](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2861) |
| iPhone, iPad, Mac, Apple TV | The player's subtitle settings | [AlUmmahNowApple#302](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/302) |
| Android phone, tablet and TV | Caption style; on TV, the captions button | [AlUmmahNowAndroid#237](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/237) |
| Windows and Linux | The font button beside the subtitles | [AlUmmahNowDesktop#310](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/310) |

No app burns captions into an exported video or clip, so there is nothing to offer there. A Cast receiver draws captions in its own style.

## Decisions and constraints

- [O1](decisions.md#o1-cost-conscious-design): Cost-conscious design (decided)
- [D10](decisions.md#d10-transcription-location): Transcription location (decided 2026-11-14: server by default, on-device option in desktop Studio)
- [QF1](decisions.md#qf1-quran-foundation-content-use): Quran Foundation content use (decided 2026-11-22: index never for ML, one-video downloads, `mushafs:4`)
- **Users are never told about the site's caps, budgets or limits** (owner, 2026-12-20). When the translation allowance is used up, bulk items only show "Queued" and continue by themselves; the Translate button and title suggestions say it can't be done right now. The reason and the reset time (UTC and ET) are in the videos admin only: the Jobs note and the Errors page. A person's own plan limit may still be shown.
- The open owner decisions O1–O15 (O12: QF granular scopes work, Search scope pending; **O13: answered by QF 2026-11-21, see [QF terms](#qf-terms-2026-11-21)**; O14: creator confirms Quran) (ElevenLabs/DeepL keys, tier minutes, budget, viewer-side titles, Quran editions) are in spec §14.

## Subtitle upload compatibility

The client parity changes are in review. Web Studio previews SRT, WebVTT and SBV using the API parser, including short Whisper timestamps and Arabic cues. The limit for one track is 1,048,576 bytes of UTF-8 text. Tools and Desktop Studio measure the text after decoding. They support marked Unicode, recognizable BOM-less UTF-16 and identifiable Windows-1256 or Latin-1 text. If the encoding is ambiguous, save the file as UTF-8.

Track keys retain their language, script, region and exporter subtags. For example, `ar_EG` becomes `ar-eg` and `zh-Hans-CN` becomes `zh-hans-cn`. Translation reads the selected published track and uses its base language when choosing targets. Tools sends groups of up to 20 tracks and records each attachment job before sending the next group. A regression fixture covers converting an Arabic lecture with 6,001 cues to a draft.

Implementation and verification are tracked in [web Studio and API #2501](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2501), [Tools #164](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/164) and [Desktop Studio #181](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/181).
