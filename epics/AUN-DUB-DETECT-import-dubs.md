[← Epics](README.md) · [Multiple audio tracks](AUN-MULTI-AUDIO-multiple-audio-tracks.md)

# Detect dubbed audio during import

| | |
|---|---|
| ID | `AUN-DUB-DETECT` |
| Status | In development |
| Apps | Studio Desktop and Admin Tools |
| Desktop implementation | [AlUmmahNowDesktop #185](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/185) |

When an import finds `x.mp4` beside `x.en-US.mp4` or `x.pt_BR.m4a`, it queues one video. Each dub is an audio track on that video, with its full language tag. A video dub can use any container the importer accepts. Audio dubs can use M4A, MP3, AAC, Opus, WAV or FLAC. Language matching ignores case, treats an underscore as a hyphen, and checks for a known language.

The longest matching video stem owns the dub. A video with a language suffix and no matching main video remains a video and gets a scan note. The scan also reports a duplicate language or a dub that matches the main video's language. A caption such as `x.en-US.srt` stays a caption on the main video.

Studio shows the scan totals and each dub under its main video. It sends tracks through the signed-in creator's multi-audio API, including when the main video was already uploaded. Each track has its own queue state, retry count and resumable upload. When multi-audio is off, Studio reports the skipped dubs.

## Remaining work

- Extend the platform track API to accept the full language tags found by the importer. The current API only accepts ten base language codes.
- Cover the actual platform import flow with a local-stack test and expose Desktop-side dub failures in the admin Errors page.
- Track the Admin Tools implementation and its admin API work alongside Desktop.
