[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md) · Parent: [AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md)

# AUN-AGENTS-LOCAL: Agents driving desktop Studio

| | |
|---|---|
| **ID** | `AUN-AGENTS-LOCAL` |
| **Parent** | [AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md) (addendum; decisions continue its numbering) |
| **Owning repos** | [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md) (Windows + Linux Studio), [AlUmmahNowApple](../repos/AlUmmahNowApple.md) (`StudioMac`), [AlUmmahNowCore](../repos/AlUmmahNowCore.md) (shared tool schemas, agent marker header, upload/EDL/whisper engines), [AlUmmahNow](../repos/AlUmmahNow.md) (`packages/cli` `aun studio` + `aun mcp`; `apps/api-videos` agent marker; `packages/shared-types`: `RequestOrigin`, `agent-copy.ts`). No Auth or openauth change (`AGT-D17`). |
| **Status** | **planned** (spec 2026-12-02; owner answered `AGT-D14`–`AGT-D23` on Lawh 2026-12-02; `AGT-D18` re-asked and answered (A) 2026-12-03; all **decided**) |
| **Last updated** | 2026-12-03 |
| **Origin** | Owner, 2026-12-02: "what about controlling desktop studio?" |

---

## 1. Goal and the gap

[AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md) gives agents server-side parity with Studio through the remote MCP server (`mcp.alummahnow.net/mcp`) and the `aun` CLI. Everything those reach is an `api-videos` route. Desktop Studio ([E19](E19-studio-desktop.md)) also does work **on the creator's computer** that no server route can do: it reads local files, encodes with the computer's hardware, edits a timeline, draws titles into the picture, transcribes offline and resumes a local upload queue. An agent connected only to the remote server can't touch any of that.

This addendum lets an agent the person approves drive the **running** desktop Studio app on the same computer. The agent side is the `aun` CLI (`aun studio …` in a shell, `aun mcp` for MCP agents), which talks to Studio over a private same-user channel. Studio does the work and makes the server calls with its own sign-in. The same tier gate, switch and "via <assistant>" audit apply as in AUN-AGENTS ([§3.2](#32-decided-agt-d14-the-aun-cli-talks-to-studio-over-a-same-user-channel-no-tcp-port), [§4.3](#43-server-calls-audit-and-limits-agt-d17)).

### 1.1 Non-goals

- No control from another computer or the internet. Studio's channel is reachable only by processes of the same OS user on the same computer, so browser agents (Claude.ai, ChatGPT on the web) keep using the remote connector.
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

### 3.2 Decided (`AGT-D14`): the `aun` CLI talks to Studio over a same-user channel, no TCP port

The owner chose the CLI as the agent side (Lawh, 2026-12-02, note "cli"). There is **no separate helper program in the Studio installs**. The `aun` CLI that AUN-AGENTS already plans (`AlUmmahNow/packages/cli`, `@al-ummah/cli`, Node 22+, npm / Homebrew / GitHub releases; not built yet as of 2026-12-03) gains Studio commands that talk to the running Studio app.

```
Agent on this computer (Claude Desktop / Claude Code / Codex / Cursor / VS Code / a script)
   │  runs `aun mcp` (stdio MCP)  or  `aun studio <command>` (shell)
   ▼
aun CLI  ──── same-user OS channel (named pipe / Unix socket), MCP JSON-RPC with stdio framing
   ▼
Studio app (running, signed in)  ── does the work, makes every server call with its own sign-in (AGT-D17)
   ▼
api-videos  (sees Studio's own token + the agent marker → tier gate, agent limits, "via <assistant> in Studio")
```

| OS | Channel Studio listens on | How `aun` connects |
|---|---|---|
| **Windows** (MSI, zip, Velopack, MSIX) | Named pipe `\\.\pipe\net.alummahnow.studio.<env>.<user-SID>.agent`; DACL = the current user's logon SID only; `PIPE_REJECT_REMOTE_CLIENTS`; `FILE_FLAG_FIRST_PIPE_INSTANCE` | Node `net.connect('\\\\.\\pipe\\…')` ([Node IPC paths](https://nodejs.org/api/net.html#identifying-paths-for-ipc-connections)) |
| **Mac** (Mac App Store; sandboxed) | Unix socket `~/.alummahnow/studio-<env>/agent.sock` (dir `0700`, socket `0600`), reachable from the sandbox through a `com.apple.security.temporary-exception.files.home-relative-path.read-write` entitlement for `/.alummahnow/` ([temporary exceptions](https://developer.apple.com/library/archive/documentation/Miscellaneous/Reference/EntitlementKeyReference/Chapters/AppSandboxTemporaryExceptionEntitlements.html); chosen when Studio for Mac was going to ship outside the store. It ships through the Mac App Store since 2026-12-23 ([APPUPD-D17](decisions.md#appupd-d17-studio-for-mac-ships-through-the-mac-app-store)), so whether App Review accepts this entitlement is **Unverified** and must be settled before the Mac part is built). Studio checks the peer uid with `getpeereid`. | Node `net.connect(path)` |
| **Linux** `.deb` | Unix socket `$XDG_RUNTIME_DIR/alummahnow-studio-<env>/agent.sock` (dir `0700`); peer uid via `SO_PEERCRED` | Node `net.connect(path)` |
| **Linux** Flatpak | `$XDG_RUNTIME_DIR/app/net.alummahnow.Studio/agent.sock`. Flatpak shares that folder with the host, so no `--share=network` is needed. | Node `net.connect(path)` |

- **No TCP port at all**, so web pages can't reach it. DNS rebinding and the "0.0.0.0-day" (CVE-2025-49596, CVE-2025-53967) don't apply. Other OS users are blocked by the DACL, `0700`/`0600` and the peer-uid checks.
- **Why not the App Group container on the Mac:** `aun` runs under Node and isn't signed by our team, so a socket inside Studio's group container could make macOS ask the person for access on each run. The home-relative exception avoids that. The Mac spike confirms this before building.
- **Studio owns the tool list.** On connect, `aun` sends MCP `initialize` and `tools/list` over the channel, and Studio answers with its `studio_*` tools. The schemas live once in Core (`crates/aun-agent-local/schema/tools.json`, new) and are generated into C# and Swift, so the three apps match. The CLI hard-codes no Studio tool. `aun studio --help` and `aun studio <tool> --json '{…}'` are generated from the list at run time, so a newer Studio adds commands without a CLI release.
- **How the MCP side reaches the same commands:** `aun mcp` is already the stdio MCP server that agents launch ([AUN-AGENTS §4.4](AUN-AGENTS-agent-access-mcp-cli.md#44-cli-authentication-aun-mcp--credential-storage)). It now serves two sources in one `tools/list`: the `studio_*` tools, forwarded unchanged to Studio over the channel when Studio is reachable and the person has turned it on; and the remote `aun_*` tools, bridged to `mcp.alummahnow.net/mcp` as before when the CLI is signed in with `--mcp`. Flags `--studio-only` and `--remote-only` limit it to one source. While Studio is connected, Studio does everything its screens can do ([AGT-D18](#10-decisions-agt-d14agt-d23), decided A): the remote tools that repeat a `studio_*` tool (video details, publish and schedule, playlists, caption publish) are left out of the list, and the remote tools stay for what Studio has no screen for. `aun studio …` itself holds no tokens and does no OAuth: Studio makes every server call.
- **Who can use it:** only agents running on the same computer, because they're the ones that can launch `aun`. A browser agent such as Claude.ai or ChatGPT on the web uses the remote connector and can't reach Studio. That is intended.
- **Rejected:** a loopback HTTP server in the app, OS UI automation of the window, and a separate `aun-studio` helper binary in each Studio install (the owner chose the CLI).

### 3.3 App-side changes this needs

- **Single instance per OS user and environment.** Windows uses `AppInstance.FindOrRegisterForKey("studio-<env>")`, as Admin.Windows does, and redirects activation. Linux drops `NonUnique` and uses the default unique `GApplication`. The Mac already runs one `WindowGroup` process. The upload-store lock stays as a backstop.
- **Listener lifecycle.** The listener runs only while the per-computer setting is on **and** `GET /api/me/features` returns `agentAccess: true` for the identity in use. It stops within one features refresh, and immediately on sign-out, an identity change or the setting going off. Open sessions close with `feature_off`.
- **Launch on demand** (`AGT-D21`, decided A): if nothing is listening, `aun` opens Studio normally with its window visible and waits up to 30 s:
  - Windows: the App Paths registry entry the installers write, or the MSIX `AppExecutionAlias` `alummahnow-studio.exe`.
  - Mac: `open -b net.alummahnow.studio.mac` (`.mac.qa` for QA).
  - Linux: `gtk-launch net.alummahnow.Studio`, or `flatpak run net.alummahnow.Studio`.

---

## 4. Security

### 4.1 Threat model

| In scope (must stop) | Out of scope (stated, not solved) |
|---|---|
| Web pages and browser extensions reaching Studio (no TCP port). | Malware already running as the same OS user. It can read the same files the app can and drive the UI anyway. |
| Other OS users and remote machines (pipe DACL, socket `0600`, peer uid). | A person approving a malicious agent app despite the warnings. |
| An agent acting without the person knowing (per-computer switch, per-agent consent, banner with Stop, activity list). | A modified Studio leaving out the agent marker. That person's own sign-in can already do the same actions by hand ([§4.3](#43-server-calls-audit-and-limits-agt-d17)). |
| An agent going beyond Studio's reach (allowed folders, no token access, no settings changes, the person's own permissions on the server). | |
| Prompt injection from file names, titles and transcripts (the untrusted-data envelope from AUN-AGENTS §8.1). | |

### 4.2 Gates

1. **Feature switch and tier.** The same master switch `agentAccess` and caller gate apply (`CreatorTier.agentAccess` or `creator_agent_overrides`, [AGT-D4](decisions.md#agent-access-aun-agents), [AGT-D6](decisions.md#agent-access-aun-agents)). Studio reads `GET /api/me/features`. When it's `false`, the "Agents on this computer" setting is **hidden** ([product rules](../guides/product-rules.md)), the listener doesn't run, and `aun studio` exits with the `feature_off` message. `api-videos` also refuses agent-marked calls with `404 feature_off` ([§4.3](#43-server-calls-audit-and-limits-agt-d17)).
2. **Per-computer setting** (`AGT-D15`, decided A): "Agents on this computer" is off by default and stored with Studio's settings. Only the person can change it, in the window. No tool can.
3. **Per-agent consent and pairing** (`AGT-D16`, decided A):
   - On connect, `aun` sends `hello` with the agent's MCP `clientInfo` name. For `aun studio` run in a shell, that's the terminal's name. It also sends its own process id. Studio walks the parent chain (the CLI process, then the agent app that launched it). It resolves each executable path and code signature: the Authenticode signer on Windows, the team id via `SecCodeCopySigningInformation` on the Mac, `/proc/<pid>/exe` on Linux.
   - The first time it sees that agent (name, signer, path), Studio brings its window forward with a consent sheet. The sheet shows the agent's name **marked as reported by the app**, the program that started it, the identity it will act as, and what it can and can't do, with **Allow** and **Don't allow**.
   - On Allow, Studio issues a 256-bit **pairing secret** for that agent. `aun` keeps it in the OS credential store as `aun:<profile>:studio:<agent>`, next to its other keychain entries (AUN-AGENTS §4.4). Studio lists the agent under Settings, Agents on this computer, with its last use and **Remove**.
   - On every connection, `aun` proves the secret with an HMAC challenge; nothing goes in clear. Studio then issues a **per-session token** bound to that pipe or socket connection. It's valid only while the connection is open, and for 12 h at most. Studio asks again if the agent's signer or path changes.
4. **Acting identity.** The agent acts as the identity chosen in Studio's identity menu. Tools take an explicit `channel_id`, as in AUN-AGENTS ([AGT-D5](decisions.md#agent-access-aun-agents)). Changing identity in the window ends agent sessions for the old one.
5. **Files** (`AGT-D19`, decided A):
   - Tools read only files the person picked in Studio, which come back as opaque handles, or files inside folders the person allowed in Settings.
   - Outputs go only to Studio's own folder: `~/Movies/Al Ummah Now Studio`, `%USERPROFILE%\Videos\Al Ummah Now Studio`, or `$XDG_VIDEOS_DIR/Al Ummah Now Studio`.
   - Paths are canonicalised, and symlinks out of an allowed folder are refused. On the Mac, allowed folders are kept as security-scoped bookmarks.
   - No tool deletes or overwrites a file it didn't create.
6. **No model downloads by agents** (`AGT-D23`, decided B). Agents can't download whisper models. If the model is missing, `studio_transcribe_on_device` returns `model_missing`, which tells the person to download it in Studio. Studio's own download screen is unchanged.
7. **Confirmations.** Anything AUN-AGENTS confirms, such as changing an existing video to public or a bulk soft delete, shows the same confirmation as an in-app sheet in Studio when it goes through Studio. The tool returns `input_required` until the person answers. Queueing more than the tier's batch size (`MAX_BATCH_SIZE = 15`) and exporting over an existing project also ask.
8. **Visibility** (`AGT-D20`, decided A):
   - While a session is open, a banner sits under the header saying "Claude is working in Studio", with **Stop**.
   - Settings keeps a 30-day activity list with the time, tool and result of each action.
   - Editor changes go on the same undo stack as the person's.
   - Stop ends the session and cancels the jobs it started. Uploads already sent keep their server state.

### 4.3 Server calls, audit and limits (`AGT-D17`)

**Decided** (owner, Lawh 2026-12-02: "it uses the studio to do the stuff, so the studio is the one doing the actual calls"): Studio makes every server call with **its own sign-in**, the same token and the same code paths as when the person clicks. There is **no token exchange and no separate agent pass**, so this addendum needs **no Auth or openauth change**.

What still applies:

- **The marker.** When an agent session asked for the action, Studio adds `X-AUN-Agent: <approved agent name>` to that request. The name is sanitised and at most 64 characters. Core's `ApiClient` sends it per call, next to the existing `X-AUN-Client`.
- **Where `api-videos` honours it.** It reads the marker only when the token's verified `client_id` is one of the registered Studio native clients (the desktop and Mac Studio PKCE ids). On those requests it:
  - applies the agent gate: master switch `agentAccess` plus the caller's tier or override (`resolveAgentCallerAccess`), otherwise `404 feature_off`;
  - counts the call against `agentWritesPerDay` and `agentRequestsPerMinute`;
  - stamps `RequestOrigin` with `clientId` = the verified Studio client, `agentName` = the marker and `agentReported: true`.

  `RequestOrigin` gains `agentName?` and `agentReported?` in `packages/shared-types/src/request-origin.ts`. Audit rows show **"via Claude in Studio"** / «عبر Claude في الاستوديو».
- **What is enforced and what is only reported:**
  - **Enforced by the server:** that the call is Studio acting for this signed-in person, with this person's channel roles and tier limits (uploads, storage, batch size). Every agent-marked request also passes the agent gate and agent limits.
  - **Reported, not provable:** that an agent was involved, and which one. Studio is a public client running on the person's computer, so the server can't tell a marked call from an unmarked one beyond what Studio says.
  - An unmodified Studio always marks agent sessions. A modified Studio could leave the marker off, but it gains nothing that person couldn't already do by hand. This is the stated limit, unlike the remote server, where the agent's identity is verified (`act`, [AGT-D9](decisions.md#agent-access-aun-agents)).
- **Studio enforces locally too.** It won't open an agent session while `agentAccess` is off, and it stops agent actions when the server returns `agent_quota_daily`.
- **Local-only actions** (encode, edit, transcribe) are recorded only in Studio's local activity list, which never leaves the computer.

---

## 5. Tool list

Tools are prefixed `studio_` so they never collide with the remote `aun_*` tools when `aun mcp` serves both. In a shell, each tool is `aun studio <name without prefix>`, for example `aun studio queue-upload --json '{…}'`.

- **today** means it exists on `main`. **PR** means it waits for that screen stack. **new** means it still has to be built.
- A tool is left out of `tools/list` when the app on that OS can't do it (hidden when off).
- Results that echo user text use the AUN-AGENTS untrusted-data envelope.

| Group | Tool | Does | Backing code | Server? |
|---|---|---|---|---|
| **Session** | `studio_status` | App version, OS, environment, acting identity and channels, local engines available (hardware encoder, whisper model present, editor), queue counts | today (app state) | no |
| | `studio_show` | Brings a Studio screen to the front (upload, videos, editor, captions, analytics) | today: Mac `StudioLink`; Windows/Linux pages | no |
| **Files** | `studio_pick_files` | Opens the native picker; the person chooses; returns handles | today | no |
| | `studio_list_media` / `studio_probe_media` | Lists videos in allowed folders, with duration, size, codecs and resolution | new (Core probe) | no |
| **Watch folders** | `studio_watch_folders` (`list`/`add`/`remove`) | Watches an allowed folder and queues new files with a saved template | Win/Linux today (`FolderWatch.cs`); Mac new (Core `FolderWatcher`) | no |
| **Upload queue** | `studio_queue_upload` | Queues handles with metadata, a set-for-all template and optional `pre_encode`; returns `videoId`s as uploads initiate; visibility follows channel upload defaults ([AGT-D7](decisions.md#agent-access-aun-agents)) | today (Core engine / Mac `UploadQueue`) | yes (Studio's sign-in) |
| | `studio_uploads` (`list`/`pause`/`resume`/`retry`/`cancel`) | Queue state and control, including resume after a restart | today | yes |
| **Encode** | `studio_encode` | Hardware encode to an MP4 in Studio's folder | Win/Linux engine today, no add button yet; Mac today | no |
| | `studio_pre_encode` | Turns on D11 pre-encode for queued uploads, with per-rung progress; the server still verifies every rung | Mac engine today, toggle in #43; Win/Linux #45/#46 | yes |
| | `studio_jobs` (`list`/`cancel`) | Encode and export jobs, with time left | today | no |
| **Editor** | `studio_editor_open` | New project from handles, or open the autosaved project | #46 / #43 | no |
| | `studio_editor_apply` | Core EDL ops as one atomic edit (`split`, `trim`, `join`, `move`, `append`, `delete`) | #46 / #43 (Core `edl/ops.rs`) | no |
| | `studio_editor_undo` / `studio_editor_redo` | The same stack as the person's | #46 / #43 | no |
| | `studio_editor_export` | Renders to Studio's folder, optionally straight into the upload queue | #46 / #43 | optional |
| **Titles** | `studio_titles` (`add`/`set`/`remove`) | Brand-kit title or lower third (bar, box, minimal); Arabic and English lines, each in its own direction | #48 / #43–#44 (Core `add_title` etc.) | reads the kit |
| **Captions** | `studio_transcribe_on_device` | whisper.cpp on this computer → caption draft through the Quran layer; spends no caption minutes; `model_missing` if the person hasn't downloaded the model (`AGT-D23`) | #46 / #37 (engine on Mac main) | yes (on-device transcript route, AlUmmahNow#1386) |
| | `studio_captions_edit` | Split, merge, nudge, delete and edit text; Quran segments stay as the server sent them | #45 / #37 (model on main) | draft |
| | `studio_captions_file` (`import`/`export`) | SRT / VTT from or to an allowed folder (≤ 1 MB, `captions_too_large`) | new | no |
| **Thumbnails** | `studio_thumbnail_from_frame` | Grabs a frame and sets it as the video's thumbnail (≥ 320×180, ≤ 2 MB) | new (frame grab absent on both) | yes |
| **Analytics** | `studio_analytics_export` | CSV (UTF-8 with BOM) for a range, to Studio's folder | #45 / #39 (writers on main) | read |
| **Studio's server actions** ([AGT-D18](#10-decisions-agt-d14agt-d23), decided A) | `studio_videos` (`get`/`update`/`bulk_update`/`schedule`/`publish`/`delete`/`restore`), `studio_playlists`, `studio_captions_publish` | What Studio's own screens already do on the server: edit details, bulk edit, schedule and publish (confirmed in a Studio sheet), 30-day soft delete and restore, playlists, publishing a caption draft | today in Studio's view models (bulk edit, schedule pickers, delete/restore on main); captions publish #45 / #37 | yes |
| **Reserved** | `studio_live_*` | Desktop go-live and control room | waits for 19.7 / [D3](decisions.md#d3-live-provider) | — |

**Not exposed:** sign-in and sign-out, accounts, passkeys, Settings (including the agent settings and allowed folders), updates, theme, model downloads (`AGT-D23`), deleting local files, permanent deletes, and anything Studio has no screen for.

---

## 6. Pairing with the remote server

The remote connector and `aun`'s own sign-in still serve agents that aren't on the computer, and anything Studio has no screen for: comments, live, community, social, scholar sites and YouTube import.

Example request: "Trim the three lectures in Recordings, add our lower third, make Arabic captions here, upload them and schedule them for Friday."

| Step | Done by | Tool |
|---|---|---|
| Find, trim, add the lower third | Studio | `studio_list_media`, `studio_editor_open`, `studio_editor_apply`, `studio_titles` |
| Export and queue, with pre-encode | Studio | `studio_editor_export { queue: true, pre_encode: true }` → `videoId` |
| Draft captions offline | Studio | `studio_transcribe_on_device`, `studio_captions_edit` |
| Title, description, playlist, schedule for Friday | Studio ([AGT-D18](#10-decisions-agt-d14agt-d23)) | `studio_videos schedule`, `studio_playlists` |
| Reply to comments on last week's video | CLI's own sign-in / remote connector | `aun_moderate_comments` (Studio has no comments screen) |

- `videoId` is the join key. Studio returns it as soon as the upload initiates, and remote tools take it.
- When both are in use they must be the same person. `studio_status` returns the Studio identity's `sub` and handle, `aun mcp` checks them against `aun_whoami`, and it refuses to mix two people.

---

## 7. Packaging per OS

- **The Studio installs ship no extra binary.** They gain only the listener, the Settings page and, on the Mac, App Intents.
- **`aun` installs separately**, as AUN-AGENTS plans: npm `@al-ummah/cli`, Homebrew, and GitHub release archives.
- **Claude Desktop:** a `.mcpb` bundle of the CLI (`server.type: "node"`, entry `aun mcp`) is attached to each CLI release and signed with `mcpb sign`. Claude Desktop runs Node extensions itself.
- **Settings, Agents on this computer, "Connect an agent":**
  - It checks whether `aun` is on `PATH` and shows the install command if not.
  - It then shows the exact config for each agent app and writes it only on **Allow**, as the MCP best practice requires:
    - Claude Code: `claude mcp add aun -- aun mcp`
    - Codex: `[mcp_servers.aun]` in `~/.codex/config.toml`
    - Cursor and VS Code: JSON
    - Claude Desktop: opens the `.mcpb`
- **QA and prod never cross.** `aun --env qa` connects only to the `.qa` / `-qa` channel names, and QA Studio listens only on those.
- **Mac App Intents** (`AGT-D22`, decided A):
  - In the `StudioMac` target: upload a file, encode for upload, transcribe on this Mac, and export captions.
  - They run inside Studio and go through the same switch, banner and activity list. Shortcuts and Siri show as the agent name "Shortcuts".
  - Windows agent connectors (ODR) wait until they're GA and can reach the user's session.

---

## 8. Bilingual copy (en / ar)

The rules:
- [Copy tone](../guides/copy-tone.md).
- [Numbers and dates](../guides/numbers-and-dates.md): ٠–٩, never grouped, explicit `ar-u-nu-arab` through each app's single formatter, the Arabic comma between values, and file sizes by the shared `formatBytes` rules.
- [Glossary](../guides/glossary.md): «مرئي / مرئيات» only, with the count table.
- RTL chrome, with media time left to right.

Tool titles and descriptions are localized as in AUN-AGENTS §7.3 (`X-App-Locale`, then Studio's language). The strings live in each app's catalogue (the Desktop `App` i18n, Mac `Localizable`) and in the CLI's catalogue. `packages/shared-types/src/agent-copy.ts` holds the audit label.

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
| `local_model_missing` | The transcription model isn't on this computer yet. Download it in Studio, then try again. | نموذج التفريغ النصي غير موجود على هذا الجهاز بعد. نزّله من الاستوديو ثم حاول مرة أخرى. |
| `local_not_running` | Studio isn't open, and it couldn't be started. Open Studio and try again. | الاستوديو غير مفتوح ولم يمكن تشغيله. افتح الاستوديو ثم حاول مرة أخرى. |
| `local_not_enabled` | Turn on "Agents on this computer" in Studio's Settings first. | فعّل «الوكلاء على هذا الجهاز» من إعدادات الاستوديو أولًا. |
| `local_file_not_allowed` | That file isn't in a folder you allowed. Pick it in Studio or allow its folder in Settings. | هذا الملف ليس في مجلد سمحت به. اختره في الاستوديو أو اسمح بمجلده في الإعدادات. |
| `audit_via_studio` | via {clientName} in Studio | عبر {clientName} في الاستوديو |
| `feature_off` (reused) | Agent access isn’t available right now. | وصول الوكلاء غير متاح الآن. |

Example renderings: «أضاف ٣ مرئيات إلى قائمة الرفع»، «أضاف ١١ مرئيًا إلى قائمة الرفع»، «أضاف ١٠٠ مرئي إلى قائمة الرفع». Product and client names (Claude, Codex), command names and paths stay as written.

---

## 9. Tests

**No paid AI in any test** ([rule](../guides/ci-test-selection.md)):
- Agent sessions in CI are scripted MCP clients.
- Transcription uses a fixture transcriber, or the smallest committed test model placed by the test, never downloaded by a tool.
- Moderation runs `FixtureModerationProvider`.

### 9.1 Unit

- **CLI (`packages/cli`, vitest):**
  - `aun studio` and `aun mcp` against a fake Studio listener on a temp pipe or socket.
  - Tool list relayed unchanged; help generated from it.
  - Pairing secret stored only in the keychain; HMAC challenge.
  - `--studio-only` / `--remote-only`.
  - Same-person check against `aun_whoami`.
  - Launch on demand per OS.
  - `feature_off`, `local_not_enabled` and `local_not_running` exit codes.
- **Studio apps:**
  - Channel security: the pipe DACL holds only the current logon SID and rejects remote clients; Mac/Linux socket mode is `0600`, and a peer-uid mismatch is refused.
  - Pairing: replay and a wrong secret are refused; the session token dies with the connection and at 12 h.
  - Listener gates: it doesn't start when off, and it stops on a features refresh, sign-out and identity change.
  - Files: allowed folders only, symlink escape refused.
  - `model_missing`.
  - The marker header is sent only for agent-session calls.
- **Core:** the tool schema file validates, and the generated C# and Swift types round-trip.
- **Copy:** every key in en and ar. Arabic output has no 0–9 and no grouping, and uses the right «مرئي/مرئيات» forms for 1, 2, 3, 11 and 100.

### 9.2 Scenario (the existing Studio CI workflows)

The flow runs on the demo backend (`AUN_DEMO=1`, Windows/Linux) and on fixtures (`-AUNUseFixtures`, Mac), with a pinned `aun` release as the client:
1. `aun studio status`
2. `queue-upload` (fixture) with `pre_encode`
3. `editor-open`, `editor-apply`, `editor-undo`
4. `titles add` (Arabic and English)
5. `editor-export`
6. `transcribe-on-device` (fixture model)
7. `captions-edit`
8. `analytics-export`

The scenario asserts:
- the banner is visible (`AgentBanner` AutomationId / `accessibilityIdentifier` / AT-SPI name);
- activity rows appear;
- Stop cancels jobs;
- the consent **Don't allow** path works;
- **no TCP listener is opened** (a before/after diff of `netstat`, `lsof -iTCP` or `ss -ltn`).

Review frames come from these runs under the review-shots rules.

### 9.3 Server

- `api-videos` honours `X-AUN-Agent` only for verified Studio `client_id`s and ignores it from any other client.
- On marked calls it applies `resolveAgentCallerAccess`, counts `agentWritesPerDay` and `agentRequestsPerMinute`, returns `404 feature_off` when the switch is off, and writes audit rows showing "via {clientName} in Studio" with `agentReported: true`.
- Unmarked Studio calls behave exactly as today.
- `aun mcp` passes the MCP Inspector CLI (≥ 0.14.1) for the `2026-07-28` and `2025-11-25` framing, and the `.mcpb` passes `mcpb verify`.

### 9.4 Release-build hygiene

The `AUN_*` demo and automation hooks ship in release builds today: `AUN_DEMO`, `AUN_DEMO_AUTH`, `AUN_AUTOMATION`, `AUN_SCENE`, `AUN_EXIT_AFTER` and `AUN_RESULT`, plus the editor stack's `AUN_EDITOR_FILES`, `AUN_EXPORT_TO` and others. Setting them needs local code execution, so they're not a remote attack surface. Still, they must never become the agent interface, and `AUN_DEMO_AUTH` shouldn't be in a release build at all. Tracked in [AlUmmahNowDesktop#125](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/issues/125): compile them out of release builds, as `UPDATE_TEST` already is, and widen `scripts/no-test-hooks.mjs`.

---

## 10. Decisions (`AGT-D14`–`AGT-D23`)

The owner answered on Lawh ([Agents driving desktop Studio](https://lawh.hamzalabs.dev/p/al-ummah-now/agents-desktop-studio)) on 2026-12-02 between 23:52 and 23:55 ET. AGT-D18 was re-asked in plainer words as revision 2, and the owner answered (A) on Lawh on 2026-12-03.

| ID | Question | Decision | Status |
|---|---|---|---|
| **AGT-D14** | How do agents reach desktop Studio? | **The `aun` CLI** (owner note "cli"). `aun studio …` and `aun mcp` talk to the running Studio over a same-user named pipe or Unix socket, with no TCP port and no separate helper in the Studio installs. `aun mcp` serves the Studio tools to MCP agents ([§3.2](#32-decided-agt-d14-the-aun-cli-talks-to-studio-over-a-same-user-channel-no-tcp-port)). | **decided** |
| **AGT-D15** | Is local control on by default? | **(A)** Off on each computer until the person turns on "Agents on this computer", which is shown only when `agentAccess` is on. | **decided** |
| **AGT-D16** | How is each agent app approved? | **(A)** Once per agent app on each computer, until removed in Settings. Studio asks again if its signer or path changes. | **decided** |
| **AGT-D17** | Whose identity do server calls from the desktop carry? | **Studio's own sign-in** (owner note: "the studio is the one doing the actual calls"). There's no token exchange and no Auth change. Studio marks agent-session calls with `X-AUN-Agent`. `api-videos` applies the agent gate, the agent limits and "via <assistant> in Studio" audit to marked calls from verified Studio clients. The marking is reported by Studio, not provable ([§4.3](#43-server-calls-audit-and-limits-agt-d17)). | **decided** |
| **AGT-D18** | When an agent publishes, schedules or edits details while Studio is open, who does it? (revision 2) | **(A)** Studio does it. `aun studio …` asks Studio over the pipe or socket, and Studio makes every server call with its own sign-in, the only sign-in needed for anything Studio's screens can do. `aun studio` holds no tokens and does no OAuth of its own. The calls carry the reported `X-AUN-Agent` marker (`AGT-D17`). | **decided** (2026-12-03) |
| **AGT-D19** | Which files can an agent use? | **(A)** Files the person picks in Studio, or anything inside folders they allow in Settings. Outputs go only to Studio's folder. | **decided** |
| **AGT-D20** | What does the person see while an agent works? | **(A)** A banner with Stop under the header, changes shown live, editor edits on the same undo stack, and a 30-day activity list. | **decided** |
| **AGT-D21** | What if Studio isn't open? | **(A)** `aun` opens Studio with its window visible and waits up to 30 s. | **decided** |
| **AGT-D22** | Also plug into OS assistants? | **(A)** Mac App Intents now (upload, encode, transcribe, export captions). Windows agent connectors once they're GA and can reach the user's session. | **decided** |
| **AGT-D23** | Can an agent start large local downloads (whisper models)? | **(B)** Never. The person downloads models in Studio, and tools return `model_missing`. | **decided** |

---

## 11. Sources

### Internal
- Owner answers on Lawh, 2026-12-02 23:52–23:55 ET: https://lawh.hamzalabs.dev/p/al-ummah-now/agents-desktop-studio
- [AUN-AGENTS](AUN-AGENTS-agent-access-mcp-cli.md) (§3.1 `packages/cli`, §4.4 `aun mcp`, §5 tools, §7 switch and copy, §8 safety, §10 `AGT-D1`–`AGT-D13`), [E19](E19-studio-desktop.md), [E18](E18-studio-mobile.md), [decisions](decisions.md) (D3, D9, D10, D11, O39, O47), [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md), [AUN-ORIGIN](AUN-ORIGIN-request-origin.md), [AUTH-ACCOUNT-HUB](AUTH-ACCOUNT-HUB-account-hub.md), guides: [product rules](../guides/product-rules.md), [copy tone](../guides/copy-tone.md), [numbers and dates](../guides/numbers-and-dates.md), [glossary](../guides/glossary.md).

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
- Node IPC and Mac sandbox exceptions: https://nodejs.org/api/net.html#identifying-paths-for-ipc-connections · https://developer.apple.com/library/archive/documentation/Miscellaneous/Reference/EntitlementKeyReference/Chapters/AppSandboxTemporaryExceptionEntitlements.html
