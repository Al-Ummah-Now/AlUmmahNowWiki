[← Epics](README.md) · [Multiple audio tracks](AUN-MULTI-AUDIO-multiple-audio-tracks.md)

# Detect dubbed audio during import

| | |
|---|---|
| **ID** | `AUN-DUB-DETECT` |
| **Epic** | [AUN-929](https://linear.app/hamzalabs/issue/AUN-929/aun-dub-detect-recognize-dubbed-files-in-tools-and-desktop-studio) |
| **Tools story** | [AUN-931](https://linear.app/hamzalabs/issue/AUN-931/recognize-dubbed-files-in-the-tools-desktop-importer) |
| **Status** | Shipped (v2026.12.13) |
| **Apps** | Studio Desktop, Admin Tools, videos API |
| **Owning repos** | AlUmmahNowDesktop, AlUmmahNowTools, AlUmmahNow |

An importer attaches a file named `<video stem>.<language>.<extension>` to the matching main video as a dub: one video is queued, and each dub becomes an audio track on it with its full language tag. The longest matching stem owns the dub. A candidate can use any video container the importer accepts or a supported audio extension (`.m4a`, `.mp3`, `.aac`, `.opus`, `.wav`, `.flac`). Language tags are case-insensitive, underscores are normalized to hyphens, and the tag must be a known language with at most one region or script subtag. A caption such as `x.en-US.srt` stays a caption on the main video.

When two dubs have the same language, the first file in scan order is used and the scan shows a note. A dub in the main video's language is skipped with a reason. A video with a valid language suffix and no matching main video stays in the scan as a separate video with a note.

| Given `x.mp4`, candidate | Result |
|---|---|
| `x.en-US.mp4` | Dub in `en-US` |
| `x.EN-us.mkv` | Dub in `en-US` |
| `x.pt_BR.m4a` | Dub in `pt-BR` |
| `x.ar.mp4` | Dub in `ar` |
| `x.part2.mp4`, `x.final.mp4`, `x.v2.mp4`, `x.1080p.mp4` | Separate videos |

Each dub gets its own queue step with its own state, retry count and resumable upload. Audio is extracted from video sources, compatible audio streams are copied, and others are encoded to AAC. Uploads resume from the server's stored offset, and the track goes through the existing audio review pipeline. If the channel already has the main video, its existing ID is used. While multi-audio is off, the dub is marked skipped with the reason.

## Apps

- **Studio Desktop** shows the scan totals and each dub under its main video, and sends tracks through the signed-in creator's multi-audio API ([AlUmmahNowDesktop #185](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/185)).
- **Admin Tools** uses the admin import audio-track contract under `/api/admin/import/items/{id}/audio-tracks`: create with POST, upload chunks with PUT to `/{trackId}/upload?offset=N`, complete with POST to `/{trackId}/complete`. Creation is idempotent by video, language and file SHA-256 ([AlUmmahNowTools #170](https://github.com/Al-Ummah-Now/AlUmmahNowTools/pull/170), [AlUmmahNow #2514](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2514)).
- **Videos API** accepts regional and script tags (`en-US`, `pt-BR`, `zh-Hans`) for audio tracks ([AlUmmahNow #2515](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2515)).
