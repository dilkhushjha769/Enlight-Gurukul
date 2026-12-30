"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, Timestamp } from "firebase/firestore";
import { createFirebaseClient } from "../lib/firebase/client";
import { ITEMS } from "../lib/items";
import { buy } from "../lib/pay";

type Pay = { status: string; utr: string; amount: number; createdAt?: Timestamp };

export default function Payment({ id }: { id: string }) {
  const key = Object.hasOwn(ITEMS, id) ? id : "navy-mr";
  const item = ITEMS[key];
  const [file, setFile] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [pay, setPay] = useState<Pay | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(false);

  async function load(u: User, itemKey: string) {
    const s = await getDoc(doc(createFirebaseClient()!.db, "payments", u.uid + "_" + itemKey));
    const data = s.exists() ? (s.data() as Pay) : null;
    setPay(data);
    if (data?.status === "approved") {
      const d = await getDoc(doc(createFirebaseClient()!.db, "downloads", itemKey));
      const url = String(d.data()?.url ?? "");
      setFile(url.startsWith("https://") ? url : "");
    } else {
      setFile("");
    }
  }

  useEffect(() => {
    setPay(null);
    setFile("");
    setMsg("");
    setPending(false);
    const fb = createFirebaseClient();
    if (!fb) return;
    return onAuthStateChanged(fb.auth, (u) => {
      setUser(u);
      if (u) load(u, key).catch(() => setMsg("Could not load your payment. Please try again."));
    });
  }, [key]);

  async function payNow() {
    if (!user) return;
    setBusy(true);
    setMsg("");
    try {
      const result = await buy(user, key);
      setMsg(result.message);
      setPending(result.pending);
      await load(user, key);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Payment failed. If money was deducted, call us.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="page paybox enter"><h1>{item.name}</h1>
      {!user ? <><p>Sign in before you pay.</p><a className="btn" href="#register">Sign in</a></>
      : pay?.status === "approved" ? <div className="receipt"><img src="/images/enlight-gurukul-logo.png" alt="Enlight Gurukul" width={64} />
          <h2>Payment receipt</h2>
          <dl>{[["Student", user.email], ["Item", item.name], ["Amount", "₹" + pay.amount], ["Payment reference", pay.utr], ["Submitted on", pay.createdAt?.toDate().toLocaleDateString("en-IN")]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {file && <a className="btn" href={file} target="_blank" rel="noopener noreferrer">Download</a>} <button className="btn alt" onClick={() => print()}>Print or save receipt</button></div>
      : pay ? <p>{pay.status === "pending" ? `We received your reference ${pay.utr}. Your receipt appears here once we confirm the payment.` : "We could not confirm this payment. Please call 6299703904."}</p>
      : pending ? <p>We received your payment confirmation. Your receipt will appear here shortly—please refresh in a minute.</p>
      : <><p>Pay <strong>₹{item.price}</strong> by UPI, card or net banking.</p>
          <button className="btn full" disabled={busy} onClick={() => void payNow()}>{busy ? "Please wait…" : "Pay with Razorpay"}</button></>}
      {msg && <p className="msg" role="alert">{msg}</p>}
    </article>
  );
}
