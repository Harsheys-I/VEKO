# VEKO v0.1.0

VEKO is a local-first virtual companion that lives on a Windows or Linux computer. The cinematic web interface can be hosted on GitHub Pages; continuous voice, screen awareness, local secrets, and computer control are provided by a loopback-only companion agent or its Tauri desktop wrapper.

> **Virtual-only boundary:** v0.1.0 contains no physical EKO API client, robot address, motor command, hardware workflow, or shared robot runtime. `GET /v1/health` reports `physicalEko: false`.

## Included

- Ambient, wake-word, push-to-talk, typed, and off listening modes.
- Local streaming `faster-whisper` transcription with partial text and silence/sentence finalization.
- Selective ambient presence: direct speech wins; private speech, background audio and self-talk are ignored; optional helpful interjections obey a cooldown.
- Custom OpenWakeWord ONNX upload and adjustable threshold.
- Adaptive local AI through any OpenAI-compatible loopback server, with optional Groq fallback.
- Local-first screen understanding: UI Automation/AT-SPI, then local OCR, then one compressed Groq vision image only when explicitly enabled and local evidence is insufficient.
- Explicit browser-camera capture. The live stream remains in the browser; one compressed frame is sent only when Capture is pressed.
- Selectable Piper, Kokoro, F5-TTS, ElevenLabs, or browser speech. ElevenLabs is optional.
- Write-only API credentials stored in Windows Credential Manager or the Linux keyring.
- Selective SQLite memory, relevance retrieval, bounded recent conversation, and user-selected expiry.
- Approval gates for purchases, external sending, deletion, installs, administrator access, credentials, closing unsaved work, and system settings.
- Global STOP that cancels AI tasks, queued approvals, speech, and active computer subprocesses.
- Cross-platform app/URL/file opening, desktop input, safe file lookup, read-only shell commands, and semantic Playwright browser actions.
- A responsive holographic interface, reactive temporary VEKO model, custom GLB/GLTF upload with part mapping, and configurable virtual room.

## Architecture

```mermaid
flowchart TD
    W["GitHub Pages / Tauri UI"] -->|"paired HTTPS-to-loopback requests"| A["VEKO Local Agent"]
    A --> L["Local voice, memory, UI tree and OCR"]
    A --> P["Approval policy + computer adapters"]
    A --> K["OS keyring"]
    A -. "optional fallback only" .-> G["Groq / cloud TTS"]
```

The agent binds only to `127.0.0.1:43821`. A one-time six-digit code pairs each browser tab; session tokens are held in `sessionStorage`. API keys never enter the GitHub Pages origin or repository.

## Quick start for development

Requirements: Node 24, Python 3.11 or 3.12, and a microphone. Python 3.12 is recommended.

```bash
npm ci
python3.12 -m venv .venv
.venv/bin/python -m pip install -U pip
.venv/bin/python -m pip install -e './agent[desktop,test]'
.venv/bin/veko-agent
```

In a second terminal:

```bash
npm run dev
```

Open `http://127.0.0.1:1420`, enter the code printed by the agent, and configure local AI or Groq in Settings. See [Windows installation](docs/INSTALL_WINDOWS.md), [Garuda installation](docs/INSTALL_GARUDA.md), and [GitHub Pages publishing](docs/PUBLISH_GITHUB_PAGES.md).

## Local AI

The default local endpoint is `http://127.0.0.1:11434/v1` with `qwen3:1.7b`. Install Ollama or another OpenAI-compatible local server, then choose a model appropriate for the laptop:

| Profile | Suggested model class | Use |
|---|---:|---|
| Lite | 1–2B quantized | slower CPUs / 8 GB RAM |
| Balanced | 3–4B quantized | everyday laptops |
| Quality | 7–8B quantized | modern GPU or high-memory system |

If the local endpoint cannot be reached quickly, VEKO falls back to Groq when a Groq key is configured.

## Commands

```bash
npm test
npm run build
cd agent && python -m pytest -q
npm run tauri build
```

## Release status

This is an initial development release. Computer control is intentionally visible and approval-gated, but UI automation can still be affected by application updates, Wayland restrictions, and accessibility permissions. Review [Security](docs/SECURITY.md) before enabling ambient control.
