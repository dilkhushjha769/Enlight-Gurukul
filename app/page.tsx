"use client";

import { FormEvent, ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Award, BookOpen, BriefcaseBusiness, CheckCircle2, ChevronDown, ChevronRight, ClipboardCheck, ExternalLink, GraduationCap, Link2, LoaderCircle, LockKeyhole, Mail, Menu, Newspaper, Smartphone, UserRound, Video, X, type LucideIcon } from "lucide-react";
import { getAdditionalUserInfo, isSignInWithEmailLink, sendPasswordResetEmail, sendSignInLinkToEmail, signInWithEmailAndPassword, signInWithEmailLink, signInWithPopup, updatePassword, GoogleAuthProvider } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { createFirebaseClient } from "../lib/firebase/client";


type Icon = "cap" | "book" | "test" | "job" | "news" | "video" | "result" | "link";
const ICONS: Record<Icon, LucideIcon> = {
  cap: GraduationCap,
  book: BookOpen,
  test: ClipboardCheck,
  job: BriefcaseBusiness,
  news: Newspaper,
  video: Video,
  result: Award,
  link: Link2,
};
const TINTS = [["#eef3ff", "#2451d6"], ["#fff5dc", "#9a6500"], ["#e8f8f1", "#137a58"], ["#ffefec", "#c23d2f"]];

function Art({ icon, tint, big }: { icon: Icon; tint: number; big?: boolean }) {
  const [bg, fg] = TINTS[tint % 4];
  const IconComponent = ICONS[icon];
  return (
    <div className={big ? "art big" : "art"} style={{ background: bg, color: fg }} aria-hidden="true">
      <IconComponent size={38} strokeWidth={1.8} />
    </div>
  );
}

const slug = (t: string) => t.toLowerCase().replace(/ /g, "-");

// Sample data: replace with real batches, books and links
const BATCHES = [
  { name: "Foundation Batch: Navy MR", note: "Lectures, notes, tests, mentorship", price: 399, image: "/images/navy-foundation-batch.png" },
];
const BOOKS = [
  { name: "Maths E-Book: Coast Guard", note: "Hindi & English · 1 year", price: "₹49", image: "/images/coast-guard-maths-ebook.png" },
  { name: "Coast Guard Complete E-Book 2026", note: "Maths, GK, Reasoning, Science, English", price: "", image: "/images/coast-guard-ebook-2026.png" },
];
const SITES: [string, string][] = [
  ["SSC", "https://ssc.gov.in"], ["Railway", "https://indianrailways.gov.in"], ["IBPS", "https://www.ibps.in"],
  ["Punjab PSC", "https://ppsc.gov.in"], ["PSSSB", "https://sssb.punjab.gov.in"], ["UPSC", "https://upsc.gov.in"],
];

type Group = { title: string; icon: Icon; items: string[] };
const GROUPS: Group[] = [
  { title: "Learn", icon: "cap", items: ["Paid Batches", "Free Batches", "Live", "E-Books", "Store"] },
  { title: "Practise", icon: "test", items: ["Test Series", "Weekly Test", "PYQ"] },
  { title: "Exam updates", icon: "news", items: ["Results", "Job Update", "Current Affairs", "Syllabus"] },
  { title: "Free material", icon: "link", items: ["YouTube PDF", "Links", "Post"] },
];
const PAGES = GROUPS.flatMap((g) => g.items);

const SLIDES: { title: string; cta: string; to: string; image: string }[] = [
  { title: "Foundation batch for Navy MR at ₹399", cta: "View batch", to: "Paid Batches", image: "/images/navy-foundation-batch.png" },
  { title: "Indian Coast Guard complete e-book 2026", cta: "Explore e-books", to: "E-Books", image: "/images/coast-guard-ebook-2026.png" },
  { title: "Coast Guard Maths E-Book at ₹49", cta: "Explore e-books", to: "E-Books", image: "/images/coast-guard-maths-ebook.png" },
];

function Slider() {
  const [k, setK] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setK((v) => (v + 1) % SLIDES.length), 4500);
    return () => clearInterval(id);
  }, [paused]);
  return (
    <section onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="slider">
        <div className="track" style={{ transform: `translateX(-${k * 100}%)` }}>
          {SLIDES.map((s, i) => (
            <a className="slide" key={s.image} href={"#" + slug(s.to)} tabIndex={i === k ? 0 : -1} aria-hidden={i !== k}>
              <img className="slide-image" src={s.image} alt={s.title} />
            </a>
          ))}
        </div>
      </div>
      <div className="dots">
        {SLIDES.map((s, i) => <button key={s.image} aria-label={`Banner ${i + 1}`} aria-current={i === k} onClick={() => setK(i)} />)}
      </div>
    </section>
  );
}

const Head = ({ title, to }: { title: string; to: string }) => (
  <div className="head"><h2>{title}</h2><a href={"#" + slug(to)}>View all</a></div>
);

const Batches = () => (
  <div className="products">
    {BATCHES.map((b) => (
      <article className="card" key={b.name}>
        <img className="product-image" src={b.image} alt={b.name} />
        <div className="body">
          <h3>{b.name}</h3><p>{b.note}</p>
          <div className="row"><strong>₹{b.price.toLocaleString("en-IN")}</strong><a className="btn" href="#register">Enrol now</a></div>
        </div>
      </article>
    ))}
  </div>
);

const Books = () => (
  <div className="products">
    {BOOKS.map((b) => (
      <a className="card" key={b.name} href="#e-books"><img className="product-image" src={b.image} alt={b.name} /><div className="body"><h3>{b.name}</h3><p>{b.note}</p>{b.price && <strong>{b.price}</strong>}</div></a>
    ))}
  </div>
);

const Sites = () => (
  <div className="grid small">
    {SITES.map(([n, url], i) => (
      <a className="card line" key={n} href={url} target="_blank" rel="noopener">
        <Art icon="result" tint={i} /><div><h3>{n}</h3><p>Official site <ExternalLink size={14} aria-hidden="true" /></p></div>
      </a>
    ))}
  </div>
);

function Finder() {
  const [q, setQ] = useState("");
  const v = q.trim().toLowerCase();
  const found = GROUPS.map((g) => ({ ...g, items: g.items.filter((x) => `${g.title} ${x}`.toLowerCase().includes(v)) })).filter((g) => g.items.length);
  return (
    <section className="finder">
      <h2>Find what you need</h2>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search syllabus, PDF, job…" aria-label="Search sections" />
      <div className="grid small">
        {found.map((g, i) => (
          <div className="card body" key={g.title}>
            <Art icon={g.icon} tint={i} />
            <h3>{g.title}</h3>
            {g.items.map((x) => <a className="item" key={x} href={"#" + slug(x)}>{x}<ArrowRight size={16} aria-hidden="true" /></a>)}
          </div>
        ))}
      </div>
      {!found.length && <p>Nothing found. Try test, PDF or job.</p>}
    </section>
  );
}

type AuthStep = "email" | "email-link" | "password" | "set-password" | "profile" | "done";
type AuthMode = "signin" | "signup";

function GoogleMark() {
  return (
    <svg className="google-mark" viewBox="0 0 48 48" role="img" aria-label="Google">
      <path fill="#4285F4" d="M43.61 20.08H42V20H24v8h11.3A12 12 0 0 1 12 24c0-6.63 5.37-12 12-12 3.06 0 5.84 1.15 7.96 3.04l5.66-5.66A19.9 19.9 0 0 0 24 4C12.95 4 4 12.95 4 24s8.95 20 20 20 20-8.95 20-20c0-1.34-.14-2.65-.39-3.92Z" />
      <path fill="#34A853" d="M6.31 14.69 12.88 19.5A12 12 0 0 0 24 36c3.25 0 6.19-1.3 8.35-3.4l6.02 5.12A19.92 19.92 0 0 1 24 44C12.95 44 4 35.05 4 24c0-3.36.83-6.52 2.31-9.31Z" />
      <path fill="#FBBC05" d="M12 24c0 1.55.29 3.03.82 4.39l-6.57 4.82A19.9 19.9 0 0 1 4 24c0-3.36.83-6.52 2.31-9.31l6.57 4.81A11.95 11.95 0 0 0 12 24Z" />
      <path fill="#EA4335" d="M24 12c3.06 0 5.84 1.15 7.96 3.04l5.66-5.66A19.9 19.9 0 0 0 24 4C16.32 4 9.69 8.33 6.31 14.69l6.57 4.81A12 12 0 0 1 24 12Z" />
    </svg>
  );
}

function Register() {
  const firebase = useMemo(() => createFirebaseClient(), []);
  const [step, setStep] = useState<AuthStep>("email");
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [pending, setPending] = useState<"google" | "send" | "verify" | "password" | "profile" | "reset" | null>(null);
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState<"error" | "success">("error");
  const [linkNeedsEmail, setLinkNeedsEmail] = useState(false);

  const showError = (text: string) => { setMessageKind("error"); setMessage(text); };
  const showSuccess = (text: string) => { setMessageKind("success"); setMessage(text); };

  const loadProfile = useCallback(async (uid: string) => {
    if (!firebase) return;
    const profile = await getDoc(doc(firebase.db, "users", uid));
    setStep(profile.exists() ? "done" : "profile");
  }, [firebase]);

  const finishEmailLink = useCallback(async (address: string) => {
    if (!firebase) { showError("Connect Firebase first. Add your web app settings from .env.example."); return; }
    setPending("verify"); setMessage("");
    try {
      const credential = await signInWithEmailLink(firebase.auth, address, window.location.href);
      localStorage.removeItem("emailForSignIn");
      setEmail(address);
      setLinkNeedsEmail(false);
      if (getAdditionalUserInfo(credential)?.isNewUser) {
        setMode("signup");
        setStep("set-password");
      } else {
        await loadProfile(credential.user.uid);
      }
      window.history.replaceState(null, "", "/#register");
    } catch (error) {
      showError(error instanceof Error ? error.message : "This sign-in link is invalid or expired. Send a fresh link.");
    } finally { setPending(null); }
  }, [firebase, loadProfile]);

  useEffect(() => {
    if (!firebase || !isSignInWithEmailLink(firebase.auth, window.location.href)) return;
    const savedEmail = localStorage.getItem("emailForSignIn");
    if (savedEmail) void finishEmailLink(savedEmail);
    else { setStep("email-link"); setLinkNeedsEmail(true); }
  }, [firebase, finishEmailLink]);

  const sendEmailLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address) { showError("Enter your email address first."); return; }
    if (!firebase) { showError("Connect Firebase first. Add your web app settings from .env.example."); return; }
    setPending("send"); setMessage("");
    try {
      await sendSignInLinkToEmail(firebase.auth, address, {
        url: window.location.origin + "/?auth=finish#register",
        handleCodeInApp: true,
      });
      localStorage.setItem("emailForSignIn", address);
      setEmail(address); setStep("email-link"); setLinkNeedsEmail(false);
      showSuccess("A secure sign-in link was sent to " + address + ". Open it to verify and continue.");
    } catch (error) {
      showError(error instanceof Error ? error.message : "We could not send the sign-in link. Try again.");
    } finally { setPending(null); }
  };

  const continueWithGoogle = async () => {
    if (!firebase) { showError("Connect Firebase and enable Google under Authentication → Sign-in method first."); return; }
    setPending("google"); setMessage("");
    try {
      const credential = await signInWithPopup(firebase.auth, new GoogleAuthProvider());
      setEmail(credential.user.email || "");
      await loadProfile(credential.user.uid);
    } catch (error) {
      showError(error instanceof Error ? error.message : "Google sign-in could not be started.");
    } finally { setPending(null); }
  };

  const signInWithPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firebase) { showError("Connect Firebase first to sign in."); return; }
    setPending("password"); setMessage("");
    try {
      const credential = await signInWithEmailAndPassword(firebase.auth, email, password);
      await loadProfile(credential.user.uid);
    } catch (error) { showError(error instanceof Error ? error.message : "Email or password is incorrect."); }
    finally { setPending(null); }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 8) { showError("Use at least 8 characters for your password."); return; }
    if (password !== confirmPassword) { showError("Your passwords do not match."); return; }
    if (!firebase?.auth.currentUser) { showError("Your sign-in session expired. Please sign in again."); return; }
    setPending("password"); setMessage("");
    try {
      await updatePassword(firebase.auth.currentUser, password);
      setStep("profile");
    } catch (error) { showError(error instanceof Error ? error.message : "We could not save your password."); }
    finally { setPending(null); }
  };

  const resetPassword = async () => {
    if (!firebase) { showError("Connect Firebase first to reset your password."); return; }
    const address = email.trim().toLowerCase();
    if (!address) { showError("Enter your email address first."); return; }
    setPending("reset"); setMessage("");
    try {
      await sendPasswordResetEmail(firebase.auth, address);
      showSuccess("Password reset instructions were sent to " + address + ".");
    } catch (error) { showError(error instanceof Error ? error.message : "We could not send password reset instructions."); }
    finally { setPending(null); }
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firebase?.auth.currentUser) { showError("Your sign-in session expired. Please sign in again."); return; }
    setPending("profile"); setMessage("");
    try {
      const user = firebase.auth.currentUser;
      await setDoc(doc(firebase.db, "users", user.uid), {
        email: user.email || email,
        fullName: fullName.trim(),
        phone: phone.trim(),
        classLevel,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      setStep("done");
    } catch (error) { showError(error instanceof Error ? error.message : "We could not save your profile."); }
    finally { setPending(null); }
  };

  const busyButton = (label: string, loading: boolean, disabled = false) => <button className="auth-submit" type="submit" disabled={loading || disabled}>{loading && <LoaderCircle className="auth-spinner" size={18} aria-hidden="true" />}{label}</button>;
  const title = step === "email" ? mode === "signup" ? "Create your account" : "Welcome back" : step === "email-link" ? linkNeedsEmail ? "Confirm your email" : "Check your inbox" : step === "password" ? "Sign in with password" : step === "set-password" ? "Create a password" : step === "profile" ? "Complete your profile" : "You're all set";
  const progress = step === "profile" ? 3 : step === "set-password" ? 2 : 1;

  return (
    <div className="auth-surface">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand"><img src="/images/enlight-gurukul-logo.png" alt="" /><span><strong>ENLIGHT GURUKUL</strong><small>STUDENT PORTAL</small></span></div>
        <div className="auth-progress" aria-label={"Step " + progress + " of 3"}><span>STEP {progress} OF 3</span><div><i className="active" /><i className={progress >= 2 ? "active" : ""} /><i className={progress >= 3 ? "active" : ""} /></div></div>
        <div className="auth-heading"><h1 id="auth-title">{title}</h1><p>{step === "email" ? "Sign in to continue your preparation" : step === "email-link" ? linkNeedsEmail ? "Enter the same email address where the link was sent." : "We sent a secure sign-in link to " + email + "." : step === "password" ? email : step === "set-password" ? "Choose a secure password for your account" : step === "profile" ? "Add a few details to finish your account" : step === "done" ? "Your learning account is ready." : ""}</p></div>

        {step === "email" && <>
          <button className="google-button" type="button" onClick={continueWithGoogle} disabled={pending !== null}>{pending === "google" ? <LoaderCircle className="auth-spinner" size={18} /> : <GoogleMark />}Continue with Google</button>
          <div className="auth-divider"><span>or</span></div>
          <form onSubmit={sendEmailLink}>
            <label className="auth-label" htmlFor="auth-email">Email</label>
            <div className="auth-field"><Mail size={18} aria-hidden="true" /><input id="auth-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Type your email" /></div>
            {busyButton(mode === "signup" ? "Create account with email" : "Continue with email", pending === "send")}
          </form>
          {mode === "signin" && <button className="auth-link" type="button" onClick={() => { setStep("password"); setMessage(""); }}>Use password instead</button>}
          <p className="auth-switch">{mode === "signup" ? "Already have an account?" : "New to Enlight Gurukul?"} <button type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setMessage(""); }}>{mode === "signup" ? "Sign in" : "Create account"}</button></p>
        </>}

        {step === "email-link" && <div className="email-link-panel">
          <div className="email-link-icon"><Mail size={23} aria-hidden="true" /></div>
          {linkNeedsEmail ? <form onSubmit={(event) => { event.preventDefault(); void finishEmailLink(email.trim().toLowerCase()); }}>
            <label className="auth-label" htmlFor="confirm-link-email">Email address</label>
            <div className="auth-field"><Mail size={18} aria-hidden="true" /><input id="confirm-link-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="The email that received the link" /></div>
            {busyButton("Verify email link", pending === "verify")}
          </form> : <>
            <p className="email-link-tip">Open the link in your email on this device. It will sign you in automatically.</p>
            <button className="auth-link" type="button" onClick={() => { setStep("email"); setMessage(""); }}>Use another email</button>
          </>}
        </div>}

        {step === "password" && <form onSubmit={signInWithPassword}>
          <label className="auth-label" htmlFor="auth-password">Password</label>
          <div className="auth-field"><LockKeyhole size={18} aria-hidden="true" /><input id="auth-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></div>
          {busyButton("Sign in", pending === "password")}
          <button className="auth-link auth-forgot" type="button" disabled={pending !== null} onClick={() => void resetPassword()}>{pending === "reset" ? <LoaderCircle className="auth-spinner" size={15} aria-hidden="true" /> : null}Forgot password? Send reset email</button>
          <button className="auth-link" type="button" onClick={() => { setStep("email"); setMessage(""); }}>Use an email link instead</button>
        </form>}

        {step === "set-password" && <form onSubmit={savePassword}>
          <label className="auth-label" htmlFor="new-password">Password</label>
          <div className="auth-field"><LockKeyhole size={18} aria-hidden="true" /><input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password" /></div>
          <label className="auth-label" htmlFor="confirm-password">Confirm password</label>
          <div className="auth-field"><LockKeyhole size={18} aria-hidden="true" /><input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter it again" /></div>
          {busyButton("Save password", pending === "password")}
        </form>}

        {step === "profile" && <form onSubmit={saveProfile}>
          <label className="auth-label" htmlFor="full-name">Full name</label>
          <div className="auth-field"><UserRound size={18} aria-hidden="true" /><input id="full-name" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your name" /></div>
          <label className="auth-label" htmlFor="phone">Phone number</label>
          <div className="auth-field"><Smartphone size={18} aria-hidden="true" /><input id="phone" type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength={10} required value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, ""))} placeholder="10-digit mobile number" /></div>
          <label className="auth-label" htmlFor="class-level">Class / exam</label>
          <select className="auth-select" id="class-level" required value={classLevel} onChange={(event) => setClassLevel(event.target.value)}><option value="" disabled>Select your class or exam</option><option>Class 6–8</option><option>Class 9–10</option><option>Class 11–12</option><option>College</option><option>Competitive exams</option></select>
          {busyButton("Complete registration", pending === "profile")}
        </form>}

        {step === "done" && <div className="auth-success"><CheckCircle2 size={42} aria-hidden="true" /><p>You're signed in to Enlight Gurukul.</p><a className="auth-submit auth-submit-link" href="#home">Continue to website</a></div>}

        {message && <p className={"auth-message " + messageKind} role={messageKind === "error" ? "alert" : "status"}>{message}</p>}
        {!firebase && <p className="auth-setup-note">Firebase is not connected yet. Add your web app values from <strong>.env.example</strong>.</p>}
      </section>
    </div>
  );
}

const QUESTIONS = [
  { q: "What is 15% of 240?", o: ["32", "36", "40"], a: 1 },
  { q: "Which article abolishes untouchability?", o: ["Article 17", "Article 14", "Article 21"], a: 0 },
];
function Quiz() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const q = QUESTIONS[n];
  return (
    <div className="reg">
      <p>{q.q}</p>
      {q.o.map((o, i) => <button className="btn alt" key={o} onClick={() => setPick(i)}>{o}</button>)}
      <p aria-live="polite">{pick === null ? "" : pick === q.a ? "Correct." : `Not quite. Answer: ${q.o[q.a]}`}</p>
      <button className="btn" onClick={() => { setN((n + 1) % QUESTIONS.length); setPick(null); }}>Next question</button>
    </div>
  );
}

function Page({ title }: { title: string }) {
  let body: ReactNode;
  if (title === "Paid Batches") body = <Batches />;
  else if (title === "E-Books") body = <Books />;
  else if (["Results", "Job Update", "Links"].includes(title)) body = <Sites />;
  else if (title === "Weekly Test") body = <Quiz />;
  else if (title === "Test Series") body = <div className="related-links"><a href="#weekly-test"><ClipboardCheck size={21} aria-hidden="true" /><strong>Weekly Test</strong><ArrowRight size={17} aria-hidden="true" /></a><a href="#pyq"><BookOpen size={21} aria-hidden="true" /><strong>Previous Year Questions</strong><ArrowRight size={17} aria-hidden="true" /></a></div>;
  else body = <div className="empty"><p>More {title.toLowerCase()} resources soon.</p></div>;
  return <section className="page-section"><h2>{title}</h2>{body}</section>;
}

export default function EnlightGurukul() {
  const [hash, setHash] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [allCoursesOpen, setAllCoursesOpen] = useState(false);
  useEffect(() => {
    const readPage = () => location.hash.slice(1) || (new URLSearchParams(location.search).get("mode") === "signIn" ? "register" : "");
    const on = () => { setHash(readPage()); setOpenMenu(null); setMobileOpen(false); scrollTo(0, 0); };
    setHash(readPage());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const page = PAGES.find((p) => slug(p) === hash);
  return (
    <>
      <style>{CSS}</style>
      <header>
        <nav className="wrap">
          <button className="mobile-toggle" type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={23} /></button>
          <a className="brand" href="#home"><img src="/images/enlight-gurukul-logo.png" alt="Enlight Gurukul" /><span>Enlight Gurukul</span></a>
          <div className="nav-categories" aria-label="Browse by category">{GROUPS.map((g) => <div className={`nav-group${openMenu === g.title ? " is-open" : ""}`} key={g.title} onMouseEnter={() => setOpenMenu(g.title)} onMouseLeave={() => setOpenMenu(null)} onFocus={() => setOpenMenu(g.title)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenMenu(null); }}><button className="nav-trigger" type="button" aria-expanded={openMenu === g.title}>{g.title}<ChevronDown size={15} aria-hidden="true" /></button><div className="nav-dropdown"><strong>{g.title}</strong>{g.items.map((x) => <a key={x} href={"#" + slug(x)}>{x}</a>)}</div></div>)}</div>
          <a className="btn desktop-register" href="#register">Register</a>
        </nav>
        {mobileOpen && <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="drawer-head"><a className="drawer-brand" href="#home" onClick={() => setMobileOpen(false)}><img src="/images/enlight-gurukul-logo.png" alt="Enlight Gurukul" /></a><button className="drawer-close" type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={23} /></button></div>
          <nav className="drawer-links" aria-label="Mobile menu">
            <button className="drawer-row" type="button" aria-expanded={allCoursesOpen} onClick={() => setAllCoursesOpen((open) => !open)}>All Courses{allCoursesOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}</button>
            {allCoursesOpen && <div className="drawer-submenu">{GROUPS[0].items.map((item) => <a key={item} href={`#${slug(item)}`} onClick={() => setMobileOpen(false)}>{item}</a>)}</div>}
            {["Test Series", "Weekly Test", "PYQ", "Current Affairs", "Job Update", "Syllabus", "YouTube PDF", "Links", "Post"].map((item) => <a className="drawer-row" key={item} href={`#${slug(item)}`} onClick={() => setMobileOpen(false)}>{item}</a>)}
          </nav>
          <a className="drawer-login" href="#register" onClick={() => setMobileOpen(false)}>Login/Register</a>
        </div>}
      </header>
      <main className="wrap">
        {hash === "register" ? <Register /> : page ? <Page title={page} /> : (
          <>
            <Slider />
            <section><Head title="Batches" to="Paid Batches" /><Batches /></section>
            <section><Head title="E-Books" to="E-Books" /><Books /></section>
            <section><Head title="Exam results" to="Results" /><Sites /></section>
            <Finder />
          </>
        )}
      </main>
      {!page && hash !== "register" && <footer>
        <div className="wrap">
          <div className="cta"><div><h2>Start preparing today</h2><p>Create your free account.</p></div><a className="btn" href="#register">Register</a></div>
          <div className="cols">
            <div><div className="brand"><img src="/images/enlight-gurukul-logo.png" alt="Enlight Gurukul" />Enlight Gurukul</div><p>Coaching for government exams.</p><p>Call or WhatsApp: <a href="tel:6299703904">6299703904</a>, <a href="tel:7290880644">7290880644</a></p></div>
            {GROUPS.map((g) => <div key={g.title}><h3>{g.title}</h3>{g.items.map((x) => <a key={x} href={"#" + slug(x)}>{x}</a>)}</div>)}
          </div>
          <p className="fine">© 2026 Enlight Gurukul. A private coaching platform, not affiliated with any government body.</p>
        </div>
      </footer>}
    </>
  );
}

const CSS = `
*{box-sizing:border-box;margin:0}
body{background:#fff;color:#111;font:16px/1.6 Manrope,system-ui,sans-serif;color-scheme:light}
a{color:inherit;text-decoration:none}
h1{font-size:clamp(1.5rem,4.5vw,3rem);line-height:1.15;margin-bottom:20px}
h2{font-size:1.6rem;line-height:1.2;margin-bottom:16px}h3{font-size:1.05rem}
p{color:#666}
.wrap{max-width:1100px;margin:auto;padding-inline:20px}
header{position:sticky;top:env(safe-area-inset-top,0px);background:#fff;border-bottom:1px solid #eee;z-index:5}
nav{display:flex;align-items:center;gap:16px;min-height:68px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;margin-right:auto}
.brand img{width:50px;height:50px;object-fit:contain;border-radius:10px;background:#fff}
.nav-categories{display:flex;align-items:center;gap:7px}.nav-group,.mobile-menu{position:relative}.nav-trigger,.mobile-menu>summary{display:flex;align-items:center;gap:7px;padding:10px 11px;border:0;border-radius:8px;background:transparent;cursor:pointer;list-style:none;color:#33343b;font:650 .88rem Manrope,system-ui,sans-serif;white-space:nowrap}.mobile-menu>summary::-webkit-details-marker{display:none}.nav-trigger:hover,.nav-group.is-open>.nav-trigger,.nav-group:focus-within>.nav-trigger,.mobile-menu>summary:hover{background:#fff6cc;color:#111}.nav-trigger svg,.mobile-menu>summary svg{color:#171717}.nav-dropdown{position:absolute;z-index:10;top:100%;left:0;display:none;width:238px;max-height:65vh;overflow:auto;padding:13px;background:#fff;border:1px solid #eee;border-radius:13px;box-shadow:0 14px 36px #1d1a211b}.nav-group:hover>.nav-dropdown,.nav-group:focus-within>.nav-dropdown,.nav-group.is-open>.nav-dropdown{display:grid}.nav-dropdown>strong{padding:5px 9px 9px;color:#93939a;font-size:.72rem;text-transform:uppercase;letter-spacing:.08em}.nav-dropdown>a{display:flex;justify-content:space-between;align-items:center;padding:9px;border-radius:7px;font-size:.86rem}.nav-dropdown>a:hover{background:#fff6cc;color:#111}.mobile-menu{display:none}.mobile-dropdown{position:absolute;z-index:10;top:calc(100% + 8px);right:0;display:grid;grid-template-columns:1fr 1fr;gap:14px;width:min(560px,calc(100vw - 30px));max-height:72vh;overflow:auto;padding:18px;background:#fff;border:1px solid #eee;border-radius:15px;box-shadow:0 16px 40px #1d1a211e}.mobile-dropdown section{padding:2px 6px}.mobile-dropdown h3{margin:0 0 7px;color:#171717;font-size:.84rem}.mobile-dropdown a{display:block;padding:5px 0;color:#4b4c54;font-size:.82rem}.mobile-dropdown a:hover{color:#171717}
.mobile-toggle{display:none}.mobile-drawer{position:fixed;z-index:100;inset:0;display:flex;flex-direction:column;background:#fff;color:#161a1d;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.drawer-head{height:56px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 10px;border-bottom:1px solid #e5e5e5}.drawer-brand{display:flex;align-items:center}.drawer-brand img{width:34px;height:34px;object-fit:contain}.drawer-close{display:grid;place-items:center;width:40px;height:40px;border:0;background:transparent;cursor:pointer}.mobile-drawer>.drawer-links{display:block;flex:1;width:100%;min-height:0;overflow-y:auto;gap:0;padding:0}.drawer-row{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:45px;padding:0 10px;border:0;border-bottom:1px solid #e5e5e5;background:#fff;color:#161a1d;text-align:left;font:500 14px Manrope,system-ui,sans-serif}.drawer-submenu{display:grid;background:#f8f8f8}.drawer-submenu>a{padding:10px 20px;border-bottom:1px solid #e9e9e9;font-size:13px}.drawer-login{position:absolute;bottom:calc(10px + env(safe-area-inset-bottom,0px));left:10px;right:10px;display:grid;place-items:center;min-height:38px;border:1px solid #ffd633;border-radius:5px;background:#ffd633;color:#171717;font-size:12px;font-weight:700}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#ffd633;color:#171717;border:1px solid #ffd633;border-radius:99px;padding:9px 18px;font:700 .9rem Manrope,system-ui,sans-serif;cursor:pointer;transition:background .18s,border-color .18s,transform .18s}.btn:hover{background:#f0c51a;border-color:#f0c51a;transform:translateY(-1px)}
.alt{background:#fff;color:#111;border-color:#ddd}
section{padding-block:32px}
.slider{position:relative;max-width:760px;margin:auto;overflow:hidden;border-radius:18px;background:#111}.track{display:flex;transition:transform .5s}
.slide{position:relative;flex:0 0 100%;display:block;aspect-ratio:16/9;overflow:hidden;background:#111}
.slide-image{display:block;width:100%;height:100%;object-fit:contain}
.products{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:20px}.product-image{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;background:#111}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.art{display:flex;align-items:center;justify-content:center;width:100%;height:150px}.art.big{width:260px;height:240px;border-radius:20px;flex:none}
.dots{display:flex;justify-content:center;gap:8px;margin-top:12px}
.dots button{width:10px;height:10px;border:0;border-radius:9px;background:#ddd;cursor:pointer}.dots button[aria-current=true]{width:26px;background:#111}
.head,.row{display:flex;justify-content:space-between;align-items:center;gap:12px}.head a{font-weight:700;color:#2451d6}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:20px}
.grid.small{grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr))}
.card{border:1px solid #eee;border-radius:20px;overflow:hidden;transition:box-shadow .2s}.card:hover{box-shadow:0 10px 30px #0000000f}
.body{padding:18px}
.line{display:flex;align-items:center;gap:14px;padding:12px}.line .art{width:64px;height:64px;border-radius:14px}
.finder .art{width:56px;height:56px;border-radius:14px;margin-bottom:12px}
input{display:block;width:100%;font:inherit;padding:13px 20px;border:1px solid #ddd;border-radius:99px;margin-bottom:16px;background:#fff;color:#111}
.item{display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid #f0f0f0}.item:hover{color:#2451d6}
.reg{max-width:525px;margin:32px auto}.reg h2{font-size:2rem;line-height:1.2;margin-bottom:18px;font-weight:700;letter-spacing:-.035em}.reg input{min-height:66px;padding:16px 24px;margin-bottom:18px;border-color:#d9dfea;border-radius:999px;background:#e8f0ff;font-size:1rem}.reg input:focus{background:#f1f5ff;border-color:#9db8f0}.reg .btn{width:100%;min-height:48px;margin-bottom:10px}
.page-section{min-height:calc(100vh - 68px);padding-block:28px}.related-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px;max-width:700px}.related-links>a{display:flex;align-items:center;gap:12px;min-height:62px;padding:16px;border:1px solid #e9e9e9;border-radius:13px;background:#fff;color:#222;transition:background .18s,border-color .18s}.related-links>a:hover{background:#fff9df;border-color:#f0d25d}.related-links>a strong{flex:1;font-size:.94rem}.related-links>a>svg{color:#272727}.empty{padding-top:10px}.empty p{font-size:.9rem}
footer{background:#f7f8fa;margin-top:48px;padding-block:40px}
.cta{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;background:#eef3ff;border-radius:24px;padding:28px;margin-bottom:40px}.cta h2{margin:0}
.cols{display:grid;grid-template-columns:2fr repeat(4,1fr);gap:24px}
.cols h3{margin-bottom:8px}.cols>div>a{display:block;color:#666;padding:4px 0}.cols .brand{margin-bottom:8px}
.fine{border-top:1px solid #e6e8ec;margin-top:28px;padding-top:20px;font-size:.85rem}
:focus-visible{outline:3px solid #e95431;outline-offset:2px}
@media(max-width:860px){nav.wrap{width:100%;min-height:56px;gap:12px;padding-inline:14px}.mobile-toggle{display:grid;place-items:center;width:28px;height:38px;padding:0;border:0;background:transparent;color:#161a1d;cursor:pointer}.brand{margin-right:auto}.brand span{display:none}.brand img{width:36px;height:36px}.nav-categories{display:none}.desktop-register{display:inline-flex;min-height:32px;padding:0 12px;border-radius:5px;background:#ffd633;border-color:#ffd633;color:#171717;font-size:12px}.desktop-register:hover{background:#f0c51a;border-color:#f0c51a}.cols{grid-template-columns:1fr 1fr}.cols>div:first-child{grid-column:1/-1}}
@media(max-width:600px){.slider{border-radius:13px}}
.auth-surface{min-height:calc(100svh - 68px);display:grid;place-items:center;margin-inline:-20px;padding:38px 20px;background-color:#fff;background-image:linear-gradient(#f1f1f2 1px,transparent 1px),linear-gradient(90deg,#f1f1f2 1px,transparent 1px);background-size:60px 60px}
.auth-card{width:min(100%,525px);padding:42px 40px 35px;border:1px solid #e6e6e8;border-radius:27px;background:#fff;box-shadow:0 24px 64px #17171d0c}
.auth-heading{text-align:center;margin-bottom:30px}.auth-heading h1{margin:0;font-size:clamp(25px,4vw,34px);letter-spacing:-1.2px;line-height:1.2}.auth-heading p{margin:9px 0 0;color:#83838b;font-size:14px;line-height:1.5}
.google-button{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:58px;padding:0 18px;border:1px solid #dedee2;border-radius:15px;background:#fff;color:#202127;font:650 15px Manrope,system-ui,sans-serif;cursor:pointer;transition:background .16s,border-color .16s}.google-button:hover:not(:disabled){background:#fafafa;border-color:#bdbdc3}.google-button:disabled{opacity:.7;cursor:wait}
.auth-divider{display:flex;align-items:center;gap:14px;margin:21px 0;color:#92929a;font-size:13px}.auth-divider:before,.auth-divider:after{content:"";height:1px;flex:1;background:#eeeeef}
.auth-label{display:block;margin:0 0 7px;color:#34353d;font-size:13px;font-weight:650}.auth-field{position:relative;margin-bottom:16px}.auth-field>svg{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:#85858e}.auth-field input{height:58px;margin:0;padding:0 16px 0 46px;border:1px solid #dedee2;border-radius:14px;background:#fff;font:500 15px Manrope,system-ui,sans-serif;box-shadow:none}.auth-field input:focus{outline:0;border-color:#c9a900;box-shadow:0 0 0 3px #ffd6332c}.auth-field input::placeholder{color:#9a9aa2}.auth-select{width:100%;height:58px;margin:0 0 16px;padding:0 15px;border:1px solid #dedee2;border-radius:14px;background:#fff;color:#31323a;font:500 14px Manrope,system-ui,sans-serif}
.auth-submit{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;padding:0 18px;border:1px solid #191b1f;border-radius:14px;background:#191b1f;color:#fff;font:700 15px Manrope,system-ui,sans-serif;cursor:pointer;transition:background .16s,transform .16s}.auth-submit:hover:not(:disabled){background:#303238;transform:translateY(-1px)}.auth-submit:disabled{opacity:.62;cursor:wait}.auth-submit-link{margin-top:18px}.auth-spinner{flex:none;animation:auth-spin .8s linear infinite}@keyframes auth-spin{to{transform:rotate(360deg)}}
.auth-switch{margin:25px 0 0;text-align:center;color:#767780;font-size:14px}.auth-switch button,.auth-link,.auth-utility button{padding:0;border:0;background:none;color:#1d1e23;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}.auth-switch button:hover,.auth-link:hover,.auth-utility button:hover{color:#9a7b00}.auth-link{display:block;margin:14px auto 0;font-weight:650}.auth-forgot{margin-top:16px}.auth-utility{display:flex;justify-content:space-between;gap:12px;margin-top:14px}.auth-utility button{color:#62636c;font-size:12px;font-weight:600}.auth-utility button:disabled{color:#a1a1a8;cursor:default}.auth-message{margin:18px 0 0;padding:11px 13px;border-radius:11px;font-size:13px;line-height:1.5}.auth-message.error{background:#fff0ef;color:#a52e27}.auth-message.success{background:#eff8f1;color:#256c3a}.auth-success{display:grid;justify-items:center;padding:5px 0 0;text-align:center;color:#2a8a4b}.auth-success p{margin:13px 0 0;color:#44454d}
@media(max-width:600px){.auth-surface{min-height:calc(100svh - 56px);margin-inline:-20px;padding:22px 14px;background-size:48px 48px}.auth-card{padding:32px 23px 27px;border-radius:22px}.auth-heading{margin-bottom:24px}.auth-heading h1{font-size:27px}.auth-heading p{font-size:13px}.google-button{min-height:54px;font-size:14px}.auth-field input,.auth-select{height:54px}.auth-submit{min-height:53px}}
/* Registration refinements: stronger brand color, readable text and compact steps. */
.auth-surface{background-color:#faf9f6;background-image:radial-gradient(ellipse at 50% 0%,#fff6e0 0,transparent 48%),linear-gradient(#e9e7e1 1px,transparent 1px),linear-gradient(90deg,#e9e7e1 1px,transparent 1px);background-size:auto,58px 58px,58px 58px;color:#202631}
.auth-card{width:min(100%,500px);padding:34px 38px 31px;border-color:#e7e4dc;border-radius:22px;box-shadow:0 24px 65px #20263112}
.auth-brand{display:flex;align-items:center;gap:11px}.auth-brand img{width:39px;height:39px;object-fit:contain;border-radius:50%}.auth-brand>span{display:grid;gap:2px}.auth-brand strong{color:#202631;font-size:12px;letter-spacing:.055em}.auth-brand small{color:#737b89;font-size:9px;letter-spacing:.12em}
.auth-progress{display:flex;align-items:center;justify-content:space-between;gap:15px;margin:26px 0 24px}.auth-progress>span{color:#707887;font-size:9px;font-weight:800;letter-spacing:.12em;white-space:nowrap}.auth-progress>div{display:flex;flex:1;gap:5px;max-width:170px}.auth-progress i{height:4px;flex:1;border-radius:4px;background:#e7e6e2}.auth-progress i.active{background:#e95431}
.auth-heading{margin-bottom:24px;text-align:left}.auth-heading h1{color:#202631;font-size:clamp(27px,4vw,32px);letter-spacing:-1.1px}.auth-heading p{color:#626c7a;font-size:13px}
.google-button{min-height:55px;border-color:#dadde2;border-radius:12px;color:#202631;font-size:14px;font-weight:700}.google-button:hover:not(:disabled){border-color:#b7bdc7;background:#fbfbfc}.google-mark{width:20px;height:20px;flex:none}
.auth-divider{margin:18px 0;color:#7c8290}.auth-label{color:#343e4d;font-weight:700}.auth-field>svg{color:#768191}.auth-field input,.auth-select{border-color:#d9dde3;color:#222b38}.auth-field input:focus{border-color:#e95431;box-shadow:0 0 0 3px #e9543121}.auth-field input::placeholder{color:#8a929e}
.auth-submit{min-height:54px;border-color:#202631;border-radius:12px;background:#202631;color:#fff;font-weight:750}.auth-submit:hover:not(:disabled){border-color:#e95431;background:#d94d2d}.auth-switch{color:#697281}.auth-switch button,.auth-link{color:#d94d2d}.auth-switch button:hover,.auth-link:hover,.auth-utility button:hover{color:#a83219}.auth-utility button{color:#586273}.email-link-panel{text-align:center}.email-link-icon{display:grid;place-items:center;width:54px;height:54px;margin:2px auto 13px;border-radius:16px;background:#fff2de;color:#cb5a2f}.email-link-tip{max-width:290px;margin:0 auto 14px;color:#5f6978;font-size:13px}.auth-message{font-weight:550}.auth-message.error{background:#fff0ed;color:#a63320}.auth-message.success{background:#edf7ef;color:#236b3b}.auth-success{color:#2e8b57}.auth-success p{color:#354052}.auth-setup-note{margin:18px 0 0;padding-top:14px;border-top:1px solid #edeae4;color:#707887;font-size:11px;text-align:center}.auth-setup-note strong{color:#414b59}
@media(max-width:600px){.auth-surface{padding:19px 12px;background-size:auto,48px 48px,48px 48px}.auth-card{padding:27px 22px 24px;border-radius:18px}.auth-progress{margin:21px 0 20px}.auth-heading{margin-bottom:21px}.auth-heading h1{font-size:27px}}
@media(prefers-reduced-motion:reduce){.track{transition:none}}
`;
