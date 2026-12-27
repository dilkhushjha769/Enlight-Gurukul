"use client";
import { useEffect, useRef, useState } from "react";
import { signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { createFirebaseClient } from "../lib/firebase/client";

const CLASSES = ["Class 6–8", "Class 9–10", "Class 11–12", "College", "Competitive exams"];

export default function Profile({ onSignOut }: { onSignOut: () => void }) {
  const [d, setD] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", classLevel: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  // Image cropper state
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const fb = createFirebaseClient();
  const user = fb?.auth.currentUser;

  useEffect(() => {
    if (!fb || !user) return;
    getDoc(doc(fb.db, "users", user.uid))
      .then((s) => {
        const data = (s.data() ?? {}) as Record<string, string>;
        setD(data);
        setForm({
          fullName: data.fullName || "",
          phone: data.phone || "",
          classLevel: data.classLevel || "",
        });
      })
      .catch(() => {});
    getDoc(doc(fb.db, "payments", user.uid + "_navy-mr"))
      .then((s) => setStatus(s.data()?.status ?? ""))
      .catch(() => {});
  }, [user?.uid]);

  if (!fb || !user) return null;

  const provider = user.providerData.some((p) => p.providerId === "google.com") ? "Google" : "Email";
  const initial = (d.fullName || user.email || "?")[0].toUpperCase();
  const rows = [
    ["Mobile", d.phone],
    ["Class / Exam", d.classLevel],
    ["Sign-in", provider],
  ];

  const batchStatus =
    status === "approved"
      ? { label: "Enrolled", cls: "pw-badge--ok" }
      : status
        ? { label: "Under Review", cls: "pw-badge--warn" }
        : { label: "Not Enrolled", cls: "pw-badge--muted" };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(String(reader.result));
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const saveCroppedPhoto = async () => {
    const img = imgRef.current;
    if (!img || !cropSrc) return;
    setSaving(true);
    setMsg("");
    try {
      const size = 256;
      const stage = 220;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const baseScale = Math.max(stage / img.naturalWidth, stage / img.naturalHeight);
      const scale = baseScale * zoom;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const ratio = size / stage;
      const dx = ((stage - drawW) / 2 + offset.x) * ratio;
      const dy = ((stage - drawH) / 2 + offset.y) * ratio;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, dx, dy, drawW * ratio, drawH * ratio);

      const photoData = canvas.toDataURL("image/jpeg", 0.85);
      await setDoc(doc(fb.db, "users", user.uid), { photoData, updatedAt: serverTimestamp() }, { merge: true });
      setD((prev) => ({ ...prev, photoData }));
      setCropSrc(null);
      setMsg("Profile photo updated.");
    } catch {
      setMsg("Could not save photo. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        classLevel: form.classLevel,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(fb.db, "users", user.uid), payload, { merge: true });
      setD((prev) => ({ ...prev, ...payload, updatedAt: prev.updatedAt || "" }));
      setEditing(false);
      setMsg("Profile updated successfully.");
    } catch {
      setMsg("Could not update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pw-profile">
      <section className="pw-header" aria-label="Account summary">
        <div className="pw-hero-main">
          <div className="pw-avatar-wrap">
            {d.photoData ? (
              <img className="pw-avatar-img" src={d.photoData} alt={d.fullName || "Profile"} />
            ) : (
              <div className="pw-avatar" aria-hidden="true">{initial}</div>
            )}
            <button
              type="button"
              className="pw-avatar-btn"
              onClick={() => fileRef.current?.click()}
              title="Upload profile photo"
              aria-label="Upload profile photo"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={onFileSelect}
            />
          </div>
          <div className="pw-hero-info">
            <h2>{d.fullName || "Student"}</h2>
            <p>{user.email}</p>
            <div className="pw-tags">
              {d.classLevel && <span className="pw-tag">{d.classLevel}</span>}
              <span className="pw-tag pw-tag--soft">{provider}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          className="pw-signout"
          onClick={async () => {
            await signOut(fb.auth);
            onSignOut();
          }}
        >
          Sign out
        </button>
      </section>

      {msg && <p className="msg" role="status">{msg}</p>}

      <div className="pw-grid">
        <section className="pw-panel" aria-labelledby="pw-details-title">
          <div className="pw-panel-head">
            <h3 id="pw-details-title">Personal Details</h3>
            <button
              type="button"
              className="pw-edit-btn"
              onClick={() => {
                setEditing((v) => !v);
                setMsg("");
              }}
            >
              {editing ? "Cancel" : "Edit Profile"}
            </button>
          </div>

          {editing ? (
            <form className="pw-form" onSubmit={saveProfile}>
              <label>
                Full name
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>
              <label>
                Mobile number
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  title="10-digit Indian mobile number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label>
                Class or exam
                <select
                  required
                  value={form.classLevel}
                  onChange={(e) => setForm({ ...form, classLevel: e.target.value })}
                >
                  <option value="">Select one</option>
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <button className="btn full" disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </form>
          ) : (
            <dl className="pw-dl">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || "Not added"}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section className="pw-panel" aria-labelledby="pw-purchases-title">
          <div className="pw-panel-head">
            <h3 id="pw-purchases-title">My Purchases</h3>
          </div>

          <div className="pw-batch-card">
            <div className="pw-batch-top">
              <h4>Navy MR Complete Batch</h4>
              <span className={`pw-badge ${batchStatus.cls}`}>{batchStatus.label}</span>
            </div>
            <a className="btn full" href="#pay">
              {status ? "View receipt" : "Join batch · ₹399"}
            </a>
          </div>

          <a className="pw-ebook-card" href="#pay-maths-ebook">
            <strong>Coast Guard Maths E-Book</strong>
            <span className="pw-arrow" aria-hidden="true">→</span>
          </a>
        </section>
      </div>

      {cropSrc && (
        <div className="pw-crop-backdrop" role="dialog" aria-modal="true" aria-label="Crop profile photo">
          <div className="pw-crop-modal">
            <h3>Crop Profile Photo</h3>
            <p className="pw-crop-hint">Drag to reposition, use slider to zoom</p>
            <div
              className="pw-crop-stage"
              onPointerDown={(e) => {
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                setDrag({ x: e.clientX - offset.x, y: e.clientY - offset.y });
              }}
              onPointerMove={(e) => {
                if (!drag) return;
                setOffset({ x: e.clientX - drag.x, y: e.clientY - drag.y });
              }}
              onPointerUp={() => setDrag(null)}
            >
              <img
                ref={imgRef}
                src={cropSrc}
                alt="Crop preview"
                draggable={false}
                style={{
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                }}
              />
            </div>
            <label className="pw-zoom-label">
              Zoom
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </label>
            <div className="pw-crop-actions">
              <button type="button" className="btn alt" onClick={() => setCropSrc(null)}>
                Cancel
              </button>
              <button type="button" className="btn" disabled={saving} onClick={saveCroppedPhoto}>
                {saving ? "Saving…" : "Save Photo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
