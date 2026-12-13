import buildInfo from './build-info.json';

const env = import.meta.env;

export const config = {
  apkUrl: env.VITE_APK_URL ?? './downloads/statup.apk',
  /** Expo Go link to the published update, e.g. exp://u.expo.dev/<project-id>?channel-name=preview */
  expoGoUrl: env.VITE_EXPO_GO_URL ?? 'exp://u.expo.dev/your-project-id?channel-name=preview',
  testflightUrl: env.VITE_TESTFLIGHT_URL ?? '',
  version: buildInfo.version,
  build: buildInfo.build,
  sha256: buildInfo.sha256 as string | null,
  sizeBytes: buildInfo.sizeBytes as number | null,
};
