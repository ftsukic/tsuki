import { Platform } from 'react-native'

/**
 * Whether the current React Native runtime is HarmonyOS (RNOH).
 *
 * RNOH reports `Platform.OS` as `harmony`. It is not part of the upstream
 * `PlatformOSType` union yet, so the comparison is intentionally widened.
 */
export function isHarmony(): boolean {
  return (Platform.OS as string) === 'harmony'
}
