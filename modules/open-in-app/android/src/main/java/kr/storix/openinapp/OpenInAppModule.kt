package kr.storix.openinapp

import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class OpenInAppModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("StorixOpenInApp")

    AsyncFunction("openInApp") { url: String ->
      val activity = appContext.currentActivity ?: return@AsyncFunction false
      val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
        .addCategory(Intent.CATEGORY_BROWSABLE)

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        // Android 11+: the system starts only a non-browser handler (a
        // verified app link) and throws when there is none.
        intent.addFlags(Intent.FLAG_ACTIVITY_REQUIRE_NON_BROWSER)
        return@AsyncFunction try {
          activity.startActivity(intent)
          true
        } catch (e: ActivityNotFoundException) {
          false
        }
      }

      // Android 10 and below: no such flag, so subtract the browsers from
      // the handlers ourselves (package visibility rules don't apply yet).
      val pm = activity.packageManager
      val browsers = pm.queryIntentActivities(
        Intent(Intent.ACTION_VIEW, Uri.parse("http://"))
          .addCategory(Intent.CATEGORY_BROWSABLE),
        PackageManager.MATCH_ALL,
      ).map { it.activityInfo.packageName }.toSet()
      val apps = pm.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY)
        .map { it.activityInfo.packageName }
        .filter { it !in browsers && it != activity.packageName }
        .distinct()
      if (apps.isEmpty()) return@AsyncFunction false
      if (apps.size == 1) intent.setPackage(apps[0])

      try {
        activity.startActivity(intent)
        true
      } catch (e: ActivityNotFoundException) {
        false
      }
    }
  }
}
