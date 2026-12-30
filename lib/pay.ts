import type { User } from "firebase/auth";

declare global { interface Window { Razorpay?: new (o: object) => { open(): void } } }

export type BuyResult = { pending: boolean; message: string };

const loadCheckout = () => new Promise<void>((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => resolve();
  s.onerror = () => { s.remove(); reject(new Error("Could not load Razorpay. Check your connection.")); };
  document.body.appendChild(s);
});

async function post(user: User, url: string, body: object) {
  const res = await fetch(url, { method: "POST", headers: { authorization: `Bearer ${await user.getIdToken()}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export async function buy(user: User, productId: string): Promise<BuyResult> {
  await loadCheckout();
  const order = await post(user, "/api/orders", { productId });
  return new Promise((resolve, reject) => {
    new window.Razorpay!({
      key: order.keyId, order_id: order.orderId, amount: order.amount, currency: "INR",
      name: "Enlight Gurukul", description: order.name, prefill: { email: user.email ?? "" },
      theme: { color: "#14213d" },
      handler: (r: object) => post(user, "/api/verify", r)
        .then((v) => resolve(v.pending
          ? { pending: true, message: "Payment received. Access will appear shortly." }
          : { pending: false, message: "Payment successful." }))
        .catch(reject),
      modal: { ondismiss: () => resolve({ pending: false, message: "" }) },
    }).open();
  });
}
