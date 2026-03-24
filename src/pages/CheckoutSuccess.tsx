import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckCircle, ArrowRight, Ticket, PartyPopper, Loader2, Clock } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { motion } from "framer-motion";

interface SuccessState {
  orderNumber: string;
  eventTitle: string;
  grandTotal: number;
  items: { categoryName: string; quantity: number; price: number }[];
}

const CheckoutSuccess = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const state = location.state as SuccessState | null;
  const orderFromUrl = searchParams.get("order");

  const [orderData, setOrderData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // If redirected from Flip (no state), load order from URL param
  useEffect(() => {
    if (!state && orderFromUrl) {
      setLoading(true);
      supabase
        .from("orders")
        .select("*, order_items(*, ticket_categories(name, price))")
        .eq("order_number", orderFromUrl)
        .single()
        .then(({ data }) => {
          setOrderData(data);
          setLoading(false);
        });
    }
  }, [state, orderFromUrl]);

  const isPending = orderData?.status === "pending";
  const orderNumber = state?.orderNumber || orderData?.order_number || orderFromUrl;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12 md:py-20 flex items-center justify-center">
        <motion.div
          className="max-w-md w-full"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div className="relative overflow-hidden bg-card rounded-2xl border border-border p-8 text-center shadow-[var(--shadow-card)]">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-primary" />

            <div className="absolute top-4 left-6 w-2 h-2 rounded-full bg-accent/30 animate-pulse" />
            <div className="absolute top-8 right-10 w-1.5 h-1.5 rounded-full bg-primary/30 animate-pulse" style={{ animationDelay: "0.5s" }} />
            <div className="absolute top-6 right-24 w-1 h-1 rounded-full bg-accent/20 animate-pulse" style={{ animationDelay: "1s" }} />

            {loading ? (
              <div className="py-10 flex flex-col items-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                <p className="text-sm text-muted-foreground">Memuat data pesanan...</p>
              </div>
            ) : isPending ? (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mx-auto mb-5"
                >
                  <Clock className="w-9 h-9 text-accent" />
                </motion.div>

                <h1 className="text-2xl font-bold text-foreground mb-1 font-display">Menunggu Pembayaran</h1>
                <p className="text-sm text-muted-foreground mb-6">
                  Pesanan kamu sedang menunggu konfirmasi pembayaran
                </p>

                {orderNumber && (
                  <div className="bg-muted/50 rounded-xl p-5 text-left mb-6 border border-border/50">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">No. Pesanan</span>
                      <span className="font-mono font-semibold text-foreground text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-lg">{orderNumber}</span>
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mb-6">
                  Kamu akan menerima notifikasi WhatsApp setelah pembayaran dikonfirmasi.
                </p>

                <div className="space-y-3">
                  <Link to="/profile" className="flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-md shadow-primary/20">
                    <Ticket className="w-4 h-4" /> Lihat Pesanan Saya <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/" className="block w-full px-5 py-3 rounded-xl border border-border text-foreground text-sm font-medium hover:bg-primary/5 hover:border-primary/30 transition-all">
                    Kembali ke Beranda
                  </Link>
                </div>
              </>
            ) : (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-available/20 to-available/5 flex items-center justify-center mx-auto mb-5"
                >
                  <CheckCircle className="w-9 h-9 text-available" />
                </motion.div>

                <h1 className="text-2xl font-bold text-foreground mb-1 font-display">Pembayaran Berhasil!</h1>
                <p className="text-sm text-muted-foreground mb-6 flex items-center justify-center gap-1">
                  Tiket kamu sudah siap <PartyPopper className="w-4 h-4 text-accent" />
                </p>

                {(state || orderData) && (
                  <div className="bg-muted/50 rounded-xl p-5 text-left mb-6 space-y-3 border border-border/50">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">No. Pesanan</span>
                      <span className="font-mono font-semibold text-foreground text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-lg">{orderNumber}</span>
                    </div>
                    {state?.eventTitle && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Event</span>
                        <span className="font-medium text-foreground text-right max-w-[180px] truncate">{state.eventTitle}</span>
                      </div>
                    )}
                    <div className="border-t border-border pt-3 space-y-2">
                      {state?.items?.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{item.categoryName} x{item.quantity}</span>
                          <span className="text-foreground">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                      {!state && orderData?.order_items?.map((item: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{item.ticket_categories?.name} x{item.quantity}</span>
                          <span className="text-foreground">{formatPrice(item.unit_price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border pt-3 flex justify-between font-bold text-sm">
                      <span className="text-foreground">Total</span>
                      <span className="text-accent">{formatPrice(state?.grandTotal || orderData?.total_amount || 0)}</span>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <Link to="/profile" className="flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-md shadow-primary/20">
                    <Ticket className="w-4 h-4" /> Lihat Tiket Saya <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/" className="block w-full px-5 py-3 rounded-xl border border-border text-foreground text-sm font-medium hover:bg-primary/5 hover:border-primary/30 transition-all">
                    Kembali ke Beranda
                  </Link>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
};

export default CheckoutSuccess;
