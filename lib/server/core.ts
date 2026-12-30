import { createHmac, timingSafeEqual } from "crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { ITEMS } from "../items";

export function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name}`);
  return v;
}
function admin() {
  return getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(env("FIREBASE_SERVICE_ACCOUNT"))) });
}
export async function userId(req: Request): Promise<string | null> {
  const match = req.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  if (!token) return null;
  const auth = getAuth(admin());
  try { return (await auth.verifyIdToken(token)).uid; } catch { return null; }
}
export async function razorpay(path: string, body?: object) {
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      authorization: "Basic " + Buffer.from(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`).toString("base64"),
      "content-type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay ${res.status}: ${await res.text()}`);
  return res.json();
}
export function validSignature(payload: string, signature: string, secret: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
export function isValidPaidOrder(order: { currency?: unknown; amount?: unknown; notes?: { productId?: unknown } }): boolean {
  const productId = order.notes?.productId;
  if (typeof productId !== "string" || !Object.hasOwn(ITEMS, productId)) return false;
  return order.currency === "INR" && order.amount === ITEMS[productId].price * 100;
}
const paymentDoc = (uid: string, item: string) => getFirestore(admin()).doc(`payments/${uid}_${item}`);

export async function paymentStatus(uid: string, item: string): Promise<string | undefined> {
  return (await paymentDoc(uid, item).get()).data()?.status;
}
// Writes the same record the receipt, profile and download rules already read.
export async function grant(uid: string, item: string, paymentId: string, paise: number) {
  const ref = paymentDoc(uid, item);
  const db = getFirestore(admin());
  let email: string | undefined;
  await db.runTransaction(async (t) => {
    if ((await t.get(ref)).data()?.status === "approved") return;
    if (email === undefined) {
      email = (await getAuth(admin()).getUser(uid)).email ?? "";
    }
    t.set(ref, { uid, email, amount: paise / 100, utr: paymentId, status: "approved", createdAt: FieldValue.serverTimestamp() });
  });
}
