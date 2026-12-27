import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export function createFirebaseClient() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyAl2g84lzkJ2iyODjOSNqZQSZY6AlrcKts";
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "enlight-gurukul.firebaseapp.com";
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "enlight-gurukul";
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:706519621887:web:4136e91da0d54607886cca";
  if (!apiKey || !authDomain || !projectId || !appId) return null;

  const fresh = !getApps().length;
  const app = getApps().length
    ? getApp()
    : initializeApp({
        apiKey,
        authDomain,
        projectId,
        appId,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "enlight-gurukul.firebasestorage.app",
        measurementId: "G-N2N478TWNW",
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "706519621887",
      });

  if (typeof window !== "undefined") {
    // Invisible reCAPTCHA through App Check; active once the site key is set.
    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    if (fresh && siteKey) initializeAppCheck(app, { provider: new ReCaptchaV3Provider(siteKey), isTokenAutoRefreshEnabled: true });
    void isSupported().then((ok) => { if (ok) getAnalytics(app); });
  }

  return { auth: getAuth(app), db: getFirestore(app) };
}
