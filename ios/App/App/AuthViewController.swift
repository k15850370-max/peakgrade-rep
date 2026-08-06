import UIKit
import FirebaseAuth
import FirebaseCore
import GoogleSignIn

class AuthViewController: UIViewController {

    override func viewDidLoad() {
        super.viewDidLoad()
    }

    @IBAction func googleSignInTapped(_ sender: Any) {
        guard let clientID = FirebaseApp.app()?.options.clientID else { return }

        let config = GIDConfiguration(clientID: clientID)
        GIDSignIn.sharedInstance.configuration = config

        GIDSignIn.sharedInstance.signIn(withPresenting: self) { result, error in
            guard error == nil else { print("GID error: \(error!)"); return }

            guard let user = result?.user,
                  let idToken = user.idToken?.tokenString else { return }

            let accessToken = user.accessToken?.tokenString ?? ""
            let credential = GoogleAuthProvider.credential(withIDToken: idToken, accessToken: accessToken)

            // Firebase sign-in
            Auth.auth().signIn(with: credential) { authResult, error in
                if let error = error {
                    print("Firebase sign-in error: \(error)")
                    return
                }

                // Signed in successfully
                DispatchQueue.main.async {
                    // e.g., dismiss or notify app
                    self.dismiss(animated: true, completion: nil)
                }
            }
        }
    }
}
