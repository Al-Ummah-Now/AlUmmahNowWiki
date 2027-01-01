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

## Decisions

| ID | Decision |
|---|---|
| **TF-D1** | In the app, no extra program, service or database server (follows [TP-D5](decisions.md#tp-d5-cross-platform-folder-watcher-without-localdb)) |
| **TF-D2** | Adding a pair is the agreement to upload; there is no approval per video. This replaces the approvals page |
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
