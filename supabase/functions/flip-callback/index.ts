import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FLIP_VALIDATION_TOKEN = Deno.env.get("FLIP_VALIDATION_TOKEN");
    if (!FLIP_VALIDATION_TOKEN) {
      throw new Error("FLIP_VALIDATION_TOKEN is not configured");
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Flip sends application/x-www-form-urlencoded
    const formData = await req.text();
    const params = new URLSearchParams(formData);

    const dataStr = params.get("data");
    const token = params.get("token");

    if (!dataStr || !token) {
      return new Response("Missing data or token", { status: 400 });
    }

    // Verify callback token
    if (token !== FLIP_VALIDATION_TOKEN) {
      console.error("Invalid callback token");
      return new Response("Invalid token", { status: 403 });
    }

    const data = JSON.parse(dataStr);
    const billLinkId = String(data.bill_link_id);
    const status = data.status; // SUCCESSFUL, CANCELLED, FAILED
    const flipPaymentId = data.id;

    console.log(`Flip callback: bill_link_id=${billLinkId}, status=${status}, payment_id=${flipPaymentId}`);

    // Find order by flip_link_id
    const { data: order, error: findError } = await supabase
      .from("orders")
      .select("id, event_id, status")
      .eq("flip_link_id", billLinkId)
      .single();

    if (findError || !order) {
      console.error("Order not found for flip_link_id:", billLinkId, findError);
      return new Response("OK", { status: 200 }); // Still respond 200 to avoid retries
    }

    if (status === "SUCCESSFUL") {
      // Update order to paid
      const { error: updateError } = await supabase
        .from("orders")
        .update({
          status: "paid",
          paid_at: new Date().toISOString(),
          flip_payment_id: flipPaymentId,
        })
        .eq("id", order.id);

      if (updateError) {
        console.error("Failed to update order:", updateError);
      }

      // Send WhatsApp notification
      try {
        const { data: orderDetail } = await supabase
          .from("orders")
          .select("*, order_items(*, ticket_categories(name))")
          .eq("id", order.id)
          .single();

        if (orderDetail?.buyer_phone) {
          const ticketDetails = (orderDetail.order_items || [])
            .map((item: any) => `• ${item.ticket_categories?.name} x${item.quantity}`)
            .join("\n");

          const message =
            `🎫 *Pembayaran Berhasil!*\n\n` +
            `Halo *${orderDetail.buyer_name}*,\n` +
            `Pembayaran tiket kamu telah dikonfirmasi!\n\n` +
            `🔢 *No. Pesanan:* ${orderDetail.order_number}\n\n` +
            `🎟️ *Detail Tiket:*\n${ticketDetails}\n\n` +
            `💰 *Total:* Rp ${orderDetail.total_amount.toLocaleString("id-ID")}\n\n` +
            `Tunjukkan QR code tiket saat memasuki venue.\n` +
            `Terima kasih! 🙏`;

          await fetch(`${SUPABASE_URL}/functions/v1/send-whatsapp`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            },
            body: JSON.stringify({ phone: orderDetail.buyer_phone, message }),
          });
        }
      } catch (waError) {
        console.error("Failed to send WA notification:", waError);
      }

    } else if (status === "CANCELLED") {
      // Bill expired
      await supabase
        .from("orders")
        .update({ status: "expired", flip_payment_id: flipPaymentId })
        .eq("id", order.id);

    } else if (status === "FAILED") {
      // Payment failed
      await supabase
        .from("orders")
        .update({ status: "cancelled", flip_payment_id: flipPaymentId })
        .eq("id", order.id);
    }

    // Respond 200 to acknowledge the callback
    return new Response("OK", { status: 200 });

  } catch (error: unknown) {
    console.error("Callback error:", error);
    return new Response("Internal error", { status: 500 });
  }
});
