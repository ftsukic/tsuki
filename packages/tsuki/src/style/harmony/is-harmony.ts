import { Platform } from 'react-native'

/**
 * Whether the current React Native runtime is HarmonyOS (RNOH).
 *
 * TODO(harmony): verify the exact `Platform.OS` value reported by RNOH on
 * device. RNOH 0.86 is not part of the upstream `PlatformOSType` union yet, so
 * the comparison is intentionally widened to `string`.
 */
export function isHarmony(): boolean {
  return (Platform.OS as string) === 'harmony'
}
