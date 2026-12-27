"use client";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { Anchor, Banknote, Building2, Landmark, ScrollText, Shield, TrainFront } from "lucide-react";
import { createFirebaseClient } from "../lib/firebase/client";

// Firestore documents batches/{id} and exams/{id} override these defaults.
export const EXAMS = [
  { id: "ssc", name: "SSC", full: "Staff Selection Commission", url: "https://ssc.gov.in", Icon: ScrollText },
  { id: "railway", name: "Railway", full: "Indian Railways recruitment", url: "https://indianrailways.gov.in", Icon: TrainFront },
  { id: "ibps", name: "IBPS", full: "Institute of Banking Personnel Selection", url: "https://www.ibps.in", Icon: Banknote },
  { id: "ppsc", name: "Punjab PSC", full: "Punjab Public Service Commission", url: "https://ppsc.gov.in", Icon: Building2 },
  { id: "psssb", name: "PSSSB", full: "Punjab Subordinate Services Selection Board", url: "https://sssb.punjab.gov.in", Icon: Shield },
  { id: "upsc", name: "UPSC", full: "Union Public Service Commission", url: "https://upsc.gov.in", Icon: Landmark },
  { id: "navy", name: "Indian Navy", full: "Navy MR and SSR entry", url: "https://www.joinindiannavy.gov.in", Icon: Anchor },
];

function useRecord(collection: string, id: string) {
  const [data, setData] = useState<Record<string, string>>({});
  useEffect(() => {
    setData({});
    const fb = createFirebaseClient();
    let live = true;
    if (fb) getDoc(doc(fb.db, collection, id)).then((s) => { if (live && s.exists()) setData(s.data() as Record<string, string>); }).catch(() => {});
    return () => { live = false; };
  }, [collection, id]);
  return data;
}

export const ExamGrid = () => (
  <ul className="exams">{EXAMS.map(({ id, name, Icon }) => <li key={id}><a href={"#exam-" + id}><span><Icon size={28} aria-hidden="true" /></span>{name}</a></li>)}</ul>
);

export function Exam({ id }: { id: string }) {
  const exam = EXAMS.find((e) => e.id === id);
  const d = useRecord("exams", id);
  if (!exam) return <p>Exam not found. <a className="text" href="#results">See all exams</a></p>;
  const rows = [["Notification", "notification"], ["Application dates", "applyDates"], ["Exam date", "examDate"], ["Admit card", "admitCard"], ["Result", "result"], ["Eligibility", "eligibility"]];
  return (
    <article className="page enter"><a href="#home">Back to home</a>
      <h1><exam.Icon size={34} aria-hidden="true" /> {exam.name}</h1><p>{exam.full}</p>
      <dl>{rows.map(([label, key]) => <div key={key}><dt>{label}</dt><dd>{d[key] || "Check the official website"}</dd></div>)}</dl>
      <a className="btn" href={exam.url} target="_blank" rel="noopener noreferrer">Open official website</a>
    </article>
  );
}

export function Batch() {
  const d = useRecord("batches", "navy-mr");
  const rows = [["Lectures", d.lectures], ["Notes", d.notes], ["Tests", d.tests], ["Mentorship", d.mentorship], ["Subjects", d.subjects], ["Teachers", d.teachers], ["Schedule", d.schedule], ["Validity", d.validity]];
  return (
    <article className="page enter"><a href="#paid-batches">All batches</a>
      <h1>Foundation Batch: Navy MR</h1>
      <div className="detail">
        <div><img src="/images/navy-foundation-batch.png" alt="" /><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || (["Lectures", "Notes", "Tests", "Mentorship"].includes(k!) ? "Included" : "To be announced")}</dd></div>)}</dl></div>
        <aside><strong>₹399</strong><a className="btn full" href="#register">Sign in to enrol</a><p>Or call <a href="tel:6299703904">6299703904</a></p></aside>
      </div>
    </article>
  );
}
