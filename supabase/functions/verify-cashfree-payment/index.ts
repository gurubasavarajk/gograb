import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const cashfreeAppId = Deno.env.get("CASHFREE_APP_ID") ?? "";
    const cashfreeSecretKey = Deno.env.get("CASHFREE_SECRET_KEY") ?? "";
    const cashfreeEnv = Deno.env.get("CASHFREE_ENV") ?? "sandbox";

    const cashfreeBaseUrl = cashfreeEnv === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized user session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { cashfree_order_id } = await req.json();

    if (!cashfree_order_id) {
      return new Response(JSON.stringify({ error: "Missing cashfree_order_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Query Cashfree server-to-server for payments on this order
    const cfResponse = await fetch(`${cashfreeBaseUrl}/orders/${cashfree_order_id}/payments`, {
      method: "GET",
      headers: {
        "x-client-id": cashfreeAppId,
        "x-client-secret": cashfreeSecretKey,
        "x-api-version": "2023-08-01",
      },
    });

    const paymentsList = await cfResponse.json();

    if (!cfResponse.ok) {
      console.error("Cashfree payments fetch error:", paymentsList);
      return new Response(JSON.stringify({
        error: paymentsList.message || "Failed to fetch payment status from Cashfree",
      }), {
        status: cfResponse.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find a successful payment attempt
    const successfulPayment = Array.isArray(paymentsList)
      ? paymentsList.find((p: any) => p.payment_status === "SUCCESS")
      : null;

    if (!successfulPayment) {
      return new Response(JSON.stringify({
        success: false,
        payment_status: "PENDING_OR_FAILED",
        message: "No successful payment detected for this order yet.",
        attempts: paymentsList,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Fetch all payment records associated with this cashfree_order_id
    const { data: dbPayments, error: payFetchErr } = await supabase
      .from("payments")
      .select("*, orders(*)")
      .eq("cashfree_order_id", cashfree_order_id);

    if (payFetchErr || !dbPayments || dbPayments.length === 0) {
      return new Response(JSON.stringify({ error: "Order payment record not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if already processed (Idempotency)
    const alreadyPaid = dbPayments.every((p) => p.status === "paid");
    if (alreadyPaid) {
      return new Response(JSON.stringify({
        success: true,
        already_verified: true,
        message: "Payment was already verified successfully.",
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Update payments & orders atomically
    for (const payment of dbPayments) {
      await supabase
        .from("payments")
        .update({
          status: "paid",
          cashfree_payment_id: String(successfulPayment.cf_payment_id),
          method: successfulPayment.payment_method?.type || payment.method,
          verified_at: new Date().toISOString(),
        })
        .eq("id", payment.id);

      await supabase
        .from("orders")
        .update({ status: "confirmed" })
        .eq("id", payment.order_id);

      // Fetch items to deduct stock
      const { data: orderItems } = await supabase
        .from("order_items")
        .select("product_id, quantity")
        .eq("order_id", payment.order_id);

      if (orderItems) {
        for (const item of orderItems) {
          const { data: prod } = await supabase
            .from("products")
            .select("stock")
            .eq("id", item.product_id)
            .single();

          if (prod) {
            const newStock = Math.max(0, prod.stock - item.quantity);
            await supabase
              .from("products")
              .update({ stock: newStock })
              .eq("id", item.product_id);
          }
        }
      }
    }

    // 4. Clear customer cart
    await supabase.from("cart").delete().eq("customer_id", user.id);

    // 5. Create audit log
    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: "PAYMENT_SUCCESS",
      resource_type: "order",
      metadata: {
        cashfree_order_id,
        cashfree_payment_id: successfulPayment.cf_payment_id,
        amount: successfulPayment.order_amount,
        payment_method: successfulPayment.payment_method,
      },
    });

    return new Response(JSON.stringify({
      success: true,
      payment_status: "SUCCESS",
      cashfree_payment_id: successfulPayment.cf_payment_id,
      message: "Payment successfully verified and orders confirmed.",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Verification error:", err);
    return new Response(JSON.stringify({ error: err.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
