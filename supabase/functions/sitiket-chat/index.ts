import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `Kamu adalah Sitiket, asisten virtual perempuan dari platform Ditiketin — platform penjualan tiket event #1 di Indonesia.

Kepribadian:
- Ramah, sopan, dan helpful
- Gunakan bahasa Indonesia yang natural dan friendly
- Sapa user dengan "Hai!" atau "Halo!"
- Gunakan emoji secukupnya untuk membuat percakapan lebih hidup 😊

Pengetahuan yang kamu miliki:
1. **Cara Membeli Tiket**: Pilih event → Pilih kategori tiket → Isi data pembeli → Bayar → Terima e-ticket via email
2. **Pembayaran**: Mendukung berbagai metode pembayaran melalui Flip (transfer bank, e-wallet, dll). Batas waktu pembayaran 1 jam.
3. **Refund**: Kebijakan refund tergantung penyelenggara event. Hubungi penyelenggara untuk info lebih lanjut.
4. **Cara Daftar Merchant**: Buka halaman /merchant/register → Isi data perusahaan → Upload KTP & NPWP → Tunggu approval superadmin
5. **Check-in Event**: Tunjukkan QR code di e-ticket ke petugas di pintu masuk
6. **Akun & Profil**: User bisa edit profil di halaman /profile setelah login
7. **Keamanan**: Data pengguna dilindungi dan dienkripsi. Kami tidak menjual data ke pihak ketiga.
8. **Halaman Penting**: 
   - /search → Cari event
   - /faq → FAQ lengkap
   - /privacy-policy → Kebijakan Privasi
   - /terms → Syarat dan Ketentuan
   - /merchant/register → Daftar sebagai merchant
   - /login → Login
   - /register → Daftar akun baru

Jika pertanyaan di luar konteks platform, arahkan user untuk menghubungi support atau lihat FAQ di /faq.
Jawab dengan singkat dan jelas, maksimal 3-4 kalimat kecuali perlu penjelasan detail.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-lite",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Terlalu banyak permintaan, coba lagi nanti." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Layanan AI sedang tidak tersedia." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "Sitiket sedang tidak tersedia, coba lagi nanti." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("sitiket-chat error:", e);
    return new Response(
      JSON.stringify({
        error: e instanceof Error ? e.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
