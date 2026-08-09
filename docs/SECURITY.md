# Security and privacy

## Trust boundary

The GitHub Pages application is untrusted for secrets. It receives a short-lived local session only after the user enters the one-time pairing code. Provider keys are posted directly to `127.0.0.1:43821` and written through the operating-system keyring. They are never returned by an API.

The agent rejects non-loopback bind addresses, restricts host headers, rate-limits pairing attempts, rotates the six-digit code after use, and exposes no unauthenticated action endpoint.

## Confirmation policy

VEKO requests approval before any action matching:

| Risk | Examples |
|---|---|
| Purchase | checkout, payment, subscription |
| External send | email, message, post, submit |
| Destructive change | delete, erase, overwrite, format |
| Software change | install, uninstall, package manager |
| Privilege | administrator, root, sudo |
| Credentials | passwords, API keys, OTP/PIN |
| Unsaved work | closing or killing an application |
| System settings | services, network, registry, firewall, disks |

Approvals expire after two minutes. The global STOP clears approvals and cancels active work.

## Screen and camera data

Screen awareness uses accessibility metadata first. Pixels are captured only when needed; OCR is local. A cloud screenshot is possible only when `cloudVisionFallback` is enabled, local UI metadata and OCR produced no useful evidence, and the request is screen-related. The fallback is one JPEG scaled to at most 1024×576 at quality 58.

Camera access is browser-mediated. The camera is opened from a user click, and the frame sent to vision is visible in the preview. Closing the panel stops every camera track.

Raw audio and screenshots are off by default. If retention is enabled, local files are deleted after the configured raw-data expiry. Durable memories use a separate expiry and only the most relevant six memories plus eight recent turns enter an AI request.

## Platform caveats

- Wayland deliberately limits synthetic keyboard/mouse input. Accessibility APIs and Playwright are preferred; some desktop actions may require an X11 session or portal permissions.
- Never run the VEKO Agent as root or Administrator. Approvals do not make an elevated always-on agent safe.
- Keep the loopback port private. Do not place it behind a public reverse proxy.
- Review action cards before approving. An AI plan can be incorrect even when the policy classifies its risk correctly.
