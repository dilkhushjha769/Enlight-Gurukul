# Firebase account setup

The registration page uses Firebase Authentication and Cloud Firestore. Create a Firebase project and web app, then copy the web app settings into `.env.local` using `.env.example` as a template. Firebase web config values are public identifiers; never add a service-account private key to this browser app.

## Email and Google sign-in

1. In **Firebase Console → Authentication → Sign-in method**, enable **Email/Password**, **Email link (passwordless sign-in)**, and **Google**.
2. In **Authentication → Settings → Authorized domains**, add the local host used by the dev server (for example `localhost`) and the production domain.
3. In **Firestore Database → Rules**, publish the rules in `firestore.rules`.
4. Restart the Next.js server after adding or changing `.env.local`.

Firebase email-link auth emails the user a one-time sign-in link. Opening it verifies the address and signs the user in. Firebase Auth does not provide a built-in six-digit email OTP flow. New email-link users are prompted to set a password and complete their profile; password reset uses Firebase's secure reset email.

## Profile data

Profiles are stored as `users/{uid}` documents with `email`, `fullName`, `phone`, `classLevel`, and `updatedAt`. The rules allow each signed-in user to read and update only their own profile.
