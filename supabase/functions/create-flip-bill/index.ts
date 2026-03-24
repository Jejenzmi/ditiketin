import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const FLIP_SANDBOX_URL = "https://bigflip.id/big_sandbox_api/v2/pwf/bill";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FLIP_API_SECRET_KEY = Deno.env.get("FLIP_API_SECRET_KEY");
    if (!FLIP_API_SECRET_KEY) {
      throw new Error("FLIP_API_SECRET_KEY is not configured");
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify JWT from authorization header
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Verify the user token
    const token = authHeader.replace("Bearer ", "");
    const anonClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data: { user }, error: userError } = await anonClient.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { order_id, title, amount, buyer_name, buyer_email, buyer_phone, redirect_url } = body;

    if (!order_id || !title || !amount || !buyer_name || !buyer_email) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create Flip bill with Step 2 (name+email prefilled, redirect to payment method selection)
    const basicAuth = btoa(`${FLIP_API_SECRET_KEY}:`);

    const formData = new URLSearchParams();
    formData.append("title", title);
    formData.append("type", "SINGLE");
    formData.append("amount", String(amount));
    formData.append("redirect_url", redirect_url || "https://ditiketin.lovable.app/checkout/success");
    formData.append("expired_date", getExpiryDate());
    formData.append("is_address_required", "0");
    formData.append("is_phone_number_required", "0");
    formData.append("step", "2");
    formData.append("sender_name", buyer_name);
    formData.append("sender_email", buyer_email);
    if (buyer_phone) {
      formData.append("sender_phone_number", buyer_phone);
    }

    const flipResponse = await fetch(FLIP_SANDBOX_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
        Authorization: `Basic ${basicAuth}`,
      },
      body: formData.toString(),
    });

    const flipData = await flipResponse.json();

    if (!flipResponse.ok) {
      console.error("Flip API error:", flipData);
      return new Response(
        JSON.stringify({ error: "Failed to create payment", details: flipData }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update order with Flip link info
    const linkUrl = flipData.link_url?.startsWith("http")
      ? flipData.link_url
      : `https://${flipData.link_url}`;

    const { error: updateError } = await supabase
      .from("orders")
      .update({
        flip_link_id: String(flipData.link_id),
        flip_link_url: linkUrl,
      })
      .eq("id", order_id);

    if (updateError) {
      console.error("Failed to update order:", updateError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        link_id: String(flipData.link_id),
        link_url: linkUrl,
        payment_url: flipData.payment_url || linkUrl,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function getExpiryDate(): string {
  const d = new Date();
  d.setHours(d.getHours() + 24); // 24 hours from now
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}
