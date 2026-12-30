import { ITEMS } from "../../../lib/items";
import { env, paymentStatus, razorpay, userId } from "../../../lib/server/core";

export async function POST(req: Request) {
  try {
    const uid = await userId(req);
    if (!uid) return Response.json({ error: "Please sign in first." }, { status: 401 });
    let body: { productId?: unknown };
    try { body = await req.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
    const productId = body?.productId;
    if (typeof productId !== "string" || !Object.hasOwn(ITEMS, productId))
      return Response.json({ error: "This item is not on sale." }, { status: 400 });
    const status = await paymentStatus(uid, productId);
    if (status === "approved" || status === "pending")
      return Response.json({ error: "A payment for this item already exists." }, { status: 409 });
    const item = ITEMS[productId];
    const order = await razorpay("orders", { amount: item.price * 100, currency: "INR", notes: { uid, productId } });
    return Response.json({ orderId: order.id, amount: order.amount, keyId: env("RAZORPAY_KEY_ID"), name: item.name });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Could not start the payment." }, { status: 500 });
  }
}
