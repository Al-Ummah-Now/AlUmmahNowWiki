[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md) · Parent: [AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md)

# AUN-AGENTS-LOCAL: Agents driving desktop Studio

| | |
|---|---|
| **ID** | `AUN-AGENTS-LOCAL` |
| **Parent** | [AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md) (addendum; decisions continue its numbering) |
| **Owning repos** | [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md) (Windows + Linux Studio), [AlUmmahNowApple](../repos/AlUmmahNowApple.md) (`StudioMac`), [AlUmmahNowCore](../repos/AlUmmahNowCore.md) (shared tool schemas, upload/EDL/whisper engines), [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) (delegated local-agent token), [AlUmmahNow](../repos/AlUmmahNow.md) (`packages/shared-types`: `RequestOrigin`, `agent-copy.ts`) |
| **Status** | **planned** (spec 2026-12-02; decisions `AGT-D14`–`AGT-D23` **open**, put to the owner on Lawh) |
| **Last updated** | 2026-12-02 |
| **Origin** | Owner, 2026-12-02: "what about controlling desktop studio?" |

---

## 1. Goal and the gap

[AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md) gives agents server-side parity with Studio through the remote MCP server (`mcp.alummahnow.net/mcp`) and the `aun` CLI. Everything those reach is an `api-videos` route. Desktop Studio ([E19](E19-studio-desktop.md)) also does work **on the creator's computer** that no server route can do: it reads local files, encodes with the computer's hardware, edits a timeline, draws titles into the picture, transcribes offline and resumes a local upload queue. An agent connected only to the remote server can't touch any of that.

This addendum lets an agent the person approves drive the **running** desktop Studio app on the same computer, through a local MCP server that the app hosts, with the same tier gate, switch and audit as AUN-AGENTS. The remote server stays the one place for server-side actions; the local server covers what only the computer can do, and the two meet at the upload ([§6](#6-pairing-with-the-remote-server)).

### 1.1 Non-goals

- No control from another computer or the internet. The local server is reachable only by processes of the same OS user on the same computer.
- No generic "click anything" remote control of the window. Agents call typed Studio tools; screen reading and synthetic clicks are not the interface ([AGT-D14](#10-decisions-agt-d14agt-d23)).
- Nothing AUN-AGENTS excludes becomes possible locally: no permanent deletes ([AGT-D10](decisions.md#agent-access-aun-agents)), no admin routes, no viewer-only social actions, no bypass of [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md) or [E28](E28-ai-moderation.md).
- Agents never sign in or out, add accounts, install updates, read Studio's tokens, delete local files or change the agent settings themselves.
- Live broadcast from the desktop is out until it exists: desktop Studio has no live surface (19.7 waits on [D3](decisions.md#d3-live-provider)). Tool names are reserved in [§5](#5-tool-list) so they can be added with the feature.

---

## 2. What desktop Studio does locally today (verified 2026-12-02)

Checked against `AlUmmahNowDesktop` `origin/main` `4f912fe`, `AlUmmahNowApple` `origin/main` `50b7c97` and `AlUmmahNowCore` `origin/main` `77593c9` (Studio apps pin Core `0.4.0-rc.14`). The open screen PRs are one stack per repo and are stale: Desktop [#45](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/45) → [#46](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/46) → [#48](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/48) (last pushed 2026-11-15, 178 commits behind main, Core rc.1/rc.2); Apple [#37](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/37) → [#39](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/39) → [#43](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/43) (168 commits behind, Core rc.2; Mac titles also in [#44](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/44)). Local tools for a feature ship with or after the screen that owns it.

| Local capability | Windows / Linux (`AlUmmahNowDesktop`) | Mac (`AlUmmahNowApple` `StudioMac`) | Why the server can't do it |
|---|---|---|---|
| **File and folder pick** | Main: WinRT `FileOpenPicker`/`FolderPicker` (`Studio.Windows/App.xaml.cs:154-170`), GTK dialogs on Linux. No drag-drop. | Main: `fileImporter` + `dropDestination` with security-scoped bookmarks (`UploadView.swift:103,109,246-249`). | Files live on the computer. |
| **Watch folder** | Main: `FolderWatch.cs` (polls, waits for a stable size), used by `UploadsViewModel.cs:223`. Core also has `aun_upload::watch::FolderWatcher` (`crates/aun-ffi/src/upload.rs:400`, desktop-only feature). | **Absent.** | Watches the local disk. |
| **Upload queue, resume** | Main: Core `UploadEngine` (Rust `aun-upload`): TUS to `/api/videos/tus`, 3 parallel, 8 attempts, per-upload JSON manifests that survive restarts (`crates/aun-upload/src/store.rs`), pause/resume/retry/cancel (`CoreUploadService.cs`); finish steps saved and re-run (`UploadsViewModel.cs:22-26`). | Main: Swift TUS 1.0 with `HEAD`/`Upload-Offset` resume (`TUSTransfer.swift`), queue saved as JSON in `~/Library/Application Support/Studio` and restored at launch (`UploadQueue.swift:86`), pause/resume. | Reads local bytes; survives a closed laptop. |
| **Hardware encode (MP4)** | Main: `EncodeQueue` — Media Foundation `MediaTranscoder` with hardware acceleration on Windows; GStreamer `nvh264enc` / `vah264enc` / `vaapih264enc` → `x264enc` on Linux (`Encode/Encoding.cs`). **No "add" button**: jobs come only from `AUN_AUTOMATION=encode:` or demo seeding. | Main: VideoToolbox H.264/HEVC (`VideoToolboxEncoder.swift`), output to `~/Movies/Al Ummah Now Studio`. | Uses the computer's GPU. |
| **Pre-encode HLS rungs ([D11](decisions.md#d11-who-encodes-renditions), 19.3)** | Main: `LocalRenditionJob` + `RenditionUploader` exist, **nothing calls them**. #45 adds the toggle; #46 adds Core `hls_ladder`/`hls_package_mp4`. | Main: `PreEncoder` / `RungEncoder` / `RenditionUploader` wired into `UploadQueue`, **no UI toggle**. #43 adds the toggle and per-rung progress. | Encodes before upload; the server verifies every rung. |
| **Timeline editor (19.5)** | Main: spike with hard-coded clips. #46: Core EDL editor with undo, save/open JSON, export via GES (Linux) / `MediaComposition` (Windows), result can join the upload queue. | Main: older AVMutableComposition editor (`EditorMac.swift`). #43: Core EDL editor, 200-step undo, autosave `Application Support/Studio/Editor/project.json`, export to `~/Movies/Al Ummah Now Studio`. | Edits local media frame-accurately. |
| **Brand-kit titles and lower thirds (19.5/19.9)** | #48: Core `add_title`/`set_title`/`remove_title` (`crates/aun-media/src/edl/ops.rs:267-300`), drawn with Cairo/Pango or GDI+ and composited into the export. Brand kit API only on main (`CoreBridge/Studio/Institution.cs`); #45 adds BrandPage. | #43/#44: CoreText-rendered titles; #39 BrandKitView. | Drawn into the exported picture. |
| **Offline captions (D10, 19.4)** | Main: cue model only, no UI. #45: captions page + cue editor; #46: on-device whisper via Core `ModelStore`. | Main: whisper via Core (`CoreMediaEngines.swift:114-161`) and cue split/merge/nudge/delete (`CaptionModels.swift:345-438`), **no UI**. #37: editor, model download, on-device transcribe. | Free, offline, spends no caption minutes. |
| **Analytics CSV export** | Main: `CsvWriter.cs`, no UI. #45 Insights + export. | Main: `CSVWriter.swift`. #39 deep dive + `fileExporter`. | Writes a file on disk (data itself is server-side). |
| **Thumbnail frame grab** | **Absent** (#48 grabs frames only for the editor preview). | **Absent.** | Reads frames from a local file. |
| **Live broadcast** | **Absent.** | Stub only (`LiveBroadcasting.swift` `UnavailableLiveBroadcaster`). | Would capture local camera/screen. |
| **Sign-in and tokens** | Loopback PKCE on `127.0.0.1:<random>` (`LoopbackRedirect.cs`), several accounts; tokens in DPAPI files (Windows) / libsecret (Linux). | `ASWebAuthenticationSession` + Core PKCE; Keychain (`KeychainStorage.swift`). | — (stays private to the app). |

### 2.1 Existing automation and what it means here

- **No in-app control channel exists on any OS.** Desktop Studio has no named pipe, local listener or URI scheme; Linux runs `Gio.ApplicationFlags.NonUnique` (`Studio.Linux/Program.cs:87`) and the only guard against a second window is the upload store's per-account file lock (`CoreUploadService.cs:11-13,105`). `StudioMac` handles universal links only (`StudioRootView.swift:38-41`, `AppLink.swift`) and has no App Intents, AppleScript, XPC or `network.server` entitlement. Admin.Windows already shows the single-instance pattern (`AppInstance.FindOrRegisterForKey`, `Admin.Windows/Program.cs:17`).
- **`LiveAutomation.cs` and `AutomationEnd.cs` are the viewer apps' demo hooks, not Studio's.** `LiveAutomation` reads `AUN_AUTOMATION` (`live`, `behind:ID`, `remind-*:ID`) in `AlUmmahNow.Windows`/`AlUmmahNow.Linux`, and the same file holds `DemoAuthSession` (`AUN_DEMO_AUTH`). `AutomationEnd` holds the exit until `AUN_END_FILE` exists. Studio's own hooks live in `Studio.Windows/App.xaml.cs:77-360` (mirrored in `Studio.Linux/Program.cs`): `AUN_DEMO`, `AUN_TAB`, `AUN_SCENE`, `AUN_AUTOMATION=shell|encode:<path>`, `AUN_EXIT_AFTER`, `AUN_RESULT`. They are **one-shot, launch-time and one-way** (set variables, run, write PASS/FAIL, exit): nothing can be driven while the app runs, so they are not a base for agent control. They also **ship in release builds** (no `#if`; `scripts/no-test-hooks.mjs` covers only `AUN_UPDATE_TEST_`) — tracked in [AlUmmahNowDesktop#125](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/issues/125) ([§9.4](#94-release-build-hygiene)).
- **UI automation ids are thin.** Studio.Windows sets 13 `AutomationId`s and 35 `Name`s in code; Linux sets ~16 AT-SPI labels; `StudioMac` has 113 `accessibilityIdentifier`s (167 at the #43 head). Enough for CI scenarios, not a stable agent API.

---

## 3. Architecture (one approach per OS)

### 3.1 Comparable apps and the platform rules (accessed 2026-12-02)

| Source | What it shows |
|---|---|
| MCP [transports 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) and [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports) | Clients SHOULD support stdio. Local Streamable HTTP MUST validate `Origin` (DNS rebinding), SHOULD bind `127.0.0.1` and SHOULD authenticate. Custom byte-stream transports such as Unix sockets SHOULD reuse the stdio framing. |
| MCP [security best practices](https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices) ("Local MCP Server Compromise") | Prefer stdio, or use Unix sockets / IPC; one-click config MUST show the exact command and ask consent. |
| [CVE-2025-49596](https://nvd.nist.gov/vuln/detail/cve-2025-49596) (MCP Inspector, [write-up](https://www.oligo.security/blog/critical-rce-vulnerability-in-anthropic-mcp-inspector-cve-2025-49596)), [CVE-2025-53967](https://www.koi.ai/blog/command-injection-flaw-in-framelink-figma-mcp-server-puts-nearly-1-million-downloads-at-risk), [Chrome 136 debugging port](https://developer.chrome.com/blog/remote-debugging-port) | Unauthenticated localhost ports get reached from web pages (DNS rebinding, "0.0.0.0-day") or by other software. |
| [Figma desktop MCP](https://developers.figma.com/docs/figma-mcp-server/local-server-installation/) | Loopback HTTP at `127.0.0.1:3845/mcp`, toggled in the app, no documented token. |
| [JetBrains IDE MCP server](https://www.jetbrains.com/help/idea/mcp-server.html) | Built-in server (SSE / stdio / HTTP), auto-configures clients, confirmation for risky actions. |
| [Unity 6 MCP](https://docs.unity3d.com/Packages/com.unity.ai.assistant@2.6/manual/integration/unity-mcp-get-started.html) | A relay binary the client launches; first connection of each client waits for approval in the editor. |
| [obs-websocket](https://raw.githubusercontent.com/obsproject/obs-websocket/master/docs/generated/protocol.md) | Password with salted SHA-256 challenge. |
| [Blender MCP](https://github.com/ahujasid/blender-mcp) (community) | TCP socket with "no authentication"; arbitrary code — the pattern to avoid. |
| [Adobe local MCP (MAX 2026)](https://techcrunch.com/2026/11/10/adobe-adds-more-ai-to-its-products-and-launches-an-mcp/) | Local MCP across Creative Cloud apps announced; no auth details published. |
| [MCPB bundles](https://github.com/modelcontextprotocol/mcpb) ([manifest](https://github.com/modelcontextprotocol/mcpb/blob/main/MANIFEST.md), [signing](https://github.com/modelcontextprotocol/mcpb/blob/main/CLI.md)), [Claude Desktop local servers](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop) | One-click `.mcpb` install (`server.type: binary`), PKCS#7 signature. |
| [Codex / ChatGPT desktop MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli), [ChatGPT developer mode](https://developers.openai.com/api/docs/guides/developer-mode), [VS Code](https://code.visualstudio.com/docs/copilot/customization/mcp-servers), [Cursor](https://docs.grok.com/build/agents-window/mcp) | Desktop and coding agents run local stdio servers from config; ChatGPT on the web takes remote servers only. |
| macOS: [App Intents in macOS 27](https://developer.apple.com/wwdc26/guides/macos/), [`shortcuts run`](https://support.apple.com/guide/shortcuts-mac/run-shortcuts-from-the-command-line-apd455c82f02/mac), [`network.server`](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.network.server), [Apple Events consent](https://developer.apple.com/documentation/bundleresources/information-property-list/nsappleeventsusagedescription) | App Intents reach Siri, Shortcuts, Spotlight and the `shortcuts` CLI. Apple tied MCP only to Xcode at WWDC26 ([session](https://developer.apple.com/videos/play/wwdc2026/122/)); no system MCP-for-App-Intents was found. A sandboxed TCP listener needs `network.server`. |
| Windows: [MCP on Windows / On-device Agent Registry](https://learn.microsoft.com/en-us/windows/ai/mcp/overview), [registration](https://learn.microsoft.com/en-us/windows/ai/mcp/servers/mcp-windows-identity), [containment](https://learn.microsoft.com/en-us/windows/ai/mcp/servers/mcp-containment), [App Actions](https://learn.microsoft.com/en-us/windows/ai/app-actions/), [named pipe security](https://learn.microsoft.com/en-us/windows/win32/ipc/named-pipe-security-and-access-rights), [UI Automation](https://learn.microsoft.com/en-us/windows/win32/winauto/entry-uiauto-win32) | ODR is still pre-release; a registered server runs contained in a separate agent session with no access to the user's windows, so it cannot reach a running Studio. Named pipes need a current-user DACL (the default grants Everyone read). |
| Linux: [Flatpak sandbox permissions](https://docs.flatpak.org/en/latest/sandbox-permissions.html) | Inside Flatpak, loopback is private to the sandbox unless the app has network permission; D-Bus is filtered to the app's own name. |

### 3.2 Recommendation (`AGT-D14`): stdio bridge + OS IPC, no TCP port

```
Agent app (Claude Desktop / Claude Code / Codex / Cursor / VS Code)
   │  launches, MCP over stdio
   ▼
aun-studio  (small signed helper shipped inside each Studio install)
   │  MCP JSON-RPC, stdio framing, over a same-user OS channel
   ▼
Studio app (running, signed in)  ── local tools: files, queue, encode, editor, titles, captions, CSV
   │  app's own session → delegated local-agent token (AGT-D17)
   ▼
api-videos (uploads, captions publish, frame thumbnails)      Remote MCP / aun CLI (everything else)
```

| OS | Channel the app listens on | Bridge | Also |
|---|---|---|---|
| **Windows** (MSI, zip, Velopack, MSIX) | Named pipe `\\.\pipe\net.alummahnow.studio.<env>.<user-SID>.agent`, DACL = current user's logon SID only, `PIPE_REJECT_REMOTE_CLIENTS`, `FILE_FLAG_FIRST_PIPE_INSTANCE` | `aun-studio.exe` (.NET 9 NativeAOT) beside `Studio.Windows.exe`; MSIX adds an `AppExecutionAlias` so it's on `PATH` | ODR agent-connector registration is not used while it is pre-release and contained ([AGT-D22](#10-decisions-agt-d14agt-d23)). |
| **Mac** (Developer ID, notarized) | Unix domain socket in the App Group container `group.<TEAMID>.net.alummahnow.studio[.qa]/agent.sock`, mode `0600`, peer uid checked with `getpeereid` | `aun-studio` Swift command-line helper in `StudioMac.app/Contents/Helpers/`, same team, same App Group entitlement, sandboxed | **App Intents** for Shortcuts / Siri / Spotlight ([AGT-D22](#10-decisions-agt-d14agt-d23)). No `network.server` entitlement is added (no TCP). |
| **Linux** (.deb, Flatpak) | Unix socket `$XDG_RUNTIME_DIR/alummahnow-studio/agent.sock` (dir `0700`, peer uid via `SO_PEERCRED`); in Flatpak `$XDG_RUNTIME_DIR/app/net.alummahnow.Studio/agent.sock` | `.deb`: `/usr/bin/aun-studio`. Flatpak: `flatpak run --command=aun-studio net.alummahnow.Studio mcp` (runs inside the same sandbox, so it sees the socket) | No D-Bus name needed; no `--share=network` change. |

Why this shape:

- **No TCP port at all**, so web pages can't reach it (the DNS-rebinding / "0.0.0.0-day" class behind CVE-2025-49596 and CVE-2025-53967 does not apply), and other OS users can't (DACL / `0600` / peer-uid checks).
- **Every desktop agent can launch a stdio command**; that is the transport the MCP spec says clients SHOULD support. Remote-only hosts (ChatGPT on the web, Claude.ai in a browser) keep using the remote server, which is right: they aren't on the computer.
- **The bridge is thin.** It speaks MCP on stdio and forwards frames unchanged to the app; the app owns the tool list, consent, the banner and all logic. Tool schemas live once in Core (`crates/aun-agent-local/schema/tools.json`, new) and generate C# and Swift types, so the three apps expose the same tools.
- **A CLI for free.** The same helper takes `aun-studio <tool> --json '{…}'` for scripts (exit codes as the `aun` CLI). The Node `aun` CLI gains `aun studio …`, which shells out to `aun-studio` when installed.
- **Rejected alternatives:** a loopback HTTP server (`127.0.0.1` + token + Origin checks) is the fallback only if a needed agent host can't launch stdio servers; OS UI automation (UIA / AT-SPI / Accessibility) is brittle, has 13 Windows ids today, and gives no typed results or consent point; ODR on Windows can't reach the user's session.

### 3.3 App-side changes this needs

- **Single instance per OS user and environment.** Windows: `AppInstance.FindOrRegisterForKey("studio-<env>")` as Admin.Windows does, redirecting activation; Linux: drop `NonUnique` and use the default unique `GApplication`; Mac: already one `WindowGroup` process. The upload-store lock stays as a backstop.
- **Listener lifecycle.** The listener starts only when the per-computer setting is on **and** `GET /api/me/features` returns `agentAccess: true` for the identity in use ([§4.2](#42-gates)). It stops within one features refresh (and immediately on sign-out or the setting going off), closing open sessions with `feature_off`.
- **Launch on demand** (`AGT-D21`): if no Studio is listening, the bridge starts Studio normally (window visible) and waits up to 30 s for the channel.

---

## 4. Security

### 4.1 Threat model

| In scope (must stop) | Out of scope (stated, not solved) |
|---|---|
| Web pages and browser extensions reaching Studio (no TCP port). | Malware already running as the same OS user: it can read the same files the app can and drive the UI anyway. |
| Other OS users and remote machines (pipe DACL / socket `0600` / peer uid). | A person approving a malicious agent app despite the warnings. |
| An agent acting without the person knowing (per-computer switch, per-client consent, banner + Stop, activity list). | |
| An agent going beyond Studio's own reach (allowed folders, no token access, no settings changes, server-side tier gate and quotas). | |
| Prompt injection from file names, titles, transcripts (untrusted-data envelope as AUN-AGENTS §8.1). | |

### 4.2 Gates

1. **Feature switch and tier, server-enforced:** the same master switch `agentAccess` and caller gate (`CreatorTier.agentAccess` or `creator_agent_overrides`, [AGT-D4](decisions.md#agent-access-aun-agents), [AGT-D6](decisions.md#agent-access-aun-agents)) apply. Studio reads `GET /api/me/features`; when `false`, the "Agents on this computer" setting is **hidden** ([product rules](../guides/product-rules.md)), the listener doesn't run and the bridge exits with the `feature_off` message. `api-videos` enforces it again on every delegated call (`404 feature_off`), so a modified client gains nothing.
2. **Per-computer setting** (`AGT-D15`): "Agents on this computer", off by default, stored with Studio's settings. Only the person can change it in the window; no tool can.
3. **Per-client consent and pairing** (`AGT-D16`):
   - On connect, the bridge sends `hello` with the MCP `clientInfo` name and its parent process id. Studio resolves the parent's executable path and code signature (Windows Authenticode signer, macOS team id via `SecCodeCopySigningInformation`, Linux `/proc/<pid>/exe`).
   - First time for that (name, signer, path) the window comes forward with a consent sheet: client name **marked as self-reported**, signer and path, the identity it will act as, what it can and can't do, **Allow** / **Don't allow**.
   - On Allow, Studio issues a 256-bit **pairing secret** for that client, kept by the bridge in the OS credential store (Keychain / Credential Manager / libsecret, entry `aun-studio:<env>:<client>`), and lists the client under Settings → Agents on this computer with last used and **Remove**.
   - Every connection: the bridge proves the pairing secret (HMAC challenge, nothing sent in clear); Studio then issues a **per-session token** bound to that pipe/socket connection, valid only while it is open and at most 12 h. A changed signer or path re-asks.
4. **Acting identity:** the agent acts as the identity chosen in Studio's identity menu ([identity in nav only](../guides/help-and-tour.md)); tools take an explicit `channel_id` like AUN-AGENTS ([AGT-D5](decisions.md#agent-access-aun-agents)). Changing identity in the window ends agent sessions for the old one.
5. **Files** (`AGT-D19`): tools read only files the person picked in Studio (returned as opaque handles) or inside folders the person allowed in Settings; outputs go to Studio's own folder (`~/Movies/Al Ummah Now Studio`, `%USERPROFILE%\Videos\Al Ummah Now Studio`, `$XDG_VIDEOS_DIR/Al Ummah Now Studio`). Paths are canonicalised; symlinks out of an allowed folder are refused. On the Mac, allowed folders are kept as security-scoped bookmarks. No tool deletes or overwrites a file it didn't create.
6. **Server calls use a delegated, down-scoped token** (`AGT-D17`): Studio never hands its own tokens to the agent. For a tool that touches the server, Studio exchanges its access token at Auth (RFC 8693, allowed only for the registered Studio public clients, `scope ⊆ subject.scope`, access-only, ≤15 min) for a token with `act: { sub: "aun-studio-local", client_name: "<approved name>", device: "<platform>" }`. `api-videos` then applies `resolveAgentCallerAccess`, per-day agent write quotas (`agentWritesPerDay`), the AUN-AGENTS confirmations and the audit label. Revoking the Studio session or the agent client in [Account Hub](AUTH-ACCOUNT-HUB-account-hub.md) cuts both.
7. **Confirmations:** anything AUN-AGENTS confirms (changing an existing video to public, bulk soft delete, …) is not offered locally; the agent uses the remote tools and their MRTR confirmations. Local actions that cost the person something — downloading a whisper model ([AGT-D23](#10-decisions-agt-d14agt-d23)), queueing more than the tier's batch size (`MAX_BATCH_SIZE = 15`), starting an export over an existing project — show an in-app confirmation sheet; the tool returns `input_required` until the person answers.
8. **Visibility** (`AGT-D20`): while a session is open, a banner sits under the header — "Claude is working in Studio" with **Stop** — and Settings keeps an activity list (time, tool, result) for 30 days. Editor changes go through the same undo stack as the person's. Stop ends the session and cancels the jobs that session started; uploads already sent keep their server state.

### 4.3 Audit "via <client>"

Server-side writes carry the delegated token, so `RequestOrigin` gets `m2m: true`, `clientId: "aun-studio-local"` and `clientName` = the approved client name ([AGT-D8](decisions.md#agent-access-aun-agents)), shown as **"via Claude in Studio"** / «عبر Claude في الاستوديو» on channel audit rows and Videos Admin. Local-only actions (encode, edit, transcribe) are recorded only in Studio's local activity list, which never leaves the computer.

---

## 5. Tool list

Tools are prefixed `studio_` so they never collide with the remote `aun_*` tools when both are connected. "Today" = what exists on `main`; "PR" = waits for that screen stack; "new" = to build. Every tool is filtered out of `tools/list` when the app on that OS can't do it (hidden when off), and results that echo user text use the AUN-AGENTS untrusted-data envelope.

| Group | Tool | Does | Backing code | Server? |
|---|---|---|---|---|
| **Session** | `studio_status` | App version, OS, environment, acting identity and channels, local engines available (hardware encoder, whisper model present, editor), queue counts | today (app state) | no |
| | `studio_show` | Brings a Studio screen to the front (upload, videos, editor, captions, analytics) so the person sees the result | today: Mac `StudioLink`; Windows/Linux pages | no |
| **Files** | `studio_pick_files` | Opens the native picker; the person chooses; returns handles | today | no |
| | `studio_list_media` / `studio_probe_media` | Lists videos in allowed folders; duration, size, codecs, resolution | new (Core probe) | no |
| **Watch folders** | `studio_watch_folders` (`list`/`add`/`remove`) | Watches an allowed folder and queues new files with a saved template; `add` needs the folder already allowed | Win/Linux today (`FolderWatch.cs`); Mac new (Core `FolderWatcher`) | no |
| **Upload queue** | `studio_queue_upload` | Queues handles with metadata, a set-for-all template, optional `pre_encode`; returns `videoId`s as each upload initiates | today (Core engine / Mac `UploadQueue`) | yes (TUS, delegated token) |
| | `studio_uploads` (`list`/`pause`/`resume`/`retry`/`cancel`) | Queue state and control, including resumes after restart | today | yes |
| **Encode** | `studio_encode` | Hardware encode to an MP4 in Studio's folder | Win/Linux engine today but no add button (the tool is the first non-env way in); Mac today | no |
| | `studio_pre_encode` | Turns on D11 pre-encode for queued uploads; per-rung progress; server still verifies every rung | Mac engine today, toggle in #43; Win/Linux #45/#46 | yes |
| | `studio_jobs` (`list`/`cancel`) | Encode and export jobs with time left | today | no |
| **Editor** | `studio_editor_open` | New project from handles or open the autosaved project | #46 / #43 | no |
| | `studio_editor_apply` | Core EDL ops as one atomic edit: `split`, `trim`, `join`, `move`, `append`, `delete`; returns the new EDL summary | #46 / #43 (Core `edl/ops.rs`) | no |
| | `studio_editor_undo` / `studio_editor_redo` | Same stack as the person's | #46 / #43 | no |
| | `studio_editor_export` | Renders to Studio's folder, optionally straight into the upload queue | #46 / #43 | optional |
| **Titles** | `studio_titles` (`add`/`set`/`remove`) | Brand-kit title or lower third (bar, box, minimal), Arabic and English lines each in its own direction, with start and duration | #48 / #43–#44 (Core `add_title` etc.) | no (kit is read from the server) |
| **Captions** | `studio_transcribe_on_device` | whisper.cpp on this computer → caption draft through the Quran layer; no caption minutes | #46 / #37 (engine on Mac main) | yes (on-device transcript route, AlUmmahNow#1386) |
| | `studio_captions_edit` | Split, merge, nudge, delete, edit text; Quran segments stay as the server sent them | #45 / #37 (model on main) | draft only |
| | `studio_captions_file` (`import`/`export`) | SRT / VTT from or to an allowed folder (≤ 1 MB, `captions_too_large`) | new | no |
| **Thumbnails** | `studio_thumbnail_from_frame` | Grabs a frame at a time and sets it as the video's thumbnail (≥ 320×180, ≤ 2 MB) | new (frame grab absent on both) | yes |
| **Analytics** | `studio_analytics_export` | CSV (UTF-8 with BOM) for a range to Studio's folder | #45 / #39 (writers on main) | read |
| **Reserved** | `studio_live_*` | Desktop go-live and control room | waits for 19.7 / [D3](decisions.md#d3-live-provider) | — |

Not exposed: sign-in/out, accounts, passkeys, Settings (including agent settings and allowed folders), updates, theme, local file deletion, permanent deletes, anything already covered by a remote `aun_*` tool.

---

## 6. Pairing with the remote server

The two servers split by **where the work happens**, not by feature (`AGT-D18`):

| Step | Server | Tool |
|---|---|---|
| Find the recordings, trim, add a lower third | local | `studio_list_media`, `studio_editor_open`, `studio_editor_apply`, `studio_titles` |
| Export and queue with pre-encode | local | `studio_editor_export { queue: true, pre_encode: true }` → returns `videoId` |
| Draft captions offline | local | `studio_transcribe_on_device`, `studio_captions_edit` |
| Thumbnail from a frame | local | `studio_thumbnail_from_frame` |
| Title, description, chapters, playlist, schedule, publish | remote | `aun_update_video`, `aun_publish_or_schedule` (MRTR confirmation), `aun_manage_playlists` |
| Check review status and analytics | remote | `aun_get_upload_status`, `aun_get_analytics` |

- `videoId` is the join key: local tools return it as soon as the upload initiates; remote tools take it.
- Both must act as the same person; `studio_status` returns the Studio identity's `sub` and handle so the agent can check `aun_whoami` matches, and the local tools refuse a `channel_id` the Studio identity can't reach.
- An agent connected **only** locally still gets a complete upload path (queue with template metadata and channel upload defaults, [AGT-D7](decisions.md#agent-access-aun-agents)); publishing changes beyond the defaults need the remote server.
- The "Connect an agent" screen ([§7](#7-packaging-per-os)) sets up both at once where the host supports it (Claude Desktop: the `.mcpb` plus the remote connector link; Claude Code / Codex: two config entries).

---

## 7. Packaging per OS

| OS / package | Bridge location | One-click setup | Signing |
|---|---|---|---|
| Windows MSI / zip / Velopack | `aun-studio.exe` in the install folder | Settings → Agents on this computer → **Connect an agent**: shows and, on consent, writes the exact config for Claude Desktop (opens the `.mcpb`), Claude Code (`claude mcp add aun-studio -- "<path>" mcp`), Codex (`~/.codex/config.toml` `[mcp_servers.aun-studio]`), Cursor / VS Code JSON | Same Authenticode cert as the app; `.mcpb` signed with `mcpb sign` |
| Windows MSIX | Same, plus `AppExecutionAlias` `aun-studio.exe` | Same | MSIX package signature |
| Mac `.dmg` / `.zip` | `StudioMac.app/Contents/Helpers/aun-studio` | Same screen; Claude Code / Codex snippets use the absolute helper path; optional "Add to PATH" writes a symlink in `~/.local/bin` only after consent | Developer ID, notarized and stapled with the app; App Group `group.<TEAMID>.net.alummahnow.studio` |
| Mac App Intents | Inside `StudioMac` target | Appear in Shortcuts automatically | — |
| Linux `.deb` | `/usr/bin/aun-studio` | Same screen | Repo/package signing as today |
| Linux Flatpak | `flatpak run --command=aun-studio net.alummahnow.Studio` | Same screen writes that command | Flatpak repo signing |

- `.mcpb` bundles (`server.type: "binary"`, `compatibility.platforms` per OS) are attached to each Studio release next to the installers, built by the existing `release.yml` workflows; QA builds produce `aun-studio-qa` with the `.qa` pipe/socket names so QA and prod never cross.
- Per the MCP best practice, Studio never edits an agent's config silently: it shows the exact command and file, then writes on **Allow**.

---

## 8. Bilingual copy (en / ar)

Rules: [copy tone](../guides/copy-tone.md), [numbers and dates](../guides/numbers-and-dates.md) (٠–٩, never grouped, explicit `ar-u-nu-arab` through each app's single formatter, Arabic comma between values, file sizes via the shared `formatBytes` rules), [glossary](../guides/glossary.md) («مرئي / مرئيات» only, with the count table), RTL chrome with media time left-to-right. Tool titles and descriptions are localized like AUN-AGENTS §7.3 (`X-App-Locale` → Studio's language). Strings live in each app's existing catalogue (Desktop `App` i18n, Mac `Localizable`) and are mirrored in `packages/shared-types/src/agent-copy.ts` for the audit label.

| Key | English | Arabic |
|---|---|---|
| `local_settings_title` | Agents on this computer | الوكلاء على هذا الجهاز |
| `local_settings_help` | Let AI assistants you approve use Studio on this computer: pick files from folders you allow, encode, edit, caption and add videos to the upload queue. | اسمح للمساعدات الذكية التي توافق عليها باستخدام الاستوديو على هذا الجهاز: اختيار الملفات من المجلدات التي تسمح بها، والترميز، والتحرير، والترجمة النصية، وإضافة المرئيات إلى قائمة الرفع. |
| `local_consent_title` | {clientName} wants to use Studio | يريد {clientName} استخدام الاستوديو |
| `local_consent_body` | It will act as {identity} on this computer. It can't delete your files, sign you out or change this setting. | سيعمل باسم {identity} على هذا الجهاز. لا يمكنه حذف ملفاتك أو تسجيل خروجك أو تغيير هذا الإعداد. |
| `local_consent_source` | Started by {appPath}. The name comes from the app itself. | بدأه {appPath}. الاسم مقدَّم من التطبيق نفسه. |
| `local_banner` | {clientName} is working in Studio | يعمل {clientName} في الاستوديو |
| `local_stop` | Stop | إيقاف |
| `local_activity_queued` | Added {count, plural, one {# video} other {# videos}} to the upload queue | أضاف {count, plural, one {مرئيًا واحدًا} two {مرئيين} few {# مرئيات} many {# مرئيًا} other {# مرئي}} إلى قائمة الرفع |
| `local_confirm_model` | Download the transcription model ({size})? It stays on this computer. | تنزيل نموذج التفريغ النصي ({size})؟ سيبقى على هذا الجهاز. |
| `local_not_running` | Studio isn't open, and it couldn't be started. Open Studio and try again. | الاستوديو غير مفتوح ولم يمكن تشغيله. افتح الاستوديو ثم حاول مرة أخرى. |
| `local_file_not_allowed` | That file isn't in a folder you allowed. Pick it in Studio or allow its folder in Settings. | هذا الملف ليس في مجلد سمحت به. اختره في الاستوديو أو اسمح بمجلده في الإعدادات. |
| `audit_via_studio` | via {clientName} in Studio | عبر {clientName} في الاستوديو |
| `feature_off` (reused) | Agent access isn’t available right now. | وصول الوكلاء غير متاح الآن. |

Example renderings: «أضاف ٣ مرئيات إلى قائمة الرفع»، «أضاف ١١ مرئيًا إلى قائمة الرفع»، «تنزيل نموذج التفريغ النصي (٥٤٧٫٢ م.ب)؟». Product and client names (Claude, Codex) and paths stay as written.

---

## 9. Tests

**No paid AI in any test** ([rule](../guides/ci-test-selection.md)): agent sessions in CI are scripted MCP clients, transcription uses a fixture transcriber or the smallest committed test model, moderation runs `FixtureModerationProvider`.

### 9.1 Unit (each repo)

- Core: tool schema file validates; generated C#/Swift types round-trip; EDL ops through the tool layer equal direct `edl_apply_json`.
- Channel security: Windows pipe DACL contains only the current logon SID and rejects remote clients; Mac/Linux socket mode `0600`, peer-uid mismatch refused; pairing HMAC replay and wrong-secret refused; session token dies with the connection and at 12 h.
- Gates: listener not started when the setting is off or `agentAccess` is false; stops on features refresh, sign-out and identity change; `feature_off` returned to the bridge.
- Files: picked handles, allowed folders, canonicalisation and symlink escape refused; outputs only in Studio's folder.
- Copy: every key in en and ar; Arabic output has no 0–9 and no grouping; «مرئي/مرئيات» forms for 1, 2, 3, 11, 100.

### 9.2 Scenario (existing Studio CI workflows)

On the demo backend (`AUN_DEMO=1`, Windows/Linux) and fixtures (`-AUNUseFixtures`, Mac), a scripted client run through `aun-studio mcp`:
`studio_status` → `studio_queue_upload` (fixture) with `pre_encode` → `studio_editor_open/apply/undo` → `studio_titles add` (Arabic + English) → `studio_editor_export` → `studio_transcribe_on_device` (fixture) → `studio_captions_edit` → `studio_analytics_export`. Asserts: banner visible (`AgentBanner` AutomationId / `accessibilityIdentifier` / AT-SPI name), activity rows, Stop cancels jobs, consent **Don't allow** path, no TCP listener opened (`netstat` / `lsof -iTCP` / `ss -ltn` diff before and after). Review frames come from these runs per the review-shots rules.

### 9.3 Server and protocol

- Auth: RFC 8693 exchange allowed only for Studio public clients, `scope ⊆ subject`, `act.sub = aun-studio-local`, access-only, ≤ 15 min; revocation of the Studio session or the agent client cuts it.
- `api-videos`: delegated token passes `resolveAgentCallerAccess`, counts against `agentWritesPerDay`, `404 feature_off` when off, audit rows show "via {clientName} in Studio".
- MCP conformance: the bridge passes the MCP Inspector CLI (≥ 0.14.1) in CI for both `2026-07-28` and `2025-11-25` framing, and `.mcpb` bundles pass `mcpb verify`.

### 9.4 Release-build hygiene

The `AUN_*` demo and automation hooks (`AUN_DEMO`, `AUN_DEMO_AUTH`, `AUN_AUTOMATION`, `AUN_SCENE`, `AUN_EXIT_AFTER`, `AUN_RESULT`, and the editor stack's `AUN_EDITOR_FILES`, `AUN_EXPORT_TO`, …) ship in release builds today. They are not a remote attack surface (setting them needs local code execution) but they must never become the agent interface, and `AUN_DEMO_AUTH` should not be in a release build at all. Tracked in [AlUmmahNowDesktop#125](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/issues/125): compile them out of release builds (as `UPDATE_TEST` already is) and widen `scripts/no-test-hooks.mjs`.

---

## 10. Decisions (`AGT-D14`–`AGT-D23`)

All **open**, put to the owner on Lawh ([Agents driving desktop Studio](https://lawh.hamzalabs.dev/p/al-ummah-now/agents-desktop-studio)). Recommended option first.

| ID | Question | Options (recommended first) |
|---|---|---|
| **AGT-D14** | How do agents reach desktop Studio? | **(A)** Signed `aun-studio` stdio bridge shipped with Studio + same-user OS channel (named pipe / Unix socket), no TCP port · (B) Loopback HTTP server in the app (`127.0.0.1`, token, Origin checks) · (C) OS UI automation of the window (UIA / AT-SPI / Accessibility) · (D) No local control; remote MCP and `aun` CLI only |
| **AGT-D15** | Is local control on by default? | **(A)** Off on each computer until the person turns on "Agents on this computer" (setting shown only when `agentAccess` is on) · (B) On whenever the tier has `agentAccess`, still with per-agent consent |
| **AGT-D16** | How is each agent app approved? | **(A)** Once per agent app on this computer, until removed in Settings; re-ask if its signer or path changes · (B) Every new session · (C) Once for all agent apps |
| **AGT-D17** | Whose identity do server calls from the desktop carry? | **(A)** Studio's session exchanged for a short, down-scoped token marked "Studio on this computer" (`act`), so the tier gate, quotas and "via <client>" audit apply · (B) Studio's own token plus a self-reported header · (C) Local tools never call the server; the agent must also connect the remote server for any upload |
| **AGT-D18** | One connection or two? | **(A)** Local server does local work plus the upload queue; everything else stays on the remote server · (B) Local server also proxies every remote tool through Studio's session |
| **AGT-D19** | Which files can an agent use? | **(A)** Files the person picks in Studio, or anything inside folders they allow in Settings; outputs only to Studio's folder · (B) Any file the OS user can read · (C) Only files the person picks each time |
| **AGT-D20** | What does the person see while an agent works? | **(A)** Banner with Stop under the header, changes appear live, editor edits on the same undo stack, 30-day activity list · (B) Runs silently; activity list only |
| **AGT-D21** | What if Studio isn't open? | **(A)** The bridge opens Studio (window visible) and waits up to 30 s · (B) The bridge fails with "Open Studio first" · (C) Studio starts hidden in the background |
| **AGT-D22** | Also plug into OS assistants? | **(A)** Mac App Intents (Shortcuts, Siri, Spotlight, `shortcuts run`) for upload, encode, transcribe and export captions; Windows agent connectors later, once GA and able to reach the user's session · (B) MCP only on every OS · (C) Both Mac App Intents and the Windows agent registry now |
| **AGT-D23** | Can an agent start large local downloads (whisper models)? | **(A)** Yes, but the person confirms in Studio with the size shown · (B) Never; the person downloads models in Studio themselves · (C) Yes, without asking |

---

## 11. Sources

### Internal
- [AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md) (§4.4 `aun mcp`, §5 tools, §7 switch and copy, §8 safety, §10 `AGT-D1`–`AGT-D13`), [E19](E19-studio-desktop.md), [E18](E18-studio-mobile.md), [decisions](decisions.md) (D3, D9, D10, D11, O25, O39), [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md), [AUN-ORIGIN](AUN-ORIGIN-request-origin.md), [AUTH-ACCOUNT-HUB](AUTH-ACCOUNT-HUB-account-hub.md), guides: [product rules](../guides/product-rules.md), [copy tone](../guides/copy-tone.md), [numbers and dates](../guides/numbers-and-dates.md), [glossary](../guides/glossary.md).

### Code (verified 2026-12-02)
- `AlUmmahNowDesktop` `4f912fe`: `src/AlUmmahNow.App/Demo/LiveAutomation.cs`, `src/AlUmmahNow.App/Demo/AutomationEnd.cs`, `Studio.Windows/App.xaml.cs`, `Studio.Linux/Program.cs`, `Studio.Windows/Package.appxmanifest`, `Admin.Windows/Program.cs`, `CoreUploadService.cs`, `UploadsViewModel.cs`, `FolderWatch.cs`, `Encode/Encoding.cs`, `MediaFoundationEncodeBackend.cs`, `RenditionEncoding.cs`, `RenditionUploader.cs`, `LoopbackRedirect.cs`, `LibSecretStore.cs`, `AppEnvironment.cs`, `scripts/no-test-hooks.mjs`, `packaging/flatpak/net.alummahnow.Studio.yml`, `.github/workflows/{ci-studio-windows,ci-studio-linux,release}.yml`; PRs #45, #46, #48.
- `AlUmmahNowApple` `50b7c97`: `project.yml`, `Apps/StudioMac/StudioMac.entitlements`, `StudioRootView.swift`, `AppLink.swift`, `StudioBootstrap.swift`, `UploadView.swift`, `UploadQueue.swift`, `TUSTransfer.swift`, `VideoToolboxEncoder.swift`, `PreEncoder.swift`, `RungEncoder.swift`, `EditorMac.swift`, `CaptionModels.swift`, `CoreMediaEngines.swift`, `LiveBroadcasting.swift`, `KeychainStorage.swift`; PRs #37, #39, #43, #44.
- `AlUmmahNowCore` `77593c9`: `crates/aun-upload/src/{engine,store,watch}.rs`, `crates/aun-ffi/src/upload.rs`, `crates/aun-media/src/edl/ops.rs`, `crates/aun-media/src/hls/ladder.rs`, `crates/aun-media/src/transcribe/whisper.rs`.

### External (accessed 2026-12-02)
- MCP: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports · https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices · https://modelcontextprotocol.io/specification/2026-07-28/basic/transports · https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http · https://blog.modelcontextprotocol.io/posts/2026-07-28/
- MCPB and hosts: https://github.com/modelcontextprotocol/mcpb · https://github.com/modelcontextprotocol/mcpb/blob/main/MANIFEST.md · https://github.com/modelcontextprotocol/mcpb/blob/main/CLI.md · https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop · https://learn.chatgpt.com/docs/extend/mcp?surface=cli · https://developers.openai.com/api/docs/guides/developer-mode · https://code.visualstudio.com/docs/copilot/customization/mcp-servers · https://docs.grok.com/build/agents-window/mcp
- Desktop apps: https://developers.figma.com/docs/figma-mcp-server/local-server-installation/ · https://www.jetbrains.com/help/idea/mcp-server.html · https://docs.unity3d.com/Packages/com.unity.ai.assistant@2.6/manual/integration/unity-mcp-get-started.html · https://raw.githubusercontent.com/obsproject/obs-websocket/master/docs/generated/protocol.md · https://github.com/ahujasid/blender-mcp · https://github.com/samuelgursky/davinci-resolve-mcp · https://techcrunch.com/2026/11/10/adobe-adds-more-ai-to-its-products-and-launches-an-mcp/
- Incidents: https://nvd.nist.gov/vuln/detail/cve-2025-49596 · https://www.oligo.security/blog/critical-rce-vulnerability-in-anthropic-mcp-inspector-cve-2025-49596 · https://www.koi.ai/blog/command-injection-flaw-in-framelink-figma-mcp-server-puts-nearly-1-million-downloads-at-risk · https://developer.chrome.com/blog/remote-debugging-port
- macOS: https://developer.apple.com/wwdc26/guides/macos/ · https://developer.apple.com/videos/play/wwdc2026/122/ · https://support.apple.com/guide/shortcuts-mac/run-shortcuts-from-the-command-line-apd455c82f02/mac · https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.network.server · https://developer.apple.com/documentation/bundleresources/information-property-list/nsappleeventsusagedescription
- Windows: https://learn.microsoft.com/en-us/windows/ai/mcp/overview · https://learn.microsoft.com/en-us/windows/ai/mcp/servers/mcp-windows-identity · https://learn.microsoft.com/en-us/windows/ai/mcp/servers/mcp-containment · https://learn.microsoft.com/en-us/windows/ai/app-actions/ · https://learn.microsoft.com/en-us/windows/win32/ipc/named-pipe-security-and-access-rights · https://learn.microsoft.com/en-us/windows/win32/winauto/entry-uiauto-win32
- Linux: https://docs.flatpak.org/en/latest/sandbox-permissions.html
