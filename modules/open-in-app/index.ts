import { requireOptionalNativeModule } from 'expo-modules-core'

interface OpenInAppNativeModule {
  /**
   * Opens `url` in an installed app that claims it (iOS universal link,
   * Android non-browser handler). Resolves false when no such app exists, so
   * the caller can fall back to a browser. Never opens a browser itself.
   */
  openInApp(url: string): Promise<boolean>
}

// Null on web and on binaries built before this module was added.
export default requireOptionalNativeModule<OpenInAppNativeModule>(
  'StorixOpenInApp',
)
