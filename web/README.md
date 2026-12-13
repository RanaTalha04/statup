# Statup — download page

Vite + React + Tailwind v4 + Motion. Builds to a static `dist/` and deploys to Netlify via [`../netlify.toml`](../netlify.toml).

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # → dist/
npm run preview      # serve dist/ at http://localhost:4173
```

The APK is served from GitHub Releases, not from this folder. See the [release steps](../README.md#releasing--step-by-step) in the root README.

| Env var | Default | Purpose |
| --- | --- | --- |
| `VITE_APK_URL` | latest GitHub Release `statup.apk` | Download button target |
| `VITE_EXPO_GO_URL` | placeholder | QR code target |
| `VITE_TESTFLIGHT_URL` | empty (button hidden) | TestFlight link |

`npm run checksum -- <apk> <version> <build>` updates `src/build-info.json`.
