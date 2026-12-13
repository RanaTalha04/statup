# Statup — mobile app

Expo (SDK 58) + Expo Router + Reanimated 4 + NativeWind. Game state is persisted to AsyncStorage via Zustand.

```bash
npm install
npx expo start          # scan the QR with Expo Go, or press a / i
npm test                # game engine unit tests
npm run typecheck
```

## Structure

- `src/app/` — routes: `(tabs)` Status / Quests / Dungeons / Inventory, `dungeon/[id]`, `penalty`, `onboarding`
- `src/game/` — pure, tested game logic (XP curve, ranks, daily quest + midnight rollover, dungeons, drops, shadows)
- `src/store/game.ts` — persisted Zustand store wrapping the engine
- `src/components/` — `SystemPanel`, `StatusWindow`, `DailyQuestCard`, `DungeonCard`, `LevelUpOverlay`, …
- `src/lib/` — local notifications and the midnight/foreground clock

## Building an APK

```bash
npx eas-cli@latest build -p android --profile preview
```

Rename it to `statup.apk` and attach it to a GitHub Release. See the [release steps](../README.md#releasing--step-by-step).
