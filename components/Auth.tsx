"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { getAdditionalUserInfo, GoogleAuthProvider, isSignInWithEmailLink, sendPasswordResetEmail, sendSignInLinkToEmail, signInWithEmailAndPassword, signInWithEmailLink, signInWithPopup, signOut, updatePassword } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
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
    setStep(snap.exists() ? "done" : "profile");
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
    <label>{label}<input required value={v[key]} onChange={set(key)} {...props} /></label>
  );
  const start = step === "signin" || step === "signup";

  return (
    <div className="auth"><section className="auth-card" aria-labelledby="auth-title">
      <h1 id="auth-title">{TITLES[step]}</h1>
      {start && <>
        <button className="btn alt full" disabled={busy} onClick={() => run(async () => loadProfile((await signInWithPopup(fb!.auth, new GoogleAuthProvider())).user.uid))}>Continue with Google</button>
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
