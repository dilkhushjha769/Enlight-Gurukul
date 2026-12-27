"use client";
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { createFirebaseClient } from "../lib/firebase/client";

export default function Profile({ onSignOut }: { onSignOut: () => void }) {
  const [d, setD] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const fb = createFirebaseClient();
  const user = fb?.auth.currentUser;
  useEffect(() => {
    if (!fb || !user) return;
    getDoc(doc(fb.db, "users", user.uid)).then((s) => setD((s.data() ?? {}) as Record<string, string>)).catch(() => {});
    getDoc(doc(fb.db, "payments", user.uid + "_navy-mr")).then((s) => setStatus(s.data()?.status ?? "")).catch(() => {});
  }, [user?.uid]);
  if (!fb || !user) return null;
  const rows = [["Name", d.fullName], ["Email", user.email], ["Mobile", d.phone], ["Class or exam", d.classLevel], ["Signed in with", user.providerData.some((p) => p.providerId === "google.com") ? "Google" : "Email"]];
  return (
    <>
      <div className="avatar" aria-hidden="true">{(d.fullName || user.email || "?")[0].toUpperCase()}</div>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || "Not added"}</dd></div>)}</dl>
      <h3>My purchases</h3>
      <p><a className="text" href="#pay-maths-ebook">Coast Guard Maths E-Book</a></p>
      <p>{status === "approved" ? "Foundation Batch: Navy MR, enrolled" : status ? "Foundation Batch: Navy MR, payment under review" : "You have not joined a batch yet."}</p>
      <a className="btn full" href="#pay">{status ? "View payment and receipt" : "Join Navy MR batch, ₹399"}</a>
      <button className="text" onClick={async () => { await signOut(fb.auth); onSignOut(); }}>Sign out</button>
    </>
  );
}
