# Statup — download page

Vite + React + Tailwind v4 + Motion. Builds to a static `dist/` (relative base, host anywhere).

```bash
npm install
npm run dev
npm run build        # → dist/
```

## Publishing a release

1. Build the APK (`app/`: `npx eas-cli@latest build -p android --profile preview`).
2. Either copy it to `public/downloads/statup.apk`, or host it on GitHub Releases and set `VITE_APK_URL`.
3. `npm run checksum -- path/to/statup.apk 1.0.0 1` writes the SHA-256, size, version and build to `src/build-info.json`.
4. `npm run build`.

Environment overrides (`.env`): `VITE_APK_URL`, `VITE_EXPO_GO_URL` (the QR target, e.g. from `eas update`), `VITE_TESTFLIGHT_URL`.
