import NitroUIApp
import NitroUIRuntime
import UIKit

@main
final class AppDelegate: NitroUIAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    NotificationCenter.default.addObserver(self, selector: #selector(observeSingleLineEditor(_:)),
                                           name: UITextField.textDidBeginEditingNotification, object: nil)
    nitroUIRegisterAppModules()
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  // The reference single-line editor ends editing on Return. Preserve NitroUI's text delegate.
  @objc private func observeSingleLineEditor(_ notification: Notification) {
    guard let field = notification.object as? UITextField else { return }
    field.removeTarget(self, action: #selector(submitSingleLineEditor(_:)), for: .editingDidEndOnExit)
    field.addTarget(self, action: #selector(submitSingleLineEditor(_:)), for: .editingDidEndOnExit)
  }

  @objc private func submitSingleLineEditor(_ sender: UITextField) {
    sender.resignFirstResponder()
  }
}
