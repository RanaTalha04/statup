# Statup

An RPG fitness tracker: level up by training. Clear Daily Quests, raid Instant Dungeons, extract Shadows — or face the Penalty Zone.

| Folder | What it is |
| --- | --- |
| [`app/`](app) | Expo (React Native) mobile app — Android & iOS |
| [`web/`](web) | Static download page, deployed to Netlify |

**Live page:** `https://<your-site>.netlify.app` · **Latest APK:** [Releases](https://github.com/RanaTalha04/statup/releases/latest)

---

## Run locally

```bash
# Mobile app
cd app
npm install
npx expo start            # scan the QR code with Expo Go

# Download page
cd web
npm install
npm run dev               # http://localhost:5173
```

---

## Releasing — step by step

The APK is **not** committed to git (binaries bloat the repo forever). It's attached to a GitHub Release, and the download page always links to the newest one:

```
https://github.com/RanaTalha04/statup/releases/latest/download/statup.apk
```

### 1. Build the APK (EAS, one-time setup)

```bash
cd app
npx eas-cli@latest login          # free Expo account
npx eas-cli@latest init           # links the project, adds projectId to app.json
npx eas-cli@latest build -p android --profile preview
```

The build runs in Expo's cloud (~10–20 min). When it finishes, download the `.apk` from the link it prints and **rename it to `statup.apk`** — the download page links to that exact filename.

### 2. Record the checksum

```bash
cd web
npm run checksum -- ~/Downloads/statup.apk 1.0.0 1    # <apk> <version> <build>
git add src/build-info.json
git commit -m "Release v1.0.0"
git push
```

This writes the SHA-256, file size, version and build number shown on the page.

### 3. Publish the GitHub Release

1. Open <https://github.com/RanaTalha04/statup/releases/new>.
2. **Tag:** `v1.0.0` (create it on `main`). **Title:** `Statup v1.0.0`.
3. Drag `statup.apk` into the assets box.
4. Paste the SHA-256 into the notes, then **Publish release**.

Or with the GitHub CLI: `gh release create v1.0.0 statup.apk --title "Statup v1.0.0"`.

### 4. Deploy the page to Netlify (one-time setup)

1. Sign in at <https://app.netlify.com> with GitHub.
2. **Add new site → Import an existing project → GitHub →** `RanaTalha04/statup`.
3. Netlify reads [`netlify.toml`](netlify.toml) — base `web`, command `npm run build`, publish `dist`. Leave the fields as they are and click **Deploy**.
4. **Site configuration → Change site name** to pick your subdomain, e.g. `statup` → `https://statup.netlify.app`.
5. Optional, under **Site configuration → Environment variables**:
   - `VITE_EXPO_GO_URL` — the QR code target (see step 5)
   - `VITE_TESTFLIGHT_URL` — shows a "Join TestFlight" button
   - `VITE_APK_URL` — only if the APK lives somewhere other than GitHub Releases

After this, every `git push` to `main` redeploys the site automatically. `https://<your-site>.netlify.app/download` also redirects straight to the latest APK.

### 5. Expo Go QR code (optional)

```bash
cd app
npx eas-cli@latest update --branch preview --message "v1.0.0"
```

Copy the Expo Go link it prints (`exp://u.expo.dev/...`), set it as `VITE_EXPO_GO_URL` in Netlify, then **Deploys → Trigger deploy**.

> Expo Go only includes Expo's bundled native modules. Everything this app uses is included, but if you add a library with custom native code, testers will need the APK instead.

### Next releases

Bump `version` in `app/app.json`, then repeat steps 1–3 with the new version. Netlify picks up the new `build-info.json` on push, and the download link points to the new release automatically.
