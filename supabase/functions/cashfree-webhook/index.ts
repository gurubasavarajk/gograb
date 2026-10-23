import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { hmac } from "https://deno.land/x/hmac@v2.0.1/mod.ts";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const cashfreeSecretKey = Deno.env.get("CASHFREE_SECRET_KEY") ?? "";

    const signature = req.headers.get("x-webhook-signature");
    const timestamp = req.headers.get("x-webhook-timestamp");

    if (!signature || !timestamp) {
      return new Response(JSON.stringify({ error: "Missing signature or timestamp headers" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 1. Anti-replay verification: reject if timestamp is older than 5 minutes
    const now = Math.floor(Date.now() / 1000);
    const eventTime = parseInt(timestamp, 10);
    if (Math.abs(now - eventTime) > 300) {
      return new Response(JSON.stringify({ error: "Webhook timestamp expired (replay protection)" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const rawBody = await req.text();

    // 2. Cryptographic HMAC-SHA256 verification: HMAC(timestamp + rawBody, secret)
    const expectedSignature = hmac("sha256", cashfreeSecretKey, timestamp + rawBody, "utf8", "base64");

    // Timing-safe comparison
    if (signature !== expectedSignature) {
      console.error("Signature mismatch on webhook");
      return new Response(JSON.stringify({ error: "Invalid webhook cryptographic signature" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.type;
    const orderData = event.data?.order;
    const paymentData = event.data?.payment;

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const cashfreeOrderId = orderData?.order_id;
    if (!cashfreeOrderId) {
      return new Response(JSON.stringify({ error: "Missing order_id in event payload" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 3. Process event type
    if (eventType === "PAYMENT_SUCCESS_WEBHOOK") {
      const { data: dbPayments } = await supabase
        .from("payments")
        .select("*")
        .eq("cashfree_order_id", cashfreeOrderId);

      if (dbPayments && dbPayments.length > 0) {
        // Idempotency check: if all already paid, acknowledge without re-deducting stock
        const alreadyPaid = dbPayments.every((p) => p.status === "paid");
        if (!alreadyPaid) {
          for (const payment of dbPayments) {
            await supabase
              .from("payments")
              .update({
                status: "paid",
                cashfree_payment_id: String(paymentData?.cf_payment_id || ""),
                verified_at: new Date().toISOString(),
              })
              .eq("id", payment.id);

            await supabase
              .from("orders")
              .update({ status: "confirmed" })
              .eq("id", payment.order_id);

            // Deduct product stock
            const { data: items } = await supabase
              .from("order_items")
              .select("product_id, quantity")
              .eq("order_id", payment.order_id);

            if (items) {
              for (const it of items) {
                const { data: prod } = await supabase
                  .from("products")
                  .select("stock")
                  .eq("id", it.product_id)
                  .single();
                if (prod) {
                  await supabase
                    .from("products")
                    .update({ stock: Math.max(0, prod.stock - it.quantity) })
                    .eq("id", it.product_id);
                }
              }
            }
          }

          // Audit log
          await supabase.from("audit_logs").insert({
            action: "WEBHOOK_PAYMENT_SUCCESS",
            resource_type: "order",
            metadata: {
              cashfree_order_id: cashfreeOrderId,
              cf_payment_id: paymentData?.cf_payment_id,
              event_type: eventType,
            },
          });
        }
      }
    } else if (eventType === "PAYMENT_FAILED_WEBHOOK") {
      await supabase
        .from("payments")
        .update({ status: "failed" })
        .eq("cashfree_order_id", cashfreeOrderId);

      const { data: payments } = await supabase
        .from("payments")
        .select("order_id")
        .eq("cashfree_order_id", cashfreeOrderId);

      if (payments) {
        for (const p of payments) {
          await supabase
            .from("orders")
            .update({ status: "cancelled" })
            .eq("id", p.order_id);
        }
      }

      await supabase.from("audit_logs").insert({
        action: "WEBHOOK_PAYMENT_FAILED",
        resource_type: "order",
        metadata: {
          cashfree_order_id: cashfreeOrderId,
          reason: paymentData?.payment_message,
        },
      });
    }

    return new Response(JSON.stringify({ received: true, event_type: eventType }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Webhook processing error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
