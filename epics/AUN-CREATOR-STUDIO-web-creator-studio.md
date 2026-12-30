[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Web Creator Studio

| | |
|---|---|
| **ID** | `AUN-CREATOR-STUDIO` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **in progress**: Studio shipped in `v2026.11.11.4`; completing it (Comments, and Posts, Playlists, Customisation and Settings moved into Studio) is open in [AlUmmahNow#1382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1382), held for the owner's screenshots |
| **Last updated** | 2026-12-06 |

> Spec merged ([#476](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476)); the Studio stack #478–#498 merged 2026-11-11 as [#498](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/498). Since then: bulk rename and edit ([#765](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/765), [#809](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/809), [#812](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/812)), creator trash ([#764](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/764)), Studio Live ([#872](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/872)), and the Videos list from cache ([#794](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/794)). In review (WEB-6, 2026-11-14): Studio **Comments** ([#771](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/771)): one inbox for a channel's video and post comments with Inbox, Held and Removed (kept 90 days), search and filters, bulk approve, remove, restore, pin and heart, replies as the channel and per-channel blocks, all by channel role (`comment.moderate`), backend [#1388](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1388); Posts, Playlists, Customisation and Settings moved into Studio with 301s from `/settings/channel/*` ([#772](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/772)) and the scholar Write article / My articles links ([#744](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/744)), [#1382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1382), held for owner screenshots; channel editors and managers without a tier of their own upload under the owner's tier ([#759](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/759), [#1369](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1369)). The native Studio apps are tracked in [Epic 18](E18-studio-mobile.md) and [Epic 19](E19-studio-desktop.md).

## Goal

A dedicated Studio area of the web app for creators.

## Decisions and constraints


Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Editing a video

The editor uses the shared site header and a sticky Save and Back to videos bar in English and Arabic. The bar shows unsaved changes and asks before discarding them. The Videos list is the return destination, and its Upload action remains available there. Add to playlist lives in the Playlists section of the form.

A saved caption title suggestion appears inside the matching language fields when the editor opens. Accept fills the fields for review before Save. Dismiss persists for that video and removes its ready badge from the Videos list. Suggest appears when captions are available and the video has no stored suggestion or dismissal. The workflow applies to placeholder titles. [Editor follow-up](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2168) · [Title suggestions in Studio and Tools](TOOLS-ADMIN-admin-import-tool.md#suggestions-from-transcripts-owner-2026-11-21)

**The preview keeps its place.** The server sends the collaborators, the kids check and the category suggestion with the page, so nothing pushes the preview down while it loads and Play works on the first press. On narrow phones the chapter buttons go under each other, and the page no longer scrolls sideways. [AlUmmahNow#3011](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3011), in [`v2026.12.30.5`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.5).

Also, since [`v2026.12.30.6`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.6):

- A Short's preview has its final layout from the first paint, so Play works on the first press there too ([AlUmmahNow#3014](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3014)).
- The editor and the upload page have Studio's plain background instead of the theme's picture, so their text is easier to read ([AlUmmahNow#3013](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3013)).
- A Short's preview is upright from the first paint, so nothing under it moves ([AlUmmahNow#3015](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3015)).

**From an upload to its editor.** When an upload has finished, its card and each finished row of a batch have an **Edit video** link. [AlUmmahNow#3010](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3010), in [`v2026.12.30.5`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.5).

## Tags (AUN-939, 2026-12-28)

One tag field, with one set of rules, wherever a video or live takes tags: upload, edit, bulk edit,
templates and live, on the website and in the native Studio apps and the importer. Tags are chips.
Nothing is added without a tap.

| Where | State on 2026-12-29 |
|---|---|
| Website and API | released in `v2026.12.28.4` |
| Android Studio | released in `v2026.12.28` ([AlUmmahNowAndroid#239](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/239)) |
| Windows and Linux Studio | released in `v2026.12.53` ([AlUmmahNowDesktop#315](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/315)) |
| Importer in Admin Tools | released in `v2026.12.28.3` ([AlUmmahNowTools#221](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/221)) |
| iPhone, iPad and Mac Studio | on TestFlight in `v0.1.37` ([AlUmmahNowApple#306](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/306)). A long text in the box can show its first line cut off on iPhone; the fix comes in the version after ([AlUmmahNowApple#312](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/312)) |

1. A comma (`,` or `،`), a semicolon (`;` or `؛`), a tab or a new line separates tags. A space does not.
2. A `#` at the start of a word starts a new tag and is removed; inside a hashtag, `_` is a space.
3. Tags are trimmed, and white space inside one becomes a single space.
4. Tags that differ only in letter case, tashkeel or tatweel are the same tag. The first spelling is kept.
5. A tag has at most 50 characters and a video at most 30 tags.
6. Text is never cut or lost silently: what is too long, or beyond 30, stays in the box with the reason.
7. Enter, a separator, picking a suggestion, leaving the field and Save each make tags of the text.
8. Backspace in the empty box removes the last tag.

The server applies the same rules to every client. An upload never fails because of a tag.

**Suggestions**

- **From this video**: tags found in the title, description, transcript and translated captions, each
  saying where it was found. Word matching answers at once, and a queued AI step (`video.suggest`,
  [TA-18 and TA-21](TOOLS-ADMIN-admin-import-tool.md)) adds more when it is ready. It never starts a
  transcription. Verses are taken out of the text first and are never a tag; the name of a surah or
  topic can be, per the [Quran Foundation terms](TOOLS-ADMIN-admin-import-tool.md#quran-foundation-terms-binding-2026-11-21).
  On a live stream's form the group is "From the title and description".
- **In the other language**: after a tag is added, its Arabic or English counterpart is offered.
- **Your channel's tags**: with nothing typed, the most used ones as chips under the box, eight at most.
- **While typing**: a list of the channel's own tags, then terms from the shared Arabic and English
  glossary. No list opens before something is typed, and it stays below the box.

Channel owners, admins and editors get suggestions. Admin Tools gets the same answers through
admin-api with the `imports:manage` permission.

The rules, the API and the shared test cases each client reads are in
[docs/features/25-tag-suggestions.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/features/25-tag-suggestions.md).
[AlUmmahNow#2867](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2867) (rules, field, typing and other-language suggestions) ·
[AlUmmahNow#2868](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2868) (from this video)

## Desktop Studio parity on web

The owner approved **editor, titles and brand kit on web** on 2026-12-04 (Lawh page `al-ummah-now/waiting-prs-2026-12-04`, decision `studio-web-parity`). Use the existing web Studio Fawanees / Lantern Glass components, with English and Arabic, RTL controls and a left-to-right time axis in both languages. On-device captions and pre-encoding stay desktop-only under [D10](decisions.md#d10-transcription-location) and [D11](decisions.md#d11-who-encodes-renditions).

| Order | Story | API and acceptance |
|---|---|---|
| 1 | Brand kit and shared assets | Reuse `GET/PUT /api/studio/brand-kit`, `GET/POST /api/studio/assets` and `GET/DELETE /api/studio/assets/:assetId` with the active channel header. All channels and their teams read the owner's kit and files. The account owner can edit the bilingual name, palette, logo, intro, outro, lower-third template and watermark settings, and upload or remove assets within the existing quotas. [Server #1386](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1386) · [Desktop #45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45) |
| 2 | Titles and lower thirds | Start from one stored source. Use the kit endpoints for defaults and the new project/export APIs below for versioned EDLs. Add, edit, move, retime, remove, undo and redo titles. Preview a centred title or a bar, box or minimal lower third with the kit's colours, side and logo. Shape Arabic and English lines independently and burn them into the export. Ship both publishing choices with this story. [Desktop #48](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/48) |
| 3 | Video timeline | Extend the same project/export APIs to trim, split and ripple cut, join eligible clips, move and append clips, and undo or redo each edit atomically. Test identical EDL operations and flattened results against Core fixtures. Keep projects portable by resolving source bindings separately from the EDL. Carry caption timing through cuts and other timeline edits when replacing media. [Desktop #46](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/46) · [Core #43](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/43) · [Core #46](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/46) |

Add authenticated `GET/PUT /api/studio/projects/:videoId` for loading and saving a Core EDL v1 draft with revision checks. Add `POST /api/studio/projects/:videoId/exports` and `GET /api/studio/projects/:videoId/exports/:exportId` to queue a saved revision and report progress, failure or a private download. The server verifies channel edit permissions on the project and access to every source and logo, then resolves stored media IDs and snapshots the render inputs. The media renderer uses the validated EDL's millisecond ranges, composites titles with Arabic shaping, and writes an MP4 to private storage. Repeat requests for the same export are safe to retry.

After a render succeeds, Studio offers a download and two publishing choices through `POST /api/studio/projects/:videoId/exports/:exportId/publish`. Both pass the rendered media through the normal processing pipeline and report its progress. Retrying the same request must reuse the same processing job and destination video.

- **Replace this video's media** keeps the video ID, URL, views, comments, and caption tracks. Keep serving the previous media until the new playback is ready. Flag the video for caption timing review when edits shift or remove source ranges. Keep the original upload and its caption timing so Studio can revert through the same processing pipeline.
- **Save as a new video** creates a separate draft on the channel, subject to its normal upload permissions and limits. Its publishing controls follow the existing draft workflow.

### Brand kit and shared files

Open **Studio → Settings → Brand kit**. Account owners can edit the palette and assign a shared image as the logo and shared videos as the intro and outro. The preview uses the chosen lower-third template. Channel teammates can view the kit and download files for the active channel. Removing a file clears any brand kit selection that used it. [AlUmmahNow#2302](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2302)

### Titles and publishing

Open **Titles and lower thirds** from a video's Studio details. Add timed titles in English or Arabic, preview the result with the channel's brand kit, and use Undo or Redo for individual title edits. A finished export can be downloaded, used to replace the original video record's media or saved as a new draft. The replacement retains the source for restore. [AlUmmahNow#2303](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2303)

Each PR targets main in the order above and includes focused tests and English/Arabic Studio screenshots. The render tests check cut boundaries, audio and mixed-direction title overlays against synthetic media.

### Video timeline

Open **Studio → Content → Videos → Edit video timeline**. Trim a clip, split at the playhead, cut a range, join consecutive clips from the same source, move clips, or append a ready video from the channel. Undo and Redo apply to timeline edits and title changes. The source resolver at `GET /api/studio/projects/:videoId/sources/:sourceId` checks channel access. Studio can preview the retained source after a replacement, and Restore original media remains available while working on a newer edit. [AlUmmahNow#2304](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2304)

## Filtering the Videos list (owner 2026-12-15)

**Studio → Content → Videos** has one filter bar, built on YouTube Studio's model. It replaces the
status row and the row of dropdowns.

- **Filter** opens one menu. Status comes first: **All** (the default, with a count), each status,
  **Needs attention**, and **Recently deleted**. Then Visibility, Type, Duration, **Uploaded** (last 7,
  30 or 90 days, or the last year), Category, Language, **Has duplicates** (with a count) and Has title
  suggestion.
- Only the filters that are set show, as chips. A chip reopens its choices, and × removes it.
  **Clear all** appears while anything is set. Picking the chosen value again turns it off. Sort is a
  separate control. The URL keeps every choice.
- On a phone, the bar is the search box and one **Filters (n)** button. The sheet holds status,
  filters and sort.
- **Needs attention** lists every video with a problem the creator can fix. Each row has one chip per
  reason, and each chip links to the fix. The reasons are: processing failed, not approved, stuck
  processing, playback problem, captions failed, needs a title, no thumbnail, check thumbnail, and
  possible duplicate. Duplicate rows open that group's comparison in Studio → Duplicates.
- API: `GET /api/channels/:id/content` with `status=all|…|needs_attention`, `duplicates=true` and
  `uploaded=`. A request without `status` is still Published, for older clients. The summary counts
  add `all`, `needs_attention` and `duplicates`. Everything is read from the D1 index through
  indexes and triggers (migration `search/0164_studio_attention.sql`).

The spec the native Studio apps follow (Apple, Android, Desktop) is
[docs/studio/VIDEO-FILTERS.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/fix/studio-filter-selected-state/docs/studio/VIDEO-FILTERS.md).
[AlUmmahNow#2560](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2560)

While a video is processing, the list and its counts follow it without a reload: the row moves from **Processing** to its new status by itself. [AlUmmahNow#3010](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3010), in [`v2026.12.30.5`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.12.30.5).

## Replacing suggested titles in bulk

Use **Has title suggestion** to filter the Videos list, then select individual videos or choose **Select all with suggestions**. **Replace titles with suggestions** shows the current and suggested titles by language before confirmation. Rows with a creator-set title require a separate opt-in, and selections with no stored suggestion count as skipped.

The confirmed replacement runs in the jobs queue and shows progress and per-video results. Retry reprocesses technical failures. Replacements clear their ready badges. The operation records the previous title for each replacement, with Undo available until another title edit changes the video. [AlUmmahNow#2172](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2172) · [TA-18](https://linear.app/hamzalabs/issue/AUN-589/ta-18-suggest-on-the-site-studio-and-videos-admin)

## Recover a failed video

In Studio, open **Content → Videos → Failed**. Each processing failure explains what happened in the page’s language. **Process again** queues the same video from its stored original and keeps its metadata. The same action is available in the video editor. **Upload again** is available when the original is missing or the file needs replacement.

**Process all failed again** visits the whole channel, including videos outside the current filters. It queues eligible videos and reports which need another action. Both Studio and admin retries use the same transcode queue and share its active job limit. Once a retry is queued, the video appears under **Processing** with its current job status and leaves the **Failed** count.

Channel owners, admins, and editors can request a retry through their channel upload permission. Studio audits the attempts, with a five-minute cooldown per video and rolling 24-hour limits of three accepted retries per video and 20 per channel. At the limit, Studio tells the creator that staff will review the failure and adds a Retry action to the admin Errors page.

## Editing the channel profile

**Customisation → Profile** is the channel header itself, edited in place ([AlUmmahNow#2282](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2282), using the editor from [#441](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/441)). With **Edit mode** on, the banner, avatar, name, @handle and description are changed where visitors see them, and the About links, contact email and location below the header. A language switch picks whether the English or the Arabic name and description is edited; either language alone is enough for a name. The @handle is checked while it is typed, and an unavailable one can't be kept. Only roles with `channel.handle` can change it; a channel admin sees it read-only.

Text changes are drafts counted in the sticky unsaved-changes bar. **Save changes** sends one update and **Discard** puts the saved values back. Each image (avatar and banner) has a single entry point ([AlUmmahNow#2342](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2342)): pressing an existing image opens a Change / Remove menu (with Remove guarded by the in-app confirm dialog and disabled while uploading), while pressing an empty slot opens the file picker directly. Banner and avatar upload as soon as they are cropped (queued so the last pick wins). After a save, the Studio channel switcher shows the new name and handle at once. The offline-downloads default and the translation settings stay on the page.

The old `/settings/channel/:id` pages (overview, edit, new post, playlists) are removed. Their URLs still answer with a 301 to the matching Studio page.

## Status evidence

- Merged: [AlUmmahNow#476](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476) (spec), [AlUmmahNow#498](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/498) (Studio stack)
- Merged 2026-12-05: [AlUmmahNow#2282](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2282) (Customisation → Profile edits the channel header in place; the unreachable settings pages removed)
- Merged 2026-12-06: [AlUmmahNow#2342](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2342) (single Change / Remove action menu per editable avatar and banner)
- Open (WEB-6): [AlUmmahNow#1382](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1382), [AlUmmahNow#1388](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1388), [AlUmmahNow#1369](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1369)

- Open for review. [Creator self-service reprocessing (AlUmmahNow#2176)](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2176) · [AUN-32](https://linear.app/hamzalabs/issue/AUN-32/aun-creator-studio-web-creator-studio)

## Open questions

- Spec not merged; scope as in the PR.

## Conflicts between sources

- No epic number. Overlaps native Studio epics 18/19 and Epic 26.10 Studio surfaces.

## Sources

- [CREATOR-STUDIO.md (PR #476)](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476)
- [AlUmmahNow#476](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/476), [AlUmmahNow#482](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/482)
