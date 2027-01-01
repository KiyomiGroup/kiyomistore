// Supabase Edge Function: paystack-init
// All order writes go through here. The browser never sets a price or marks an order paid.
// Actions: "init" (card), "whatsapp", "verify", "delivery"

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RETURN_URL = "https://kiyomistore.com/wlk/delivery.html?order=";

// Prices in naira. Change a price here AND on the store page.
const PRODUCTS: Record<string, { name: string; price: number }> = {
  "lite":         { name: "WLK Lite Cleanse (350ml)",   price: 12000 },
  "lite-plus":    { name: "WLK Lite Cleanse Plus",      price: 18000 },
  "core":         { name: "WLK Core Cleanse (500ml)",   price: 15000 },
  "core-plus":    { name: "WLK Core Cleanse Plus",      price: 20000 },
  "capsules":     { name: "WLK Deep Cleanse Capsules",  price: 6000 },
  "balance":      { name: "WLK Balance Kit",            price: 25000 },
  "balance-plus": { name: "WLK Balance Kit Plus",       price: 30000 },
  "reset":        { name: "WLK 7-Day Reset Program",    price: 42000 },
};

const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// Database access with the service key, which only exists on the server
async function db(path: string, method = "GET", body?: unknown) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
  return await res.json();
}

async function paystack(path: string, body?: unknown) {
  const res = await fetch(`https://api.paystack.co/transaction/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok || !data.status) throw new Error(`Paystack: ${data.message}`);
  return data.data;
}

const text = (v: unknown) => String(v ?? "").trim().slice(0, 300);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    if (!Deno.env.get("PAYSTACK_SECRET_KEY")) return reply({ error: "Payment service not configured" }, 500);

    const body = await req.json();
    const action = body.action;
    const orderId = String(body.orderId ?? "");
    if (!/^WLK-[A-Z0-9-]{5,40}$/.test(orderId)) return reply({ error: "Invalid order" }, 400);
    const filter = `orders?order_id=eq.${orderId}`;

    if (action === "init" || action === "whatsapp") {
      const [name, email, phone, address] = [body.name, body.email, body.phone, body.address].map(text);
      if (!name || !email.includes("@") || !phone || !address) return reply({ error: "Please complete your details" }, 400);

      const items = [];
      for (const i of Array.isArray(body.items) ? body.items : []) {
        const id = String(i?.id);
        const qty = Number(i?.qty);
        if (!Object.hasOwn(PRODUCTS, id) || !Number.isInteger(qty) || qty < 1 || qty > 100) {
          return reply({ error: "Your cart has an invalid item" }, 400);
        }
        items.push({ id, qty, ...PRODUCTS[id] });
      }
      if (!items.length) return reply({ error: "Your cart is empty" }, 400);
      const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

      await db("orders", "POST", {
        order_id: orderId, products: items, total_price: total,
        payment_method: action === "init" ? "Paystack" : "WhatsApp", status: "pending",
        customer_name: name, customer_email: email, customer_phone: phone, delivery_address: address,
      });
      if (action === "whatsapp") return reply({ status: true });

      const tx = await paystack("initialize", {
        email, amount: total * 100, currency: "NGN", reference: orderId,
        callback_url: RETURN_URL + orderId,
        metadata: { custom_fields: [
          { display_name: "Customer Name", variable_name: "customer_name", value: name },
          { display_name: "Phone", variable_name: "phone", value: phone },
          { display_name: "Delivery Address", variable_name: "address", value: address },
        ] },
      });
      return reply({ status: true, authorization_url: tx.authorization_url, reference: tx.reference });
    }

    const [order] = await db(`${filter}&select=products,total_price,status,payment_method`);
    if (!order || order.payment_method !== "Paystack") return reply({ error: "Order not found" }, 404);

    if (action === "verify") {
      if (order.status === "pending") {
        const tx = await paystack(`verify/${orderId}`);
        if (tx.status !== "success" || tx.currency !== "NGN" || tx.amount !== order.total_price * 100) {
          return reply({ error: "Payment not confirmed" }, 402);
        }
        await db(`${filter}&status=eq.pending`, "PATCH", { status: "paid", payment_ref: orderId });
      }
      return reply({ status: true, items: order.products, total: order.total_price });
    }

    if (action === "delivery") {
      if (!["Zone A", "Zone B", "Zone C"].includes(body.zone)) return reply({ error: "Invalid zone" }, 400);
      if (order.status === "pending") return reply({ error: "Payment not confirmed" }, 402);
      await db(filter, "PATCH", { delivery_zone: body.zone, status: "confirmed" });
      return reply({ status: true });
    }

    return reply({ error: "Unknown action" }, 400);
  } catch (err) {
    console.error("paystack-init error:", err);
    return reply({ error: "Something went wrong. Please try again." }, 500);
  }
});
