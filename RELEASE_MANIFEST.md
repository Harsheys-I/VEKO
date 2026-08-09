# VEKO v0.1.0 release manifest

## Deliverables

- `VEKO_v0.1.0.tar.gz`: complete web, agent, Tauri and CI source.
- `VEKO-Web_v0.1.0.tar.gz`: GitHub Pages source without the native agent/Tauri directories.
- `SHA256SUMS_v0.1.0.txt`: release checksums.

## Excluded from archives

API keys, `.env`, local settings, keyring contents, SQLite memory, raw audio, screenshots, wake-word models, AI model weights, `node_modules`, built `dist`, Python environments, test caches and compiled bytecode.

## Compatibility

- Web: current Chromium, Edge, Firefox or Safari with WebGL2.
- Agent: Python 3.11–3.12 recommended.
- Desktop: Windows 11 and current x86_64 Garuda Linux.
- Physical EKO: deliberately unsupported in this release.
