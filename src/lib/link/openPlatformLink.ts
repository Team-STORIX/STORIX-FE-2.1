import openInAppNative from '../../../modules/open-in-app'
import { normalizeLinkUrl } from './linkify'
import { openExternalLink } from './openExternalLink'

/**
 * Opens a work's page on a reading platform (backend-provided landing URL).
 *
 * Prefers the platform's own app when it is installed and claims the URL
 * (iOS universal link / Android verified app link), since that is where the
 * user is signed in and can actually read. Falls back to the in-app browser
 * tab otherwise, or when the native module isn't in this binary yet.
 */
export async function openPlatformLink(value: string): Promise<void> {
  const url = normalizeLinkUrl(value)
  if (url == null) return

  const openedInApp =
    (await openInAppNative?.openInApp(url).catch(() => false)) ?? false
  if (!openedInApp) await openExternalLink(url)
}
