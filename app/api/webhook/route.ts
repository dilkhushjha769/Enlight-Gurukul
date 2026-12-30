import { env, grant, isValidPaidOrder, validSignature } from "../../../lib/server/core";

export async function POST(req: Request) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-razorpay-signature") ?? "", env("RAZORPAY_WEBHOOK_SECRET")))
    return new Response("bad signature", { status: 400 });
  let event: { event?: string; payload?: { order?: { entity?: { notes?: { uid?: unknown; productId?: unknown }; amount?: unknown; currency?: unknown } }; payment?: { entity?: { id?: unknown } } } };
  try { event = JSON.parse(raw); } catch { return new Response("bad json", { status: 400 }); }
  if (event?.event === "order.paid") {
    const o = event.payload?.order?.entity;
    const paymentId = event.payload?.payment?.entity?.id;
    const uid = o?.notes?.uid;
    if (typeof uid === "string" && uid && typeof paymentId === "string" && paymentId && o && isValidPaidOrder(o)) {
      await grant(uid, o.notes!.productId as string, paymentId, o.amount as number);
    }
  }
  return new Response("ok");
}
