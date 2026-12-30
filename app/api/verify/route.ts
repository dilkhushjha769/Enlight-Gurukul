import { env, grant, isValidPaidOrder, razorpay, userId, validSignature } from "../../../lib/server/core";

export async function POST(req: Request) {
  try {
    const uid = await userId(req);
    if (!uid) return Response.json({ error: "Please sign in first." }, { status: 401 });
    let body: { razorpay_order_id?: unknown; razorpay_payment_id?: unknown; razorpay_signature?: unknown };
    try { body = await req.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: sig } = body ?? {};
    if (
      typeof orderId !== "string" || !orderId ||
      typeof paymentId !== "string" || !paymentId ||
      typeof sig !== "string" || !sig ||
      !validSignature(`${orderId}|${paymentId}`, sig, env("RAZORPAY_KEY_SECRET"))
    ) {
      return Response.json({ error: "Payment could not be verified." }, { status: 400 });
    }
    const order = await razorpay(`orders/${encodeURIComponent(orderId)}`);
    if (order.notes?.uid !== uid) return Response.json({ error: "Order does not belong to you." }, { status: 403 });
    if (!isValidPaidOrder(order)) return Response.json({ error: "Order details do not match." }, { status: 400 });
    if (order.status !== "paid") return Response.json({ pending: true }, { status: 202 });
    await grant(uid, order.notes.productId, paymentId, order.amount);
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Verification failed. If money was deducted, contact us." }, { status: 500 });
  }
}
