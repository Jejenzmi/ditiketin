import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice, formatDateShort } from "@/lib/events";
import { Search, Loader2, Clock, CheckCircle2, XCircle, AlertTriangle, Ticket, QrCode } from "lucide-react";
import { motion } from "framer-motion";

const statusConfig: Record<string, { icon: any; label: string; color: string; bg: string }> = {
  pending: { icon: Clock, label: "Menunggu Pembayaran", color: "text-primary", bg: "bg-primary/10" },
  paid: { icon: CheckCircle2, label: "Terbayar", color: "text-available", bg: "bg-available/10" },
  expired: { icon: AlertTriangle, label: "Kadaluarsa", color: "text-muted-foreground", bg: "bg-muted" },
  cancelled: { icon: XCircle, label: "Dibatalkan", color: "text-destructive", bg: "bg-destructive/10" },
  refunded: { icon: XCircle, label: "Refund", color: "text-accent-foreground", bg: "bg-accent/10" },
};

const OrderStatusPage = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  const fetchOrder = async (num?: string) => {
    const query = num || orderNumber.trim();
    if (!query) return;
    setLoading(true);
    setNotFound(false);
    setOrder(null);

    const { data, error } = await supabase
      .from("orders")
      .select("*, events(title, slug, image_url, venue_name, event_date), order_items(*, ticket_categories(name, price), tickets(id, qr_code, status))")
      .eq("order_number", query)
      .single();

    setLoading(false);
    if (error || !data) {
      setNotFound(true);
    } else {
      setOrder(data);
    }
  };

  // Realtime subscription
  useEffect(() => {
    if (!order) return;
    const channel = supabase
      .channel(`order-status-${order.id}`)
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "orders",
        filter: `id=eq.${order.id}`,
      }, (payload) => {
        setOrder((prev: any) => prev ? { ...prev, ...payload.new } : prev);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [order?.id]);

  // Check URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const num = params.get("order");
    if (num) {
      setOrderNumber(num);
      fetchOrder(num);
    }
  }, []);

  const config = order ? statusConfig[order.status] || statusConfig.pending : null;
  const StatusIcon = config?.icon || Clock;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 mb-4">
              <Search className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">Cek Status Pembayaran</h1>
            <p className="text-sm text-muted-foreground mt-1">Masukkan nomor order untuk melihat status pembayaran secara realtime</p>
          </div>

          {/* Search */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-card)] mb-6">
            <Label className="text-sm text-foreground font-medium">Nomor Order</Label>
            <div className="flex gap-3 mt-2">
              <Input
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="Contoh: DTK2603241530ABCD"
                className="h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono"
                onKeyDown={(e) => e.key === "Enter" && fetchOrder()}
              />
              <Button onClick={() => fetchOrder()} disabled={loading || !orderNumber.trim()} className="h-11 px-5 rounded-xl bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Not Found */}
          {notFound && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12 bg-card rounded-2xl border border-border shadow-[var(--shadow-card)]">
              <XCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
              <p className="text-foreground font-semibold">Order tidak ditemukan</p>
              <p className="text-sm text-muted-foreground mt-1">Pastikan nomor order yang kamu masukkan benar</p>
            </motion.div>
          )}

          {/* Order Result */}
          {order && config && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
              {/* Status Card */}
              <div className="relative overflow-hidden bg-card rounded-2xl border border-border shadow-[var(--shadow-card)]">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
                <div className="p-6 text-center">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${config.bg} mb-3`}>
                    <StatusIcon className={`w-8 h-8 ${config.color}`} />
                  </div>
                  <h2 className={`text-lg font-bold ${config.color}`}>{config.label}</h2>
                  <p className="text-xs text-muted-foreground font-mono mt-1">#{order.order_number}</p>
                  {order.status === "pending" && (
                    <div className="mt-3 flex items-center justify-center gap-2 text-xs text-primary">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      Menunggu update realtime...
                    </div>
                  )}
                  {order.status === "pending" && order.flip_link_url && (
                    <a href={order.flip_link_url} target="_blank" rel="noopener noreferrer" className="inline-block mt-4">
                      <Button className="h-10 rounded-xl bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20">
                        Bayar Sekarang
                      </Button>
                    </a>
                  )}
                </div>
              </div>

              {/* Event Info */}
              <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-card)]">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Detail Event</h3>
                <p className="font-semibold text-foreground">{(order as any).events?.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{(order as any).events?.venue_name} • {(order as any).events?.event_date ? formatDateShort((order as any).events.event_date) : "-"}</p>
              </div>

              {/* Buyer Info */}
              <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-card)]">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Info Pembeli</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Nama</span><span className="text-foreground font-medium">{order.buyer_name}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="text-foreground font-medium">{order.buyer_email}</span></div>
                  {order.buyer_phone && <div className="flex justify-between"><span className="text-muted-foreground">Telepon</span><span className="text-foreground font-medium">{order.buyer_phone}</span></div>}
                  <div className="flex justify-between"><span className="text-muted-foreground">Tanggal Order</span><span className="text-foreground font-medium">{formatDateShort(order.created_at)}</span></div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-card)]">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Detail Pesanan</h3>
                <div className="space-y-3">
                  {order.order_items?.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium text-foreground">{item.ticket_categories?.name}</p>
                        <p className="text-xs text-muted-foreground">{item.quantity}x {formatPrice(item.unit_price)}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        {item.tickets?.map((t: any) => (
                          <div key={t.id} className="flex items-center gap-1 text-xs">
                            <QrCode className="w-3 h-3 text-muted-foreground" />
                            <span className={t.status === "active" ? "text-available font-medium" : "text-muted-foreground"}>{t.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-border flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total</span>
                    <span className="font-bold text-accent text-base">{formatPrice(order.total_amount)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
      <Footer />
    </div>
  );
};

export default OrderStatusPage;
