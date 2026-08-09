# Install on Windows 11

## Recommended release installer

Download the Windows installer produced by the `Build VEKO desktop companions` GitHub Action. It bundles the Tauri UI and loopback agent. Run VEKO as your normal user, copy the pairing code from its notification, and enter it in the UI.

## Source installation

Install Node 24, Python 3.12, Rust stable, Microsoft C++ Build Tools, and WebView2. Then in PowerShell:

```powershell
npm ci
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -U pip
.\.venv\Scripts\python.exe -m pip install -e ".\agent[desktop,test]"
.\.venv\Scripts\python.exe -m playwright install chromium
npm run tauri dev
```

Windows UI Automation and Credential Manager need no separate service. Grant camera/microphone permission to WebView2 or the browser when prompted.

For local AI, install Ollama, pull a small model, and expose its OpenAI-compatible endpoint. The default VEKO model name is `qwen3:1.7b`; change it in the local settings JSON if your installed model differs.

The global STOP is always visible in the UI. Do not launch VEKO with “Run as administrator.”
