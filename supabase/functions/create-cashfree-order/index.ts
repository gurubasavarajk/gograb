import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CartItem {
  product_id: string;
  quantity: number;
}

interface CreateOrderRequest {
  items: CartItem[];
  shipping_address_id: string;
  payment_method: string;
  idempotency_key?: string;
}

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

    // 1. Authenticate user from JWT
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized user session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body: CreateOrderRequest = await req.json();
    const { items, shipping_address_id, payment_method, idempotency_key } = body;

    if (!items || items.length === 0) {
      return new Response(JSON.stringify({ error: "Cart is empty" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Fetch profile info and verify role
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "customer") {
      return new Response(JSON.stringify({ error: "Vendor accounts cannot place orders." }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Verify products and calculate total server-side
    const productIds = items.map((i) => i.product_id);
    const { data: dbProducts, error: prodErr } = await supabase
      .from("products")
      .select("id, name, price, stock, vendor_id, is_active")
      .in("id", productIds);

    if (prodErr || !dbProducts || dbProducts.length !== items.length) {
      return new Response(JSON.stringify({ error: "Invalid product in cart" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let calculatedTotal = 0;
    const vendorItemsMap: Record<string, Array<{ product_id: string; price: number; quantity: number }>> = {};

    for (const item of items) {
      const dbProd = dbProducts.find((p) => p.id === item.product_id);
      if (!dbProd || !dbProd.is_active) {
        return new Response(JSON.stringify({ error: `Product unavailable: ${dbProd?.name || item.product_id}` }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (dbProd.stock < item.quantity) {
        return new Response(JSON.stringify({ error: `Insufficient stock for ${dbProd.name}` }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      calculatedTotal += Number(dbProd.price) * item.quantity;

      if (!vendorItemsMap[dbProd.vendor_id]) {
        vendorItemsMap[dbProd.vendor_id] = [];
      }
      vendorItemsMap[dbProd.vendor_id].push({
        product_id: dbProd.id,
        price: Number(dbProd.price),
        quantity: item.quantity,
      });
    }

    // 4. Generate unique Cashfree order ID
    const cashfreeOrderId = `ORD_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // 5. Handle Cash on Delivery (COD) flow directly
    if (payment_method === "cod") {
      if (calculatedTotal > 5000) {
        return new Response(JSON.stringify({ error: "COD is limited to orders up to ₹5,000" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Create orders split per vendor
      const createdOrders = [];
      for (const [vendorId, vItems] of Object.entries(vendorItemsMap)) {
        const vendorSubtotal = vItems.reduce((acc, it) => acc + it.price * it.quantity, 0);

        const { data: newOrder, error: orderErr } = await supabase
          .from("orders")
          .insert({
            customer_id: user.id,
            vendor_id: vendorId,
            status: "confirmed",
            total_amount: vendorSubtotal,
            delivery_address_id: shipping_address_id || null,
            payment_method: "cod",
            cod_eligible: true,
          })
          .select()
          .single();

        if (orderErr) throw orderErr;

        for (const item of vItems) {
          await supabase.from("order_items").insert({
            order_id: newOrder.id,
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.price,
          });
        }

        await supabase.from("payments").insert({
          order_id: newOrder.id,
          cashfree_order_id: cashfreeOrderId,
          status: "pending",
          amount: vendorSubtotal,
          method: "cod",
          idempotency_key: idempotency_key || crypto.randomUUID(),
        });

        createdOrders.push(newOrder.id);
      }

      // Clear user cart
      await supabase.from("cart").delete().eq("customer_id", user.id);

      return new Response(JSON.stringify({
        success: true,
        method: "cod",
        order_ids: createdOrders,
        total_amount: calculatedTotal,
        message: "Order placed successfully with Cash on Delivery",
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 6. Online Payment (Cashfree PG)
    // Call Cashfree PG Order API to create a payment session
    const cfPayload = {
      order_id: cashfreeOrderId,
      order_amount: calculatedTotal,
      order_currency: "INR",
      customer_details: {
        customer_id: user.id,
        customer_email: profile?.email || user.email || "customer@gograb.in",
        customer_phone: profile?.phone || "9999999999",
        customer_name: profile?.full_name || "Valued Customer",
      },
      order_meta: {
        return_url: `${req.headers.get("origin") || "https://gograb.vercel.app"}/customer/orders?order_id={order_id}`,
        notify_url: `${supabaseUrl}/functions/v1/cashfree-webhook`,
      },
      order_note: `Multi-vendor purchase with ${items.length} items on GoGrab`,
    };

    const cfResponse = await fetch(`${cashfreeBaseUrl}/orders`, {
      method: "POST",
      headers: {
        "x-client-id": cashfreeAppId,
        "x-client-secret": cashfreeSecretKey,
        "x-api-version": "2023-08-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cfPayload),
    });

    const cfData = await cfResponse.json();

    if (!cfResponse.ok) {
      console.error("Cashfree order creation error:", cfData);
      return new Response(JSON.stringify({
        error: cfData.message || "Failed to initialize payment gateway with Cashfree",
        details: cfData,
      }), {
        status: cfResponse.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Insert orders in pending status split per vendor
    const createdOrders = [];
    for (const [vendorId, vItems] of Object.entries(vendorItemsMap)) {
      const vendorSubtotal = vItems.reduce((acc, it) => acc + it.price * it.quantity, 0);

      const { data: newOrder, error: orderErr } = await supabase
        .from("orders")
        .insert({
          customer_id: user.id,
          vendor_id: vendorId,
          status: "pending",
          total_amount: vendorSubtotal,
          delivery_address_id: shipping_address_id || null,
          payment_method: payment_method || "cashfree_pg",
        })
        .select()
        .single();

      if (orderErr) throw orderErr;

      for (const item of vItems) {
        await supabase.from("order_items").insert({
          order_id: newOrder.id,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.price,
        });
      }

      await supabase.from("payments").insert({
        order_id: newOrder.id,
        cashfree_order_id: cashfreeOrderId,
        status: "pending",
        amount: vendorSubtotal,
        method: payment_method || "cashfree_pg",
        idempotency_key: idempotency_key || crypto.randomUUID(),
      });

      createdOrders.push(newOrder.id);
    }

    return new Response(JSON.stringify({
      success: true,
      payment_session_id: cfData.payment_session_id,
      cashfree_order_id: cashfreeOrderId,
      order_ids: createdOrders,
      total_amount: calculatedTotal,
      currency: "INR",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Edge function error:", err);
    return new Response(JSON.stringify({ error: err.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
