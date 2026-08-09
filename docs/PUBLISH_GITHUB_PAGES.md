# Publish the VEKO interface to GitHub Pages

1. Create a repository named `VEKO`, then copy this project into it without local config, models, databases, keys, `node_modules`, or `dist`.
2. Push to `main`.
3. In **Settings → Pages**, choose **GitHub Actions** as the source.
4. The included `.github/workflows/pages.yml` runs the browser tests, builds with base `/VEKO/`, and deploys `dist`.
5. Open `https://YOUR-USER.github.io/VEKO/`.
6. Start the VEKO Agent on the same computer and enter its six-digit pairing code.

If your repository has another name, change the `base` in `vite.config.ts` from `/VEKO/` to `/<repository>/`.

Modern browsers may ask whether the HTTPS page can access devices on the local network. Allow access to `127.0.0.1`; VEKO never connects to another machine in v0.1.0. Microphone and camera permissions are separate.

Provider keys remain in the operating-system keyring. GitHub Pages receives only a tab-scoped local-agent session token.
