"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { BookOpen, ChevronDown, ClipboardCheck, GraduationCap, Home as HomeIcon, Landmark, Menu, Trophy, User, X } from "lucide-react";
import { Batch, Exam, ExamGrid } from "../components/Details";
import Payment from "../components/Payment";
import Auth from "../components/Auth";
import { createFirebaseClient } from "../lib/firebase/client";

const GROUPS = [
  { title: "Learn", items: ["Paid Batches", "Free Batches", "Live", "E-Books", "Store"] },
  { title: "Practise", items: ["Test Series", "Weekly Test", "PYQ"] },
  { title: "Exam updates", items: ["Results", "Job Update", "Current Affairs", "Syllabus"] },
  { title: "Free material", items: ["YouTube PDF", "Links", "Post"] },
];
const PAGES = GROUPS.flatMap((g) => g.items);
const slug = (t: string) => t.toLowerCase().replace(/ /g, "-");

const QUICK = [["Batches", "paid-batches", GraduationCap], ["E-Books", "e-books", BookOpen], ["Tests", "weekly-test", ClipboardCheck], ["Exams", "results", Landmark], ["Updates", "job-update", Trophy]] as const;
const TABS = [["Home", "home", HomeIcon], ["Batches", "paid-batches", GraduationCap], ["Tests", "weekly-test", ClipboardCheck], ["Exams", "results", Landmark], ["Account", "register", User]] as const;

const PRODUCTS = {
  "Paid Batches": [{ name: "Foundation Batch: Navy MR", note: "Lectures, notes, tests and mentorship", price: "₹399", image: "/images/navy-foundation-batch.png", cta: "View details", to: "#batch-navy-mr" }],
  "E-Books": [
    { name: "Maths E-Book: Coast Guard", note: "Hindi and English, 1 year access", price: "₹49", image: "/images/coast-guard-maths-ebook.png", cta: "Buy e-book", to: "#pay-maths-ebook" },
    { name: "Coast Guard Complete E-Book 2026", note: "Maths, GK, Reasoning, Science, English", price: "Price on request", image: "/images/coast-guard-ebook-2026.png", cta: "Ask to buy", to: "tel:6299703904" },
  ],
};
const Products = ({ list }: { list: (typeof PRODUCTS)["E-Books"] }) => (
  <div className="grid">{list.map((p) => (
    <article className="card" key={p.name}>
      <img src={p.image} alt="" loading="lazy" />
      <div className="card-body"><h3>{p.name}</h3><p>{p.note}</p>
        <div className="row"><strong>{p.price}</strong><a className="btn" href={p.to}>{p.cta}</a></div></div>
    </article>))}</div>
);
const QUIZ = [{ q: "What is 15% of 240?", o: ["32", "36", "40"], a: 1 }, { q: "Which article abolishes untouchability?", o: ["Article 17", "Article 14", "Article 21"], a: 0 }];
function Quiz() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const q = QUIZ[n];
  return (
    <div className="quiz"><h3>{q.q}</h3>
      {q.o.map((o, i) => <button key={o} className={"option" + (pick !== null && i === q.a ? " right" : pick === i ? " wrong" : "")} onClick={() => setPick(i)} disabled={pick !== null}>{o}</button>)}
      <p role="status">{pick === null ? "" : pick === q.a ? "Correct." : `Incorrect. The answer is ${q.o[q.a]}.`}</p>
      <button className="btn" onClick={() => { setN((n + 1) % QUIZ.length); setPick(null); }}>Next question</button>
    </div>
  );
}

function Page({ title }: { title: string }) {
  return (
    <section className="page"><a href="#home">Back to home</a><h1>{title}</h1>
      {title === "Paid Batches" || title === "E-Books" ? <Products list={PRODUCTS[title]} />
        : ["Results", "Job Update", "Links"].includes(title) ? <ExamGrid />
        : title === "Weekly Test" ? <Quiz />
        : title === "Test Series" ? <p><a className="btn" href="#weekly-test">Take the weekly test</a> <a className="btn alt" href="#pyq">Previous year questions</a></p>
        : <p>Nothing here yet. <a className="text" href="#e-books">Browse e-books</a> while we add {title}.</p>}
    </section>
  );
}

export default function Home() {
  const [hash, setHash] = useState("");
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const read = () => {
      setHash(location.hash.slice(1) || (new URLSearchParams(location.search).get("mode") === "signIn" ? "register" : ""));
      setMenu(false); setOpen(""); scrollTo(0, 0);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setOpen(""); } };
    read(); addEventListener("hashchange", read); addEventListener("keydown", esc);
    const fb = createFirebaseClient();
    const stop = fb ? onAuthStateChanged(fb.auth, (u) => setSignedIn(!!u)) : undefined;
    return () => { removeEventListener("hashchange", read); removeEventListener("keydown", esc); stop?.(); };
  }, []);

  const page = PAGES.find((p) => slug(p) === hash);
  return (
    <>
      <header><div className="wrap bar">
        <a className="brand" href="#home"><img src="/images/enlight-gurukul-logo.png" alt="Enlight Gurukul" /><span>Enlight Gurukul</span></a>
        <nav id="menu" aria-label="Main" className={menu ? "open" : ""}>
          {GROUPS.map((g) => (
            <div className="group" key={g.title} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(""); }}>
              <button aria-expanded={open === g.title} onClick={() => setOpen(open === g.title ? "" : g.title)}>{g.title}<ChevronDown size={16} /></button>
              <div className={"drop" + (open === g.title ? " show" : "")}>{g.items.map((i) => <a key={i} href={"#" + slug(i)} aria-current={hash === slug(i) ? "page" : undefined} onClick={() => { setMenu(false); setOpen(""); }}>{i}</a>)}</div>
            </div>))}
        </nav>
        <a className="btn" href="#register">{signedIn ? "My account" : "Sign in"}</a>
        <button className="burger" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      </div></header>

      <main>
        {hash === "pay" || hash.startsWith("pay-") ? <div className="wrap"><Payment key={hash} id={hash.slice(4) || "navy-mr"} /></div> : hash === "register" ? <Auth /> : hash === "batch-navy-mr" ? <div className="wrap"><Batch /></div> : hash.startsWith("exam-") ? <div className="wrap"><Exam key={hash} id={hash.slice(5)} /></div> : page ? <div className="wrap"><Page title={page} /></div> : <>
          <div className="hero"><div className="wrap hero-in">
            <div><h1>Prepare for Navy, Coast Guard and government exams</h1>
              <p>Batches, e-books and weekly tests from Enlight Gurukul.</p>
              <a className="btn" href="#paid-batches">See batches</a> <a className="btn ghost" href="#weekly-test">Try a free test</a></div>
            <a href="#paid-batches"><img src="/images/navy-foundation-batch.png" alt="Foundation batch for Navy MR at ₹399" /></a>
          </div></div>
          <div className="wrap">
            <ul className="quick">{QUICK.map(([label, to, Icon]) => <li key={label}><a href={"#" + to}><span><Icon size={22} aria-hidden="true" /></span>{label}</a></li>)}</ul>
            {(["Paid Batches", "E-Books"] as const).map((t) => <section key={t}><h2>{t}</h2><Products list={PRODUCTS[t]} /></section>)}
            <section><h2>Exam results</h2><ExamGrid /></section>
          </div>
        </>}
      </main>

      <nav className="tabs" aria-label="Quick">{TABS.map(([label, to, Icon]) => <a key={label} href={"#" + to} aria-current={(hash || "home") === to ? "page" : undefined}><Icon size={22} aria-hidden="true" />{label}</a>)}</nav>

      <footer><div className="wrap">
        <a className="brand" href="#home"><img src="/images/enlight-gurukul-logo.png" alt="" />Enlight Gurukul</a>
        <p>Coaching for Navy, Coast Guard and government exams.</p>
        <div className="contact"><a className="btn" href="tel:6299703904">Call 6299703904</a><a className="btn ghost" href="https://wa.me/917290880644" target="_blank" rel="noopener noreferrer">WhatsApp 7290880644</a></div>
        <div className="cols">{GROUPS.map((g) => <div key={g.title}><h3>{g.title}</h3>{g.items.map((i) => <a key={i} href={"#" + slug(i)}>{i}</a>)}</div>)}</div>
        <p className="fine">© 2026 Enlight Gurukul. A private coaching platform, not affiliated with any government body.</p>
      </div></footer>
    </>
  );
}
