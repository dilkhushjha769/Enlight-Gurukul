"use client";
import { FormEvent, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, Timestamp } from "firebase/firestore";
import QRCode from "qrcode";
import { createFirebaseClient } from "../lib/firebase/client";

const UPI = process.env.NEXT_PUBLIC_UPI_ID;
type Pay = { status: string; utr: string; amount: number; createdAt?: Timestamp };

export default function Payment() {
  const [user, setUser] = useState<User | null>(null);
  const [pay, setPay] = useState<Pay | null>(null);
  const [qr, setQr] = useState("");
  const [utr, setUtr] = useState("");
  const [msg, setMsg] = useState("");
  const link = `upi://pay?pa=${encodeURIComponent(UPI ?? "")}&pn=Enlight%20Gurukul&am=399&cu=INR&tn=Navy%20MR%20batch`;

  async function load(u: User) {
    const s = await getDoc(doc(createFirebaseClient()!.db, "payments", u.uid + "_navy-mr"));
    setPay(s.exists() ? (s.data() as Pay) : null);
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
      await setDoc(doc(createFirebaseClient()!.db, "payments", user!.uid + "_navy-mr"), { uid: user!.uid, email: user!.email, amount: 399, utr, status: "pending", createdAt: serverTimestamp() });
      await load(user!);
    } catch { setMsg("Could not submit. Please call us with your transaction number."); }
  }

  return (
    <article className="page paybox enter"><h1>Navy MR batch payment</h1>
      {!user ? <><p>Sign in before you pay.</p><a className="btn" href="#register">Sign in</a></>
      : pay?.status === "approved" ? <div className="receipt"><img src="/images/enlight-gurukul-logo.png" alt="Enlight Gurukul" width={64} />
          <h2>Payment receipt</h2>
          <dl>{[["Student", user.email], ["Batch", "Foundation Batch: Navy MR"], ["Amount", "₹" + pay.amount], ["UPI reference", pay.utr], ["Submitted on", pay.createdAt?.toDate().toLocaleDateString("en-IN")]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <button className="btn" onClick={() => print()}>Print or save receipt</button></div>
      : pay ? <p>{pay.status === "pending" ? `We received your reference ${pay.utr}. Your receipt appears here once we confirm the payment.` : "We could not confirm this payment. Please call 6299703904."}</p>
      : !UPI ? <p>Online payment is not set up yet. Call <a className="text" href="tel:6299703904">6299703904</a> to enrol.</p>
      : <><p>Scan with any UPI app and pay <strong>₹399</strong>.</p>
          {qr && <img className="qr" src={qr} alt="UPI QR code for ₹399" />}
          <p><a className="btn alt" href={link}>Open UPI app</a></p>
          <form onSubmit={submit}><label>12-digit UPI reference (UTR)<input required inputMode="numeric" pattern="[0-9]{12}" maxLength={12} value={utr} onChange={(e) => setUtr(e.target.value)} /></label><button className="btn full">I have paid</button></form></>}
      {msg && <p className="msg" role="alert">{msg}</p>}
    </article>
  );
}
