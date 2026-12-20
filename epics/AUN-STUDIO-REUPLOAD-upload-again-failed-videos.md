[← Epics](README.md) · [Upload resilience](CHAT-UPLOADS-upload-resilience.md) · [Copy tone](../guides/copy-tone.md)

# Upload again for failed videos, in every Studio

| | |
|---|---|
| **ID** | `AUN-STUDIO-REUPLOAD` |
| **Status** | Merged on every Studio, in the next releases |
| **Last updated** | 2026-12-20 |
| **Owning repos** | Videos monorepo (API, web), Core, Desktop, Android, Apple |
| **Switch** | None of its own: it shows wherever the Upload tab shows |
| **Origin** | Owner request: "for reupload, especially in desktop, you should make it easier for the user when they try to find the video to reupload by filter with the name" ([AlUmmahNowDesktop#200](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/200)); mobile parity requested 2026-12-15 |

## Goal

When a video's upload fails in a way only the file itself can fix, the creator sends the same file again into the **same video**. Its title, description, thumbnail, playlists and links stay. Every Studio offers this the same way: the web, Desktop (Windows and Linux), Android and Apple (iPhone, iPad and Mac).

The hard part is finding the file. Days later, the creator may not remember which file it was. Studio says what to look for and checks the file once it is picked.

## Which videos

A video needs uploading again when all of these hold (`StudioVideo.needsUploadAgain` on every platform):

- its status is **Failed**,
- `failureKind` is `upload`,
- `processingFailure.recovery` is `upload_again`.

Processing failures the server can retry itself (`recovery` of another value) don't show the action.

## The API

The re-upload doesn't create a new video. Every client takes the same path as the web:

1. `GET /api/videos/upload/resume/{videoId}` (channel header) returns `tusSessionId`, `tusUploadId`, `chunkSize` and `tusUploadFileSize`.
2. The earlier TUS upload (`tusUploadId`) is continued only if `tusUploadFileSize` equals the new file's size. A file of another size is another file, so it gets a new TUS upload with metadata `videoId` and `tusSessionId`.
3. `POST /api/videos/upload/complete` hands the file to processing.

Core's upload engine does this when `UploadRequest.reuploadVideoId` is set. Android goes through Core. Apple's native `UploadQueue` follows the same steps when `UploadJob.reuploadVideoID` is set. A 404 or 409 before the first session ends the job: the video can no longer take a file.

## Where it shows

| Place | Web | Desktop | Android | Apple |
|---|---|---|---|---|
| Failed video in the content list | Upload again | Upload again | **Upload again** on the row; while sending, progress in place | **Upload again** on the row (and its context menu); while sending, progress in place |
| The video's editor | Upload again | Upload again | A banner with **Upload again** | A section with **Upload again** |
| Choosing the file | Browser picker | **Find file**: an in-app list of a folder's video files, searched by name | System pickers (Photo Picker, Files) | iPhone: Photos or Files. iPad and Mac: also **Search a folder…**, Desktop's Find file |

## Finding the file

### Desktop and iPad/Mac: search by name

The list is the folder's video files, subfolders too. A search box starts with the original upload file name without its extension, or the title in the app's language if the server didn't keep the name. Files are ranked, best first, at most 200:

| Signal | Score |
|---|---|
| Same original file name | 2000 |
| File name is one of the video's titles (any language) | 1500 |
| Same size as the server kept | 1000 |
| Share of the searched words | up to 400 (a folder name's words count half) |
| Share of the title's words | up to 200 |
| Starts with the first searched word | 20 |

A file needs at least half of the searched words, unless its name or size makes it a likely match. Ties go in natural order ("part 2" before "part 10").

### Phones: look for, then check

A phone picker can't be searched or pre-filled. So the screen says **Look for:** with the original file name, shown left to right in both languages, or the title if no name was kept. The creator then picks with the system picker.

Once a file is picked, Studio compares it with the video:

- **Size differs**: the server kept the original size and this file's size is different.
- **Name differs**: a name or title is known, and this file's name matches neither, nor does its size.

Either one shows a warning. The warning never blocks the upload: **Upload anyway** sends it, **Choose another file** goes back. A renamed file of the right size (common with the Photos library) isn't warned about.

### One matcher

Names are compared the same way on every platform. The code is a word-for-word port of Desktop's `ReuploadFolderScanner.Key` and `ReuploadFileSearch.Rank`, and each port runs the same test cases.

- The name is NFKC-normalized and lower-cased.
- Arabic diacritics and tatweel are removed.
- Arabic (٠–٩) and Persian (۰–۹) digits become 0–9.
- Each run of punctuation, symbols and spaces becomes one space.
- These Arabic letters are folded: أ إ آ ٱ → ا, ى ی ئ → ي, ة → ه, ؤ → و, ک → ك.

So «خطبة الجمعة ٣» finds `خطبه الجمعه 3.mp4`.

| Platform | Code | Tests |
|---|---|---|
| Desktop | `ReuploadFolderScanner`, `ReuploadFileSearch` | `ReuploadFileSearchTests` |
| Android | `core-bridge/.../studio/ReuploadMatcher.kt` | `ReuploadMatcherTest` |
| Apple | `Packages/AUNStudio/.../Upload/ReuploadMatcher.swift` | `ReuploadTests` |

## Sending it

The file goes through each app's own upload queue, the same as a new upload. It is resumable, keeps going in the background where the platform allows, and shows progress. A stopped upload offers a retry, which continues from what was already sent. Failures show the same way as other uploads' failures. Closing the screen doesn't stop the upload: the list row keeps showing its progress.

## Copy

English and Arabic come from each app's resources. Arabic uses «مرئي» for video, «،» as the comma and Eastern Arabic digits. The only Latin text in Arabic lines is file names, which are isolated left to right. The tone is neutral, as in the [Copy Tone Guide](../guides/copy-tone.md).

| Key idea | English | Arabic |
|---|---|---|
| Action | Upload again | الرفع مرة أخرى |
| Prompt | Look for | ابحث عن |
| Warning (Apple) | This may not be the same file | قد لا يكون هذا الملف نفسه |
| Send after a warning | Upload anyway | الرفع مع ذلك |
| Back to the picker | Choose another file | اختيار ملف آخر |

## Stories

| Story | Repo | PR | Status |
|---|---|---|---|
| Find file by name, Arabic-aware ranking, scan folder review | Desktop | [AlUmmahNowDesktop#200](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/200) | Merged 2026-12-15 |
| Upload again on Android Studio: list, editor, Look for, after-pick check, Core re-upload | Android | [AlUmmahNowAndroid#113](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/113) | Merged 2026-12-16 |
| Upload again on Apple Studio: list, editor, Look for, after-pick check, folder search on iPad and Mac | Apple | [AlUmmahNowApple#159](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/159) | Merged 2026-12-20 |

## Review frames

Dark, English and Arabic, phone and tablet, taken from each app's real shell:

- Android: `review-shots/studio-reupload-android/2026-12-15/` in AlUmmahNowAndroid.
- Apple: `review-shots/studio-reupload-apple/2026-12-15/` (iPad first, then iPhone).
