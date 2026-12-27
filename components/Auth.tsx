"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { getAdditionalUserInfo, GoogleAuthProvider, isSignInWithEmailLink, sendPasswordResetEmail, sendSignInLinkToEmail, signInWithEmailAndPassword, signInWithEmailLink, signInWithPopup, signOut, updatePassword } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { Eye, EyeOff } from "lucide-react";
import { createFirebaseClient } from "../lib/firebase/client";

type Step = "signin" | "signup" | "sent" | "confirm" | "password" | "profile" | "done";
const TITLES: Record<Step, string> = { signin: "Sign in", signup: "Create your account", sent: "Check your inbox", confirm: "Confirm your email", password: "Create a password", profile: "Complete your profile", done: "You are signed in" };
const ERRORS: Record<string, string> = {
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/popup-closed-by-user": "Google sign-in was closed. Try again.",
  "auth/popup-blocked": "Allow pop-ups for this site, then try again.",
  "auth/invalid-action-code": "This link has expired. Request a new one.",
};

export default function Auth() {
  const fb = useMemo(() => createFirebaseClient(), []);
  const [step, setStep] = useState<Step>("signin");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [v, setV] = useState({ email: "", password: "", confirm: "", fullName: "", phone: "", classLevel: "" });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const email = v.email.trim().toLowerCase();

  async function run(task: () => Promise<void>) {
    if (!fb) { setMsg("Sign-in is unavailable right now. Please try later."); return; }
    setBusy(true); setMsg("");
    try { await task(); }
    catch (e) { setMsg(ERRORS[(e as { code?: string }).code ?? ""] ?? "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }
  async function loadProfile(uid: string) {
    const snap = await getDoc(doc(fb!.db, "users", uid));
    if (!snap.data()?.phone) setV((s) => ({ ...s, fullName: snap.data()?.fullName ?? s.fullName }));
    setStep(snap.data()?.phone ? "done" : "profile");
  }
  async function finishLink(address: string) {
    const c = await signInWithEmailLink(fb!.auth, address, location.href);
    localStorage.removeItem("emailForSignIn");
    history.replaceState(null, "", "/#register");
    if (getAdditionalUserInfo(c)?.isNewUser) setStep("password");
    else await loadProfile(c.user.uid);
  }

  useEffect(() => {
    if (!fb) return;
    if (isSignInWithEmailLink(fb.auth, location.href)) {
      const saved = localStorage.getItem("emailForSignIn");
      if (saved) void run(() => finishLink(saved)); else setStep("confirm");
    } else void run(async () => { await fb.auth.authStateReady(); if (fb.auth.currentUser) await loadProfile(fb.auth.currentUser.uid); });
  }, [fb]); // runs once per client

  const sendLink = () => run(async () => {
    if (!email) { setMsg("Enter your email address first."); return; }
    await sendSignInLinkToEmail(fb!.auth, email, { url: location.origin + "/?auth=finish#register", handleCodeInApp: true });
    localStorage.setItem("emailForSignIn", email);
    setStep("sent");
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (step === "signup") return void sendLink();
    void run(async () => {
      if (step === "signin") await loadProfile((await signInWithEmailAndPassword(fb!.auth, email, v.password)).user.uid);
      if (step === "confirm") await finishLink(email);
      const user = fb!.auth.currentUser;
      if (step === "password") {
        if (v.password !== v.confirm) { setMsg("The passwords do not match."); return; }
        await updatePassword(user!, v.password); setStep("profile");
      }
      if (step === "profile") {
        await setDoc(doc(fb!.db, "users", user!.uid), { email: user!.email, fullName: v.fullName.trim(), phone: v.phone, classLevel: v.classLevel, updatedAt: serverTimestamp() }, { merge: true });
        setStep("done");
      }
    });
  }

  const field = (label: string, key: keyof typeof v, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label>{label}{props.type === "password" ? (
      <span className="pass"><input required value={v[key]} onChange={set(key)} {...props} type={show ? "text" : "password"} />
        <button type="button" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></span>
    ) : <input required value={v[key]} onChange={set(key)} {...props} />}</label>
  );
  const start = step === "signin" || step === "signup";

  return (
    <div className="auth"><section className="auth-card" aria-labelledby="auth-title">
      <h1 id="auth-title">{TITLES[step]}</h1>
      {start && <>
        <button className="btn alt full" disabled={busy} onClick={() => run(async () => {
          const { user } = await signInWithPopup(fb!.auth, new GoogleAuthProvider());
          await setDoc(doc(fb!.db, "users", user.uid), { email: user.email, fullName: user.displayName ?? "", updatedAt: serverTimestamp() }, { merge: true });
          await loadProfile(user.uid);
        })}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10 10 0 0 1-4.4 6.6v5.5h7.1C42.7 36.8 45 31.2 45 24.5z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.3v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.7 28.2a13 13 0 0 1 0-8.4v-5.7H4.3a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.1 29.9 2 24 2A22 22 0 0 0 4.3 14.1l7.4 5.7c1.7-5.2 6.6-9.1 12.3-9.1z"/></svg>Continue with Google</button>
        <p className="or">or use your email</p>
      </>}
      {step === "sent" && <p>We sent a sign-in link to {email}. Open it on this device. Check spam if you cannot find it.</p>}
      {step === "done" ? <>
        <p>Your learning account is ready.</p><a className="btn full" href="#home">Go to home</a>
        <button className="text" onClick={() => run(async () => { await signOut(fb!.auth); setStep("signin"); })}>Sign out</button>
      </> : step !== "sent" && <form onSubmit={submit}>
        {(start || step === "confirm") && field("Email", "email", { type: "email", autoComplete: "email" })}
        {step === "signin" && field("Password", "password", { type: "password", autoComplete: "current-password" })}
        {step === "password" && <>{field("Password (8 or more characters)", "password", { type: "password", minLength: 8, autoComplete: "new-password" })}{field("Confirm password", "confirm", { type: "password", autoComplete: "new-password" })}</>}
        {step === "profile" && <>
          {field("Full name", "fullName", { autoComplete: "name" })}
          {field("Mobile number", "phone", { type: "tel", inputMode: "numeric", pattern: "[6-9][0-9]{9}", maxLength: 10, title: "10-digit Indian mobile number" })}
          <label>Class or exam<select required value={v.classLevel} onChange={set("classLevel")}><option value="">Select one</option>{["Class 6–8", "Class 9–10", "Class 11–12", "College", "Competitive exams"].map((o) => <option key={o}>{o}</option>)}</select></label>
        </>}
        <button className="btn full" disabled={busy}>{busy ? "Please wait…" : { signin: "Sign in", signup: "Email me a sign-up link", confirm: "Verify email", password: "Save password", profile: "Save profile" }[step as "signin"]}</button>
      </form>}
      {step === "signin" && <div className="row">
        <button className="text" disabled={busy} onClick={() => void sendLink()}>Email me a link</button>
        <button className="text" disabled={busy} onClick={() => run(async () => { if (!email) { setMsg("Enter your email address first."); return; } await sendPasswordResetEmail(fb!.auth, email); setMsg("If an account exists for this email, a reset message is on its way."); })}>Forgot password?</button>
      </div>}
      {(start || step === "sent") && <button className="text" onClick={() => { setStep(step === "signin" ? "signup" : "signin"); setMsg(""); }}>{step === "signin" ? "New here? Create an account" : "Back to sign in"}</button>}
      {msg && <p className="msg" role="alert">{msg}</p>}
    </section></div>
  );
}
