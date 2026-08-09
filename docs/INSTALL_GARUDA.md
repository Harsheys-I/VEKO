# Install on Garuda Linux

Use Python 3.12 even if the system Python is newer; native wake-word/STT wheels often lag the newest interpreter.

```bash
sudo pacman -S --needed nodejs npm python312 rust webkit2gtk-4.1 libappindicator-gtk3 librsvg portaudio ffmpeg tesseract libsecret gnome-keyring xdotool wmctrl
python3.12 -m venv .venv
.venv/bin/python -m pip install -U pip
.venv/bin/python -m pip install -e './agent[desktop,test]'
.venv/bin/python -m playwright install chromium
npm ci
npm run tauri dev
```

If your Garuda edition does not provide `python312` under that exact package name, install Python 3.12 through `pyenv` and create the venv with that interpreter.

Unlock a Secret Service-compatible keyring before storing API keys. KDE users can use KWallet with a Python keyring backend or run `gnome-keyring-daemon --start --components=secrets`; never fall back to a plaintext keyring for Groq or other credentials.

Wayland can block global synthetic input by design. VEKO still uses AT-SPI, local OCR and Playwright. For unrestricted PyAutoGUI coordinates, use an X11 session or grant the relevant desktop-portal permissions; do not weaken system security globally.

Start the loopback agent without Tauri:

```bash
.venv/bin/veko-agent
```

Then run `npm run dev` or open the published GitHub Pages UI and enter the printed code.
