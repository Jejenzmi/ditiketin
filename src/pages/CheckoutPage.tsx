import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, ChevronRight, ShieldCheck, User, Mail, Phone, ArrowLeft, Ticket } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { motion } from "framer-motion";

interface CartItem {
  categoryId: string;
  categoryName: string;
  price: number;
  quantity: number;
}

interface CheckoutState {
  eventId: string;
  eventTitle: string;
  eventSlug: string;
  items: CartItem[];
  totalAmount: number;
}

const CheckoutPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as CheckoutState | null;

  const [form, setForm] = useState({
    buyer_name: user?.user_metadata?.full_name || "",
    buyer_email: user?.email || "",
    buyer_phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [feePercent, setFeePercent] = useState(3);

  // Fetch per-event fee
  useEffect(() => {
    if (!state?.eventId) return;
    supabase.from("events").select("platform_fee_percent, fee_status").eq("id", state.eventId).single().then(({ data }) => {
      if (data && (data as any).fee_status === "approved") {
        setFeePercent((data as any).platform_fee_percent ?? 3);
      }
    });
  }, [state?.eventId]);

  if (!state || !state.items?.length) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-4">
            <Ticket className="w-7 h-7 text-primary" />
          </div>
          <p className="text-muted-foreground mb-4">Tidak ada item untuk checkout</p>
          <Link to="/" className="text-primary font-medium hover:underline">Kembali ke Beranda</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const platformFee = Math.round(state.totalAmount * (feePercent / 100));
  const grandTotal = state.totalAmount + platformFee;

  const generateOrderNumber = () => {
    const now = new Date();
    const prefix = "DTK";
    const ts = now.getFullYear().toString().slice(-2) +
      (now.getMonth() + 1).toString().padStart(2, "0") +
      now.getDate().toString().padStart(2, "0") +
      now.getHours().toString().padStart(2, "0") +
      now.getMinutes().toString().padStart(2, "0");
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${ts}${rand}`;
  };

  const handleSubmit = async () => {
    if (!user) { toast.error("Silakan login terlebih dahulu"); navigate("/login"); return; }
    if (!form.buyer_name || !form.buyer_email || !form.buyer_phone) { toast.error("Mohon lengkapi data pembeli (termasuk No. WhatsApp)"); return; }

    setLoading(true);
    const orderNumber = generateOrderNumber();

    // 1. Create order with "pending" status
    const { data: order, error: orderError } = await supabase.from("orders").insert({
      order_number: orderNumber,
      user_id: user.id,
      event_id: state.eventId,
      buyer_name: form.buyer_name,
      buyer_email: form.buyer_email,
      buyer_phone: form.buyer_phone || null,
      total_amount: grandTotal as any,
      platform_fee: platformFee as any,
      status: "pending" as any,
    } as any).select().single();

    if (orderError || !order) {
      setLoading(false);
      toast.error("Gagal membuat pesanan: " + (orderError?.message || "Unknown error"));
      return;
    }

    // 2. Create order items and tickets
    for (const item of state.items) {
      const { data: orderItem, error: itemError } = await supabase.from("order_items").insert({
        order_id: order.id,
        ticket_category_id: item.categoryId,
        quantity: item.quantity as any,
        unit_price: item.price as any,
      } as any).select().single();

      if (itemError || !orderItem) continue;

      for (let i = 0; i < item.quantity; i++) {
        const qrCode = `${orderNumber}-${item.categoryId.slice(0, 8)}-${i + 1}-${Date.now().toString(36)}`;
        await supabase.from("tickets").insert({
          event_id: state.eventId,
          ticket_category_id: item.categoryId,
          order_item_id: orderItem.id,
          qr_code: qrCode,
          holder_name: form.buyer_name,
          status: "active" as any,
        } as any);
      }

      try {
        await supabase.rpc("increment_sold", { cat_id: item.categoryId, qty: item.quantity } as any);
      } catch (err) {
        console.error("Failed to increment sold count:", err);
      }
    }

    // 3. Create Flip payment bill
    try {
      const { data: flipResult, error: flipError } = await supabase.functions.invoke("create-flip-bill", {
        body: {
          order_id: order.id,
          title: `${state.eventTitle} - ${orderNumber}`,
          amount: grandTotal,
          buyer_name: form.buyer_name,
          buyer_email: form.buyer_email,
          buyer_phone: form.buyer_phone,
          redirect_url: `${window.location.origin}/checkout/success?order=${orderNumber}`,
        },
      });

      if (flipError) {
        console.error("Flip error:", flipError);
        toast.error("Gagal membuat link pembayaran. Silakan coba lagi.");
        setLoading(false);
        return;
      }

      if (flipResult?.link_url || flipResult?.payment_url) {
        // Redirect to Flip payment page
        const paymentUrl = flipResult.payment_url || flipResult.link_url;
        toast.success("Mengarahkan ke halaman pembayaran...");
        window.location.href = paymentUrl;
        return;
      }
    } catch (err) {
      console.error("Failed to create Flip bill:", err);
      toast.error("Gagal membuat link pembayaran.");
      setLoading(false);
      return;
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-6 md:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs md:text-sm text-muted-foreground mb-6 flex-wrap">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to={`/event/${state.eventSlug}`} className="hover:text-primary transition-colors truncate max-w-[200px]">{state.eventTitle}</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">Checkout</span>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-3 mb-8">
          <div className={`flex items-center gap-2 text-sm font-semibold ${step === "form" ? "text-primary" : "text-muted-foreground"}`}>
            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step === "form" ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-md shadow-primary/20" : "bg-muted text-muted-foreground"}`}>1</span>
            Data Pembeli
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-primary/30 to-border" />
          <div className={`flex items-center gap-2 text-sm font-semibold ${step === "confirm" ? "text-primary" : "text-muted-foreground"}`}>
            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step === "confirm" ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-md shadow-primary/20" : "bg-muted text-muted-foreground"}`}>2</span>
            Konfirmasi
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left: Form or Confirmation */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            key={step}
          >
            {step === "form" ? (
              <div className="relative overflow-hidden bg-card rounded-2xl border border-border p-6 md:p-8 shadow-[var(--shadow-card)]">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
                <h2 className="text-lg font-bold text-foreground mb-1">Data Pembeli</h2>
                <p className="text-sm text-muted-foreground mb-6">Lengkapi informasi di bawah untuk melanjutkan pembelian</p>
                <div className="space-y-5">
                  <div>
                    <Label className="text-sm text-foreground font-medium flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-primary" />
                      Nama Lengkap <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      value={form.buyer_name}
                      onChange={(e) => setForm(f => ({ ...f, buyer_name: e.target.value }))}
                      placeholder="Masukkan nama lengkap"
                      className="h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground font-medium flex items-center gap-2 mb-2">
                      <Mail className="w-4 h-4 text-primary" />
                      Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      type="email"
                      value={form.buyer_email}
                      onChange={(e) => setForm(f => ({ ...f, buyer_email: e.target.value }))}
                      placeholder="email@contoh.com"
                      className="h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground font-medium flex items-center gap-2 mb-2">
                      <Phone className="w-4 h-4 text-accent" />
                      No. WhatsApp <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      value={form.buyer_phone}
                      onChange={(e) => setForm(f => ({ ...f, buyer_phone: e.target.value }))}
                      placeholder="08xxxxxxxxxx"
                      className="h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      if (!form.buyer_name || !form.buyer_email || !form.buyer_phone) { toast.error("Lengkapi semua data pembeli"); return; }
                      setStep("confirm");
                    }}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground font-semibold text-sm mt-2 shadow-md shadow-primary/20"
                  >
                    Lanjut ke Konfirmasi
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative overflow-hidden bg-card rounded-2xl border border-border p-6 md:p-8 shadow-[var(--shadow-card)]">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent to-primary" />
                <h2 className="text-lg font-bold text-foreground mb-1">Konfirmasi Pesanan</h2>
                <p className="text-sm text-muted-foreground mb-6">Periksa kembali data dan pesanan kamu</p>

                {/* Buyer info */}
                <div className="bg-muted/50 rounded-xl p-4 space-y-3 mb-6 border border-border/50">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Info Pembeli</h3>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><User className="w-3.5 h-3.5" /> Nama</span>
                    <span className="text-foreground font-medium">{form.buyer_name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> Email</span>
                    <span className="text-foreground font-medium">{form.buyer_email}</span>
                  </div>
                  {form.buyer_phone && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> Telepon</span>
                      <span className="text-foreground font-medium">{form.buyer_phone}</span>
                    </div>
                  )}
                </div>

                {/* Order items */}
                <div className="space-y-3 mb-6">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Detail Pesanan</h3>
                  {state.items.map((item) => (
                    <div key={item.categoryId} className="flex justify-between text-sm py-2 border-b border-border last:border-0">
                      <span className="text-foreground">{item.categoryName} <span className="text-muted-foreground">x{item.quantity}</span></span>
                      <span className="text-foreground font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-1">
                    <span className="text-muted-foreground">Biaya layanan ({feePercent}%)</span>
                    <span className="text-foreground">{formatPrice(platformFee)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-3 border-t border-border">
                    <span className="text-foreground">Total Pembayaran</span>
                    <span className="text-accent">{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button onClick={() => setStep("form")} variant="outline" className="rounded-xl h-12 px-5 hover:border-primary/40 hover:bg-primary/5">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground font-semibold shadow-md shadow-primary/20"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                      <>
                        <ShieldCheck className="w-4 h-4 mr-1.5" />
                        Bayar Sekarang
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right: Order Summary */}
          <div>
            <div className="relative overflow-hidden bg-card rounded-2xl border border-border lg:sticky lg:top-20 shadow-[var(--shadow-card)]">
              <div className="p-4 bg-gradient-to-r from-secondary to-secondary/90">
                <h3 className="text-sm font-bold text-secondary-foreground flex items-center gap-2">
                  <Ticket className="w-4 h-4" />
                  Ringkasan Pesanan
                </h3>
              </div>
              <div className="p-5 space-y-3">
                <p className="font-semibold text-foreground text-sm leading-snug">{state.eventTitle}</p>
                <div className="border-t border-border pt-3 space-y-2.5">
                  {state.items.map((item) => (
                    <div key={item.categoryId} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{item.categoryName} <span className="text-muted-foreground/60">x{item.quantity}</span></span>
                      <span className="text-foreground font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-3 flex justify-between text-sm">
                  <span className="text-muted-foreground">Biaya layanan</span>
                  <span className="text-foreground">{formatPrice(platformFee)}</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between font-bold">
                  <span className="text-foreground">Total</span>
                  <span className="text-accent text-lg">{formatPrice(grandTotal)}</span>
                </div>
              </div>
              <div className="px-5 pb-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-available/5 border border-available/10 rounded-xl p-3">
                  <ShieldCheck className="w-4 h-4 text-available shrink-0" />
                  <span>Transaksi aman & terenkripsi</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CheckoutPage;
