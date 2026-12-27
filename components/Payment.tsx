"use client";
import { FormEvent, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, Timestamp } from "firebase/firestore";
import QRCode from "qrcode";
import { createFirebaseClient } from "../lib/firebase/client";

const UPI = process.env.NEXT_PUBLIC_UPI_ID;
const ITEMS: Record<string, { name: string; price: number }> = {
  "navy-mr": { name: "Foundation Batch: Navy MR", price: 399 },
  "maths-ebook": { name: "Maths E-Book: Coast Guard", price: 49 },
};
type Pay = { status: string; utr: string; amount: number; createdAt?: Timestamp };

export default function Payment({ id }: { id: string }) {
  const key = Object.hasOwn(ITEMS, id) ? id : "navy-mr";
  const item = ITEMS[key];
  const [file, setFile] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [pay, setPay] = useState<Pay | null>(null);
  const [qr, setQr] = useState("");
  const [utr, setUtr] = useState("");
  const [msg, setMsg] = useState("");
  const link = `upi://pay?pa=${encodeURIComponent(UPI ?? "")}&pn=Enlight%20Gurukul&am=${item.price}&cu=INR&tn=${encodeURIComponent(item.name)}`;

  async function load(u: User) {
    const s = await getDoc(doc(createFirebaseClient()!.db, "payments", u.uid + "_" + key));
    setPay(s.exists() ? (s.data() as Pay) : null);
    if (s.data()?.status === "approved") {
      const d = await getDoc(doc(createFirebaseClient()!.db, "downloads", key));
      const url = String(d.data()?.url ?? "");
      setFile(url.startsWith("https://") ? url : "");
    }
  }
  useEffect(() => {
    if (UPI) void QRCode.toDataURL(link, { width: 480, margin: 1 }).then(setQr);
    const fb = createFirebaseClient();
    if (!fb) return;
    return onAuthStateChanged(fb.auth, (u) => { setUser(u); if (u) load(u).catch(() => setMsg("Could not load your payment. Please try again.")); });
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await setDoc(doc(createFirebaseClient()!.db, "payments", user!.uid + "_" + key), { uid: user!.uid, email: user!.email, amount: item.price, utr, status: "pending", createdAt: serverTimestamp() });
      await load(user!);
    } catch { setMsg("Could not submit. Please call us with your transaction number."); }
  }

  return (
    <article className="page paybox enter"><h1>{item.name}</h1>
      {!user ? <><p>Sign in before you pay.</p><a className="btn" href="#register">Sign in</a></>
      : pay?.status === "approved" ? <div className="receipt"><img src="/images/enlight-gurukul-logo.png" alt="Enlight Gurukul" width={64} />
          <h2>Payment receipt</h2>
          <dl>{[["Student", user.email], ["Item", item.name], ["Amount", "₹" + pay.amount], ["UPI reference", pay.utr], ["Submitted on", pay.createdAt?.toDate().toLocaleDateString("en-IN")]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {file && <a className="btn" href={file} target="_blank" rel="noopener noreferrer">Download</a>} <button className="btn alt" onClick={() => print()}>Print or save receipt</button></div>
      : pay ? <p>{pay.status === "pending" ? `We received your reference ${pay.utr}. Your receipt appears here once we confirm the payment.` : "We could not confirm this payment. Please call 6299703904."}</p>
      : !UPI ? <p>Online payment is not set up yet. Call <a className="text" href="tel:6299703904">6299703904</a> to enrol.</p>
      : <><p>Scan with any UPI app and pay <strong>₹{item.price}</strong>.</p>
          {qr && <img className="qr" src={qr} alt={`UPI QR code for ₹${item.price}`} />}
          <p><a className="btn alt" href={link}>Open UPI app</a></p>
          <form onSubmit={submit}><label>12-digit UPI reference (UTR)<input required inputMode="numeric" pattern="[0-9]{12}" maxLength={12} value={utr} onChange={(e) => setUtr(e.target.value)} /></label><button className="btn full">I have paid</button></form></>}
      {msg && <p className="msg" role="alert">{msg}</p>}
    </article>
  );
}
