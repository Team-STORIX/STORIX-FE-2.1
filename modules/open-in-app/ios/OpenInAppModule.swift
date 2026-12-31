import ExpoModulesCore
import UIKit

public class OpenInAppModule: Module {
  public func definition() -> ModuleDefinition {
    Name("StorixOpenInApp")

    // universalLinksOnly: iOS opens the URL only if an installed app has
    // claimed its domain; otherwise nothing opens and success is false.
    AsyncFunction("openInApp") { (urlString: String, promise: Promise) in
      guard let url = URL(string: urlString) else {
        promise.resolve(false)
        return
      }
      UIApplication.shared.open(url, options: [.universalLinksOnly: true]) { success in
        promise.resolve(success)
      }
    }.runOnQueue(.main)
  }
}
