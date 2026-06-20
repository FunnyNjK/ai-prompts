// Dynamic Expo config. Use this instead of a static app.json when you need to read
// from the environment at build time.
//
// Two kinds of config values:
//
// 1. PUBLIC values → expose with an EXPO_PUBLIC_ prefix in .env. Expo inlines any
//    EXPO_PUBLIC_* var into the JS bundle, so read those directly via
//    process.env.EXPO_PUBLIC_FOO (see example/lib/api.ts). They ship to the device.
//
// 2. NON-secret config you want available via Constants → put under `extra` and read
//    with `Constants.expoConfig?.extra` (expo-constants). `extra` is ALSO bundled and
//    readable on-device, so it is NOT a hiding place for secrets either.
//
// ⚠️ Real secrets (API signing keys, private tokens) must NEVER reach the client
//    bundle — not via EXPO_PUBLIC_, not via `extra`. Keep them server-side, or inject
//    them at build time with EAS secrets (eas.json / `eas secret:create`) and consume
//    them in a backend the app calls. Anything in the app binary is extractable.

import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'my-app',
  slug: config.slug ?? 'my-app',
  extra: {
    ...config.extra,
    // Non-secret runtime config, read on-device via Constants.expoConfig?.extra.
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
  },
});
