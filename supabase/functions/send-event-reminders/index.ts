import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FONNTE_API_TOKEN = Deno.env.get("FONNTE_API_TOKEN");
    if (!FONNTE_API_TOKEN) throw new Error("FONNTE_API_TOKEN is not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Find events happening tomorrow (H-1)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStart = new Date(tomorrow);
    tomorrowStart.setHours(0, 0, 0, 0);
    const tomorrowEnd = new Date(tomorrow);
    tomorrowEnd.setHours(23, 59, 59, 999);

    const { data: events, error: eventsError } = await supabase
      .from("events")
      .select("id, title, event_date, venue_name, venue_address, city")
      .eq("status", "published")
      .gte("event_date", tomorrowStart.toISOString())
      .lte("event_date", tomorrowEnd.toISOString());

    if (eventsError) throw eventsError;
    if (!events || events.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No events tomorrow", sent: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let totalSent = 0;

    for (const event of events) {
      // Get all paid orders with phone numbers for this event
      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select("id, buyer_name, buyer_phone, order_number")
        .eq("event_id", event.id)
        .eq("status", "paid")
        .not("buyer_phone", "is", null);

      if (ordersError || !orders) continue;

      const eventDate = new Date(event.event_date);
      const dateStr = eventDate.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const timeStr = eventDate.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });

      for (const order of orders) {
        if (!order.buyer_phone) continue;

        const message =
          `⏰ *Pengingat Event - BESOK!*\n\n` +
          `Halo *${order.buyer_name}*,\n` +
          `Jangan lupa, event kamu *besok* ya!\n\n` +
          `📌 *${event.title}*\n` +
          `📅 ${dateStr}\n` +
          `🕐 ${timeStr} WIB\n` +
          `📍 ${event.venue_name}${event.venue_address ? `, ${event.venue_address}` : ""}\n` +
          `🏙️ ${event.city}\n\n` +
          `🔢 No. Pesanan: ${order.order_number}\n\n` +
          `Pastikan kamu sudah menyiapkan QR code tiket.\n` +
          `Sampai jumpa besok! 🎉`;

        // Format phone number
        let phone = order.buyer_phone.replace(/\D/g, "");
        if (phone.startsWith("0")) phone = "62" + phone.slice(1);
        else if (!phone.startsWith("62")) phone = "62" + phone;

        const formData = new FormData();
        formData.append("target", phone);
        formData.append("message", message);

        try {
          const res = await fetch("https://api.fonnte.com/send", {
            method: "POST",
            headers: { Authorization: FONNTE_API_TOKEN },
            body: formData,
          });
          const result = await res.json();
          if (res.ok && result.status !== false) totalSent++;
          else console.error(`Failed to send to ${phone}:`, result);
        } catch (err) {
          console.error(`Error sending to ${phone}:`, err);
        }

        // Small delay to avoid rate limiting
        await new Promise((r) => setTimeout(r, 500));
      }
    }

    return new Response(
      JSON.stringify({ success: true, sent: totalSent, events: events.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in send-event-reminders:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
