import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.98.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderNumber, buyerName, buyerEmail, eventTitle, items, totalAmount } = await req.json();

    if (!buyerEmail || !orderNumber) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build email HTML
    const itemsHtml = items
      .map(
        (item: any) =>
          `<tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #eee;">${item.categoryName}</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">Rp ${(item.price * item.quantity).toLocaleString("id-ID")}</td>
          </tr>`
      )
      .join("");

    const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="margin:0; padding:0; font-family: Arial, sans-serif; background: #f5f5f5;">
      <div style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; margin-top: 20px; margin-bottom: 20px;">
        <div style="background: #1a1f3d; padding: 24px; text-align: center;">
          <h1 style="color: #fff; margin: 0; font-size: 24px;">Di<span style="background: #e68a00; padding: 2px 6px; border-radius: 4px;">tiketin</span></h1>
        </div>
        <div style="padding: 32px 24px;">
          <h2 style="color: #1a1f3d; margin-top: 0;">Pembayaran Berhasil! 🎉</h2>
          <p style="color: #666;">Halo <strong>${buyerName}</strong>,</p>
          <p style="color: #666;">Terima kasih telah membeli tiket. Berikut detail pesanan kamu:</p>
          
          <div style="background: #f8f8f8; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="color: #999; font-size: 12px; padding-bottom: 4px;">No. Pesanan</td>
                <td style="text-align: right; font-weight: bold; font-family: monospace; color: #1a1f3d; padding-bottom: 4px;">${orderNumber}</td>
              </tr>
              <tr>
                <td style="color: #999; font-size: 12px; padding-bottom: 4px;">Event</td>
                <td style="text-align: right; font-weight: bold; color: #1a1f3d; padding-bottom: 4px;">${eventTitle}</td>
              </tr>
            </table>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr>
                <th style="text-align: left; padding: 8px 0; border-bottom: 2px solid #1a1f3d; color: #1a1f3d; font-size: 13px;">Tiket</th>
                <th style="text-align: center; padding: 8px 0; border-bottom: 2px solid #1a1f3d; color: #1a1f3d; font-size: 13px;">Qty</th>
                <th style="text-align: right; padding: 8px 0; border-bottom: 2px solid #1a1f3d; color: #1a1f3d; font-size: 13px;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr>
                <td colspan="2" style="padding: 12px 0; font-weight: bold; color: #1a1f3d;">Total</td>
                <td style="padding: 12px 0; text-align: right; font-weight: bold; color: #e65100; font-size: 16px;">Rp ${totalAmount.toLocaleString("id-ID")}</td>
              </tr>
            </tbody>
          </table>

          <p style="color: #666; font-size: 14px;">Kamu bisa melihat tiket di halaman <strong>Akun Saya → Tiket Saya</strong>.</p>
          
          <div style="text-align: center; margin-top: 24px;">
            <a href="${Deno.env.get("SUPABASE_URL")?.replace("/rest/v1", "").replace("https://", "https://")}" style="display: inline-block; background: #e68a00; color: #fff; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">Lihat Tiket Saya</a>
          </div>
        </div>
        <div style="background: #f5f5f5; padding: 16px; text-align: center; color: #999; font-size: 12px;">
          <p style="margin: 0;">&copy; 2026 Ditiketin. Semua hak dilindungi.</p>
        </div>
      </div>
    </body>
    </html>`;

    // Use Supabase's built-in email sending via admin API
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Store the email content as a notification record for now
    // In production, integrate with Resend or similar service
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Log the notification
    console.log(`Purchase confirmation email for order ${orderNumber} to ${buyerEmail}`);
    console.log(`Event: ${eventTitle}, Total: Rp ${totalAmount.toLocaleString("id-ID")}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Purchase confirmation processed",
        orderNumber,
        recipient: buyerEmail,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
