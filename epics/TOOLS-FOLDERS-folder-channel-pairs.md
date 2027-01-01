[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Tools: folders that fill a channel by themselves

| | |
|---|---|
| **ID** | `TOOLS-FOLDERS` |
| **Owning repos** | [AlUmmahNowTools](../repos/AlUmmahNowTools.md) (the app), [AlUmmahNow](../repos/AlUmmahNow.md) (two small additions to the admin import API) |
| **Status** | **shipped** in Tools [`v2026.12.29`](https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/tag/v2026.12.29) ([AlUmmahNowTools#230](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/230)); the comparison with every video of the channel ([AlUmmahNowTools#237](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/237)) is merged and not released yet |
| **Last updated** | 2026-12-31 |
| **Origin** | Owner, 2026-12-29: "i want to be able to set channel <-> folder pairs in importer tools and run folder scanner for auto check and upload, with first time checking all items and later new items with a full recheck options" |
| **Linear** | [AUN-963](https://linear.app/hamzalabs/issue/AUN-963) |
| **Replaces** | `TP-7` of [TOOLS-PLANS](TOOLS-PLANS-tools-consolidation-testing-research.md) (AUN-873) and the watch and approvals part of `TA-14` in [TOOLS-ADMIN](TOOLS-ADMIN-admin-import-tool.md) (AUN-585) |

A person ties a folder on their computer to a channel. The app checks everything in the folder once, uploads what the channel does not have, and from then on uploads what is new. It never uploads a video twice, never brings back a video somebody deleted without asking, and never changes the person's files.

## What it does

### Pairs

1. A pair is one folder and one channel. There can be any number of pairs, and one channel can have several folders.
2. A folder that is the same as another pair's folder, inside it, or around it, is refused with the name of the other pair. Links and letter case are resolved first. A folder inside a pair that leaves out subfolders is refused too: turning subfolders on later would make the two overlap.
3. The channel is chosen with the import page's own picker: search by name or handle, with the owner shown.
4. Subfolders are included unless the person turns them off for that pair.
5. A pair keeps the import page's choices, with the same controls and defaults: transcribe the videos that have no captions, what they speak, translate the captions. Encoding on this computer and the speech model are one setting for the whole app, on the Settings page; Channel folders shows what is chosen and links to the exact card ([AlUmmahNowTools#236](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/236)).
6. The import page has **no visibility control**. A video's visibility comes from the info file next to it, and is public when there is none. Pairs do the same, and the add dialog says so in plain words before anything is added.
7. Changing the channel of a pair starts its first check again, against the new channel. What is on the old channel stays there.

### The first check

8. The first check compares the folder with **every video of the channel**, however it was uploaded: on the website, in Studio, from YouTube or with Tools ([AlUmmahNowTools#237](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/237), [AlUmmahNow#3042](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3042)). It compares sizes and file names from the two lists alone, without reading a file, and shows at once how many videos the channel has, how many files of the folder are there, and how many will upload. Those start to upload right away, without asking again. Adding the pair is the agreement, and the dialog says so.
   - Only files that stay in doubt are compared further, while the others upload: the first and last MiB, then the duration. A file is read whole only where the site knows nothing of its video but the SHA-256.
   - The page counts them as **Being compared**. What nothing can settle is for the person to decide (16).
   - A file that was recognised says how: by its size and file name, by its size, beginning and end, or by its size and duration. The first and the last of these have **Upload anyway**.
   - Of some older videos the site does not know the file size (until [AlUmmahNow#3050](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3050) it was replaced by the storage size after processing). A file that could be one of them never uploads by itself (orchestrator, 2026-12-31). The same name or title and the same length within a second, with one candidate on each side, count as already there: **Matched by name and length**, a group of its own with **Upload anyway**. The same length under another name, several candidates, the same name with a length off by up to 5 seconds, or a length that is not known on one side wait for the person. A file whose length fits none of these videos uploads right away.
   - Nothing uploads before the channel's list is loaded.
9. "Not usable" is a video type the site does not take, an empty file, or a download that never finished. Each is listed with its reason.
10. A video that was on the channel and was deleted there is listed separately and left out until somebody chooses.

### After that

11. The app looks for new files when the folder changes, every 15 minutes, when the app starts, when a missing folder comes back, and on **Check now**. The wait between regular checks is never shorter than ten times what the last check took, so a slow share is not read without end.
12. A file is complete when two looks at least one minute apart find the same size and date for the video and for the files that belong to it, it has no unfinished-download name, and it can be opened. A side or info file, or the folder's metadata table, that arrives or changes in that minute starts the minute again.
13. A regular check reads names, sizes and dates only. When there are new files, it compares them with the channel's list, which is at most five minutes old, before they go up; what stays in doubt is compared as in 8. With no new file it does not ask for the list.

### Full recheck

14. **Full recheck**, for one pair or for all, goes through the folder and the channel again and does not trust what the app remembers about either. Every file the channel may have is read whole, and the page says so. A file's fingerprint is remembered for as long as its size and date stay the same, so what was read whole before is not read again.
15. It uploads what was missed, what had failed, and what never finished arriving. It sends new captions and new thumbnails to the video that is there. The server keeps what the channel's own people chose, as it does today.
16. Four things are listed for the person to decide, one by one or all at once:

| Found | Choices |
|---|---|
| The channel has a video that may be the file, and nothing shows for sure that it is the same. The file is shown with that video, both lengths, and what is the same | Upload · Already there |
| The video was deleted on the site | Upload again · Leave it out |
| The video file was changed since it was uploaded | Upload as a new video · Leave it |
| A person took it out of the queue before it was uploaded | Upload it · Leave it out |

"Leave it out" is remembered, and the next recheck does not ask again.

### Never twice

17. What makes two files the same is their content (SHA-256) in one channel, which the server already enforces for every import. This covers a second run, a crash, a renamed or moved file, a second computer with the same pair, and a video imported by hand.
18. A renamed or moved file is recognised by its size and date and then by content, and keeps its place in the queue.
19. The app writes down that a file is about to be queued, with the queue entry's id, before it adds the entry. After a crash it can tell which of the two happened.

### The person's folders and the queue

20. The app only reads. A file or a pair that is removed never removes a video.
21. Uploads go through the import queue the app has, with its limits, pause, pauses between tries, logs and quitting. There is no second way to upload.
22. Removing a pair asks what happens to its files still in the queue: take them out (the default) or finish them. The dialog gives the count and says that videos on the channel stay.
23. Pausing a pair stops its checks and holds its waiting files. A file that is going up finishes.

### When something is wrong

24. **The folder cannot be reached** (drive unplugged, share offline, no permission): this is a state of the pair, not an error of each file. Its waiting files are held without using up their tries. The app looks again every 30 seconds and goes on by itself. An empty answer from a folder that had files is treated the same way until a second look agrees.
25. **Signed out**: every pair waits, with one button to sign in.
26. **The channel is gone, or this account may not add to it**: the pair stops with the reason and one button (choose another channel, or check again).
27. **A file fails**: the queue tries again with growing pauses, then shows the reason and Retry. The pair shows how many failed and opens the queue on them.
28. **An info file or the folder's metadata table is there and cannot be read** (half written, damaged, closed to the app), or its publish date or visibility cannot be understood: a video that is not on the channel yet is not uploaded. Without that file a video meant for a date to come, or a private one, would be public at once. It waits, every check tries again, and the page lists it with the reason. Correcting the file or taking it away lets the video go. Importing a folder by hand follows the same rule: such a video cannot be ticked until the file is corrected and the videos are found again. For a video that is on the channel, its original date is not sent, the page counts it among the dates that could not be sent, and the next full recheck reads it again.
29. **The server is older than this feature**, so it cannot list every video of the channel or which were deleted: pairs wait and say that the site needs an update. Without that answer the promises in 8 and 10 cannot be kept.
30. **The site could not read some of the channel's videos just now**: any file could be one of them, so nothing new is queued, the page says why, and the app tries again by itself every two minutes. What is already uploading goes on.

### While the app is closed

31. Checks run while the app is open; the page says so. On Windows the app can already start with the computer and stay behind its tray icon when desktop widgets are on, and checks go on then. Nothing new is installed and there is no system service. What arrived while the app was closed is found at the next start.

## Looking at other tools

[Syncthing](https://docs.syncthing.net/intro/gui) shows one row per folder with a state in words, separates "paused", "out of sync" and "error", and [stops a folder whose path is missing](https://forum.syncthing.net/t/folder-path-missing-after-network-share-is-offline-for-a-few-minutes/8330) rather than treating its files as deleted. People there also [miss a clear state for a paused folder](https://forum.syncthing.net/t/why-is-the-status-of-the-folder-cleared-after-pausing-it/24660). What we take: one state per pair in words, the last known counts stay visible while paused, "last check" and "next check" are named exactly, and a missing folder is never an empty one. What we change: a missing folder heals by itself.

## The page

**Channel folders** («مجلدات القنوات») takes the place of **Watched folders** in the menu, after Import.

| Part | What is there |
|---|---|
| Top | One line on what the page does and that checks happen while the app is open. **Add folder**, **Check all now**, and **Full recheck of all** in a menu |
| A pair | The channel's name and owner, the folder's path (left to right, also in Arabic), the state in words with an icon, what it is doing now with progress, last and next check, and the figures: uploaded, waiting, failed, for you to decide |
| Its actions | Check now, Pause or Resume, Show in queue; Full recheck, Edit and Remove in a menu |
| First check or recheck result | The counts with sizes; each opens its list |
| Not uploaded yet | Videos whose info file cannot be read, with the reason; gone from the page once it can |
| To decide | The four lists above with their choices |
| Add and edit | One dialog: channel, folder, subfolders, the import choices, what will happen, and one button at the end |
| Folders watched before | Folders set up in the old page, each with **Set up**, which opens the add dialog with the folder filled in, and **Dismiss** |

The [Queue page](TOOLS-ADMIN-admin-import-tool.md#the-queue-page-owner-2026-12-31) can show, count and pause one pair's videos alone; a pair has one pause, there and here. The import page links to Channel folders. The dashboard shows the pairs' figures instead of the old scanner's.

States drawn in English and Arabic, dark and light: empty, first check, normal, folder missing, failed files, recheck result, remove dialog, add dialog, many pairs, narrow window.

## What happens to the old folder watching

The app has an older feature in four pages: Watched folders, Approvals, Statistics (of approvals) and Folder scanner. It runs a separate program with its own database, knows a channel only by a typed name, and an approval does not lead to an upload through the import API. Two features that watch folders would confuse people, so:

- those four pages, their settings and the separate program leave the app and its packages;
- nobody loses settings: the old database file is not touched, and its folders are offered on the new page. The old feature stored only a channel's name, so the person confirms the channel;
- files that waited for approval are still in their folders, and the first check finds them;
- the source of the scanner stays in the repo, because the command-line importer uses it.

What each old page could do, read from the code on 2026-12-29, and where it is now:

| Old page | What it did | Now |
|---|---|---|
| Watched folders | Add a folder with a typed channel name, with or without subfolders | Add folder, with a real channel |
| | Pause, resume, remove a watch | Pause, Resume, Remove |
| | Add many folders at once from a list, a template or a CSV or JSON file | Not carried over ([TF-D8](#decisions)). The rows held channel names as free text, which cannot be matched to a channel safely. Folders already set up this way are offered one by one |
| | Counts of files found and waiting | The pair's figures |
| Approvals | List found files, with search, saved filters and a thumbnail | The first check's lists, and the import queue with the pair's filter |
| | Approve or reject, one or many | Nothing was ever uploaded: an approved file went to `ImportWorker`, whose upload is `SimulateImportProcess`, a wait of a few seconds that ends in "Uploaded". Now a found file is really uploaded, and one can be taken out of the queue |
| Statistics | Charts and a CSV file of the approvals above | Gone with the approvals it counted. Uploads are counted per pair and in the queue |
| Folder scanner | Turn the separate program on or off, and list its scans | There is no separate program. Each pair says when it was last checked and what it does now |

## Design

### App (`AlUmmahNow.ToolsCore/Import/Folders`)

- **Store.** One SQLite file per brand and environment, next to the queue's: the pairs, and one row per file (relative path, size, date, SHA-256, state, queue entry, video, side files' signature, reason). A check writes in batches.
- **Lister.** Names, sizes and dates only, streamed, stoppable, on its own thread. It reuses the queue's network handling: a call that gets no answer makes the folder "not reachable" and blocks nothing.
- **Watcher.** `FileSystemWatcher` says only that something changed; a check finds out what. When it fails or drops events, the regular check covers it. Network folders get a check every 5 minutes, as their events cannot be relied on.
- **Checker.** Compares a listing with the store, settles files, recognises moves, and decides. It reads metadata and captions only for the files it is about to queue.
- **Hashing only when needed.** A file whose size no video of the channel has, and whose length fits no video of unknown size, is new; the queue hashes it later, once, as for any import. Files in doubt are settled by the cheapest thing that says it: size and name, the first and last MiB, the duration, and only then the whole file, one at a time, stoppable and remembered. A comparison gives way when something new is ready to upload.
- **Runner.** Starts, stops and quits together with the queue, for the signed-in account. Two folders are listed at once at most.
- **Queue.** Entries know their pair. The queue can hold a pair's waiting entries, and it reports a folder that went away to the pair instead of failing the file.

### Server (`apps/admin-api`, internal import API, `imports:manage`)

1. `GET /api/admin/import/channels/:channelId/files?after=&limit=`: the channel's imported files in pages, by the existing unique index on channel and SHA-256: fingerprint, size, name, and whether the video is there, was deleted, or still needs its file.
2. `ifDeleted: "refuse"` on opening an item: when the video of this file was deleted, the server answers `409 video_deleted` and makes nothing. Today it makes a new video. Without the flag nothing changes, so the import page and older apps work as before.

3. `GET /api/admin/import/channels/:id/videos`: every video of the channel, however it was uploaded, with its state, size, file name, duration and hashes where they are known. One that cannot be read just now is listed as `unknown`, never left out ([AlUmmahNow#3042](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3042)).
4. `POST /api/admin/import/channels/:id/edge-hashes`: the hash of the first and last MiB of kept originals; a queued job makes the missing ones.

The first two made no table changes; the last two add `media_originals.edge_hash`. None of them is a public API.

## The same corrections as Bulk Import

**Status: approved 2026-12-31, built in [AlUmmahNowTools#242](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/242).** Checking titles of videos that are up already is built in [AlUmmahNowTools#246](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/246).

Approved answers: the list is built as drawn; the title question is on by default, with a checkbox per folder; a caption file whose language is unclear never holds its video back, only the file waits; number titles that are up already can be fixed from the folder's More menu, never one that somebody wrote on the site.

### Why

Bulk Import has a review step. A folder went from its scan straight to the queue, so a video whose title is a number, a video ID or "untitled" (`CaptionTitles.IsPlaceholder`) was uploaded with it, and a caption file whose language nothing shows (`ScanNoteCode.CaptionLanguageUnknown`) was left out. Nobody was told.

### What it does

1. A folder holds back a video only when its title is a placeholder. When only a caption file's language is unknown, the video uploads and the file waits. Every other video uploads by itself. This narrows TF-D2.
2. The question comes last: after the file stood still, was compared with the channel, its info files could be read and it opens. A video the channel has is never asked about. Waiting can take weeks, so the video is compared with the channel again once it is let go, however that happens (a title, "as it is", Upload after it was left out or taken out of the queue, a rename, an info file, the question turned off). If the same file was uploaded on the site meanwhile, it does not go up again.
3. A caption file answered about later is never dropped. While the video is in the queue and its captions have not been sent, the file goes along with the upload. A file that came after the video was queued, or whose language is chosen later, is added to the video once it is up, through the step that sends captions to existing videos.
4. Videos that wait, and caption files that wait, count in "For you to decide", in the notification that a folder needs somebody and in the dashboard's figure, not in "Waiting". Each video that waits for a title is announced once, also when it changes or is renamed while it waits.
5. The list is closed at first and shows 10 rows, then 50 more at a time. A title is asked of the site only for rows that are shown, two at once, and only for placeholder titles with a caption file.
6. A row has Bulk Import's controls (one shared control, `Shell/VideoFields`): title in Arabic and English, tags, language of each unknown caption file. Its answers:

| Answer | What goes up |
|---|---|
| Upload with this title | The titles in the fields, the chosen tags and caption languages |
| Upload as it is | The title it has, with the chosen tags and caption languages |
| Leave out | Nothing. It is listed under "Left out" and can be uploaded from there |
| Add captions (only a caption language is missing) | The files with a chosen language are added to the video. The video doesn't wait for this |
| Leave this file out (the same) | The video stays as it is. The file is listed under "Caption files left out", beside "Left out", and **Ask again** there brings the question back |

   A caption file with no language chosen in a row that waits for a title goes on waiting after the video is uploaded.

7. For the list: **Use the N suggested titles and upload** acts on the rows that have a usable suggestion. **Upload all as they are** acts on every held video, also those not shown, and asks for confirmation with their number and the fact that they are public unless an info file says otherwise. It takes only the videos that were counted there. A title typed or changed in a row is used, and so are its chosen tags and caption languages; a suggestion nobody touched is not.
8. In Bulk Import a suggestion needs both languages, as before. In a folder's list it can be changed to one language. A typed title may be in one language, in the field of that language. A typed title that is itself a placeholder is refused. Bulk Import gets the same fields for a video with no suggestion.
9. Nothing suggested is used without a person's press.
10. A pair has "Ask me when a title is only a number or a video ID", on by default. Off, placeholder titles upload as before; the caption question stays.

11. After the last answer the box says "Ready to upload: N": the check that follows at once puts them in the queue.

### States

No new value in `FolderFileState`: a held video stays `New` with a new field `Ask`. An unknown value there would keep an older version of the app from reading the store at all.

| From | What happens | To |
|---|---|---|
| `New`, scanned for the queue | Title missing, no answer stored | `New`, `Ask` = title, and the caption files too if their language is unknown |
| `New`, scanned for the queue | Only a caption language is unknown | `Queued`, `Ask` = the caption files |
| `Queued` or `OnChannel`, `Ask` = caption files | A language is chosen | The same state, `Ask` empty; the file goes with the upload or is added to the video |
| `Ask` set | A person answers | `New`, `Ask` empty, `Answer` stored; the next check queues it |
| `Ask` set | Leave out | `LeftOut`, `LeftFrom` = `New` |
| `Ask` set | Its side files, info files or the folder's table changed (`SideSeen`) | `Arriving`; scanned again after it stood still, and queued by itself if nothing is missing any more |
| `Ask` set | The video file changed | `Arriving`; `Ask`, `Answer` and `Suggestion` are forgotten |
| `Ask` set | The person turns the pair's title question off | Title part cleared at the next check |
| `LeftOut` from `New` | Only the file's date changed (same size, first and last MiB) | Stays `LeftOut` |
| `LeftOut` from `New` | Another file is in its place | `TakenOut` with `Replaced`, listed under "For you to decide" as "Left out, and changed since"; `Ask`, `Answer` and `Suggestion` are forgotten |
| `Ask` with a title | File renamed or moved | `Arriving`; the new name may be a title, so it is asked anew only if it is none |
| Any state a person decides about | Upload, and something else lies next to the video than when it was asked about | `New`, `Ask` empty; asked anew if something is still missing |
| `LeftOut` from `New` | Upload | `New`; asked again unless it has an answer |
| `Queued` with an answer | Taken out of the queue, then Upload | `New`; the stored answer is used, no second question |
| `Queued` with an answer | File renamed or moved | Stays queued with its answer |

For the last row the answer is applied to the new scan when the queue follows a renamed file. Caption files are matched by what comes after the video's own name, so a rename of both keeps them.

### Hard cases

| Case | Behavior |
|---|---|
| No captions, or no speech in them | Bulk Import's message, empty title fields, no request to the site for a missing file |
| Budget used, daily limit reached, suggestions paused | The first such answer stops all further requests. One line above the list says so. Typing and "as it is" go on. Asked again when the list is next opened |
| The site answers a title request with a failure (`suggestion_failed`) | It is sent once, as each can count against the day's limit. Opening the list again within an hour shows the failure and its Retry button, and sends nothing |
| A title request gets no answer (no connection) | It is tried again a few times, and sent again when the list is next opened |
| The info file can't be read when a late caption file is due | The file stays owed and is sent once the info file can be read |
| Signed out, folder away, pair paused | The list stays. Answers are stored and used when the pair goes on |
| Restart, crash | `Ask`, `Answer` and `Suggestion` are in the store. `Answer` is written before the entry is queued, as in point 19. Text not yet sent is lost with the app, and kept between pages |
| An answer arrives while a check changes the row | It counts only for the size and date it was given for; otherwise the row is shown again |
| Transcription is on and there are no captions | The video is held, because its transcript is only made after the upload |
| Two computers with the same folder | Each asks. The server still refuses the second upload |

### Store and migration

- No change of tables. Files get `Ask`, `Answer` (as it is, title in each language, tags, language per caption file) and `Suggestion` (both titles, and the signature of the captions they came from). Pairs get `AskTitles`, and an older row without it reads as on.
- Existing folders: nothing is rewritten. Files on the channel or in the queue stay as they are. Files not queued yet are looked at by the next check.
- An older version of the app ignores the new fields and uploads held videos with the titles they have, as it does today.

### Videos that are up already

From the pair's More menu: **Check titles on the channel**. It reads the local titles of files that are on the channel, and asks the site (`FindPlaceholderTitleAsync`) only about those with a placeholder. The site answers with the live title and a snapshot when the title there is still a placeholder; an accepted title is sent with both (`UpdatePlaceholderTitleAsync`), so one written on the site meanwhile is kept. Both calls exist. The lookup needs the SHA-256 and a video that was uploaded with Tools. One request per video is why this never runs by itself. The site changes a title here only in Arabic and English at once, so both are needed. Files that were given a title in the folder's list are not asked about, and a video that was not uploaded with Tools is not found. A new title shows on the site at once, and the list says so.

The list counts what was not checked, by reason, and its heading never says that every title is fine:

| Not checked | What the list advises |
|---|---|
| The file can't be read right now | Try again later |
| Recognized without its SHA-256, where a full recheck reads it whole (same size as the video) | A full recheck first |
| Known only by name and length, or not uploaded with Tools | Look at the title on the site |
| The local file was deleted | Nothing |
| The file has a real title here. The site may still show a number, but asking would be one request for every video | Nothing |

- **Suggestions**: a video without captions in the folder, or without speech in them, is sent with an empty excerpt, and the site uses its own captions.
- **The check ends** when the list is closed, the folder's channel or path changes, or the folder is removed. It waits while the page is left.
- **Two copies of one file** are one row, as they are one video.
- **A lost answer**: when a title was sent, no clear answer came and the next try is refused as changed, the list says that the title there may be from the first try.

### Where it is

| Part | Files |
|---|---|
| Engine | `FolderAsk.cs`, `FolderPairs.Asks.cs`, `FolderPairs.Check.cs`, `WorkQueue.cs`, `TitleSuggestion.cs` (typed titles) |
| Row shared by both pages | `Shell/VideoFields.xaml`, `ReviewRow` |
| Page | `ViewModels/FolderAskList.cs`, `ChannelFoldersPage.xaml`, `FolderPairField.xaml` |

No server change.

## Decisions

| ID | Decision |
|---|---|
| **TF-D1** | In the app, no extra program, service or database server (follows [TP-D5](decisions.md#tp-d5-cross-platform-folder-watcher-without-localdb)) |
| **TF-D2** | Adding a pair is the agreement to upload; there is no approval per video. This replaces the approvals page. One exception: a video without a real title waits for one, unless the pair is set not to ask |
| **TF-D3** | Pairs have the import page's choices and no others, so no visibility control; the dialog says what visibility videos get |
| **TF-D4** | Changed side files after an upload are sent by the full recheck, not by regular checks. A regular check that also followed every side file would re-read info files on slow shares every time. A full recheck asks for them to be sent once: when they were sent, or a person took them out of the queue, only a later change sends them again |
| **TF-D5** | Title, description and tags are not changed on a video that is there. People edit them on the site, and the app cannot tell an edit there from an old info file. The recheck says how many info files changed |
| **TF-D6** | The old watching feature leaves the app in the same release |
| **TF-D7** | Pairs belong to this computer, brand and environment. A second computer sets up its own pair, and the server keeps the two from uploading twice |
| **TF-D8** | One folder is added at a time. Adding many from a list, a template or a CSV file is left out: those rows name channels as free text, and a wrong match would publish videos on the wrong channel |
| **TF-D9** | The app's two notification switches keep what a person chose and now say when a folder needs somebody: it stopped, a video failed for good, or a video waits for an answer. A drive or share that is away for a while is not said |

## Plan

All parts are released: the server part in the website release `v2026.12.29.9`, and the app in Tools `v2026.12.29`, both on 2026-12-29.

Released the same day in Tools [`v2026.12.29.2`](https://github.com/Al-Ummah-Now/AlUmmahNowTools/releases/tag/v2026.12.29.2): one retry that sends every refused part of a video again, and a corrected original date that is read again before it is sent ([AlUmmahNowTools#232](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/232)); and point 28 ([AlUmmahNowTools#233](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/233)). Before it, in `v2026.12.29`, a video whose info file cannot be read was uploaded without what the file says; importing by hand did the same in every release from `v2026.11.22` to `v2026.12.29`.

Points 8, 13, 14, 16 and 30, as they stand now, come with [AlUmmahNowTools#237](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/237). Up to `v2026.12.31.2` the first check knew only imported videos, read every file of equal size whole, and uploaded nothing until it had ended.

| ID | Part | Repo | Done when |
|---|---|---|---|
| TF-1 | Channel files list and `ifDeleted` | AlUmmahNow | Tests for paging, each video state, permission, the refusal, and that nothing changes without the flag |
| TF-2 | Store, lister, settling, moves | AlUmmahNowTools | Tests with real files: first check, new only, half-copied file, unfinished names, late side file, rename and move, 20,000 files |
| TF-3 | Queue entries of a pair, holding, folder away | AlUmmahNowTools | Tests: drive gone and back without a used try, pause, removal with both answers |
| TF-4 | Runner, full recheck, decisions | AlUmmahNowTools | Tests: crash between writing down and queueing, deleted on the site, changed file, two computers, signed out, channel gone |
| TF-5 | The page, dialogs, queue filter, dashboard, English and Arabic | AlUmmahNowTools | Frames of every state, looked at one by one |
| TF-6 | The old feature leaves the app and its packages; old folders are offered | AlUmmahNowTools | Tests that the old file is read and never written; release checks updated |

Each new behaviour has a test that fails without the code.

## Sources

- Owner's words above, and the brief of 2026-12-29 relayed by the orchestrator.
- [Tools folder watcher research](../guides/tools-folder-watcher-research.md), AlUmmahNowTools `master` and AlUmmahNow `main` as of 2026-12-29.
