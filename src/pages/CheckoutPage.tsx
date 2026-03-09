import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { Link } from "react-router-dom";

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

  if (!state || !state.items?.length) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground mb-4">Tidak ada item untuk checkout</p>
          <Link to="/" className="text-primary font-medium hover:underline">Kembali ke Beranda</Link>
        </div>
      </div>
    );
  }

  const platformFee = Math.round(state.totalAmount * 0.03);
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
    if (!form.buyer_name || !form.buyer_email) { toast.error("Mohon lengkapi data pembeli"); return; }

    setLoading(true);
    const orderNumber = generateOrderNumber();

    // Create order
    const { data: order, error: orderError } = await supabase.from("orders").insert({
      order_number: orderNumber,
      user_id: user.id,
      event_id: state.eventId,
      buyer_name: form.buyer_name,
      buyer_email: form.buyer_email,
      buyer_phone: form.buyer_phone || null,
      total_amount: grandTotal as any,
      platform_fee: platformFee as any,
      status: "paid" as any,
      paid_at: new Date().toISOString(),
    } as any).select().single();

    if (orderError || !order) {
      setLoading(false);
      toast.error("Gagal membuat pesanan: " + (orderError?.message || "Unknown error"));
      return;
    }

    // Create order items and tickets
    for (const item of state.items) {
      const { data: orderItem, error: itemError } = await supabase.from("order_items").insert({
        order_id: order.id,
        ticket_category_id: item.categoryId,
        quantity: item.quantity as any,
        unit_price: item.price as any,
      } as any).select().single();

      if (itemError || !orderItem) continue;

      // Create individual tickets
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

      // Update sold count - best effort
      try {
        await (supabase as any).rpc("increment_sold", { cat_id: item.categoryId, qty: item.quantity });
      } catch {
        // skip if function doesn't exist
      }
    }

    // Send purchase confirmation email
    try {
      await supabase.functions.invoke("send-purchase-email", {
        body: {
          orderNumber,
          buyerName: form.buyer_name,
          buyerEmail: form.buyer_email,
          eventTitle: state.eventTitle,
          items: state.items,
          totalAmount: grandTotal,
        },
      });
    } catch {
      // Email is best-effort, don't block checkout
    }

    setLoading(false);
    navigate("/checkout/success", {
      state: { orderNumber, eventTitle: state.eventTitle, grandTotal, items: state.items },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs md:text-sm text-muted-foreground mb-6 flex-wrap">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to={`/event/${state.eventSlug}`} className="hover:text-foreground transition-colors">{state.eventTitle}</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">Checkout</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Form or Confirmation */}
          <div className="lg:col-span-2">
            {step === "form" ? (
              <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-lg font-bold text-foreground mb-4">Data Pembeli</h2>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm text-foreground">Nama Lengkap *</Label>
                    <Input value={form.buyer_name} onChange={(e) => setForm(f => ({ ...f, buyer_name: e.target.value }))} required className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground">Email *</Label>
                    <Input type="email" value={form.buyer_email} onChange={(e) => setForm(f => ({ ...f, buyer_email: e.target.value }))} required className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground">No. Telepon</Label>
                    <Input value={form.buyer_phone} onChange={(e) => setForm(f => ({ ...f, buyer_phone: e.target.value }))} placeholder="08xxxxxxxxxx" className="mt-1" />
                  </div>
                  <Button onClick={() => { if (!form.buyer_name || !form.buyer_email) { toast.error("Lengkapi data pembeli"); return; } setStep("confirm"); }} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold mt-2">
                    Lanjut ke Konfirmasi
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-lg font-bold text-foreground mb-4">Konfirmasi Pesanan</h2>
                <div className="space-y-3 text-sm mb-6">
                  <div className="flex justify-between"><span className="text-muted-foreground">Nama</span><span className="text-foreground font-medium">{form.buyer_name}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="text-foreground font-medium">{form.buyer_email}</span></div>
                  {form.buyer_phone && <div className="flex justify-between"><span className="text-muted-foreground">Telepon</span><span className="text-foreground font-medium">{form.buyer_phone}</span></div>}
                </div>
                <div className="border-t border-border pt-4 space-y-2">
                  {state.items.map((item) => (
                    <div key={item.categoryId} className="flex justify-between text-sm">
                      <span className="text-foreground">{item.categoryName} x{item.quantity}</span>
                      <span className="text-foreground font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-2 border-t border-border">
                    <span className="text-muted-foreground">Biaya layanan (3%)</span>
                    <span className="text-foreground">{formatPrice(platformFee)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-border">
                    <span className="text-foreground">Total</span>
                    <span className="text-price">{formatPrice(grandTotal)}</span>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <Button onClick={() => setStep("form")} variant="outline">Kembali</Button>
                  <Button onClick={handleSubmit} disabled={loading} className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Bayar Sekarang"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div>
            <div className="bg-card rounded-xl border border-border overflow-hidden lg:sticky lg:top-20">
              <div className="p-4 bg-navbar">
                <h3 className="text-sm font-bold text-navbar-foreground">Ringkasan Pesanan</h3>
              </div>
              <div className="p-4 space-y-3">
                <p className="font-semibold text-foreground text-sm">{state.eventTitle}</p>
                {state.items.map((item) => (
                  <div key={item.categoryId} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.categoryName} x{item.quantity}</span>
                    <span className="text-foreground">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-3 flex justify-between text-sm">
                  <span className="text-muted-foreground">Biaya layanan</span>
                  <span className="text-foreground">{formatPrice(platformFee)}</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between font-bold">
                  <span className="text-foreground">Total</span>
                  <span className="text-price">{formatPrice(grandTotal)}</span>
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
