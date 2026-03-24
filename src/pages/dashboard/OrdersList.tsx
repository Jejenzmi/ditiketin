import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/events";
import { Search, ChevronLeft, MessageCircle, Loader2, ShoppingBag, Phone, Mail, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { motion } from "framer-motion";

const OrdersList = () => {
  const { id: eventId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [sendingWA, setSendingWA] = useState<string | null>(null);

  const { data: event } = useQuery({
    queryKey: ["event-detail-orders", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", eventId!)
        .eq("organizer_id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!eventId && !!user,
  });

  const { data: orders, isLoading } = useQuery({
    queryKey: ["event-orders", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*, ticket_categories(name))")
        .eq("event_id", eventId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!eventId,
  });

  const filteredOrders = orders?.filter((order: any) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      order.buyer_name?.toLowerCase().includes(q) ||
      order.buyer_email?.toLowerCase().includes(q) ||
      order.buyer_phone?.includes(q) ||
      order.order_number?.toLowerCase().includes(q)
    );
  }) || [];

  const handleResendWA = async (order: any) => {
    if (!order.buyer_phone) {
      toast.error("Pembeli tidak memiliki nomor WhatsApp");
      return;
    }

    setSendingWA(order.id);
    try {
      const ticketDetails = (order.order_items || [])
        .map((item: any) => `• ${item.ticket_categories?.name || "Tiket"} x${item.quantity}`)
        .join("\n");

      const message =
        `🎫 *Konfirmasi Pembelian Tiket*\n\n` +
        `Halo *${order.buyer_name}*,\n` +
        `Berikut detail pembelian tiket kamu di *Ditiketin*:\n\n` +
        `📌 *Event:* ${event?.title || "-"}\n` +
        `🔢 *No. Pesanan:* ${order.order_number}\n\n` +
        `🎟️ *Detail Tiket:*\n${ticketDetails}\n\n` +
        `💰 *Total:* ${formatPrice(order.total_amount)}\n\n` +
        `Tunjukkan QR code tiket saat memasuki venue.\n` +
        `Terima kasih! 🙏`;

      const { error } = await supabase.functions.invoke("send-whatsapp", {
        body: { phone: order.buyer_phone, message },
      });

      if (error) throw error;
      toast.success(`Notifikasi WhatsApp berhasil dikirim ke ${order.buyer_name}`);
    } catch (err) {
      console.error("Failed to send WA:", err);
      toast.error("Gagal mengirim notifikasi WhatsApp");
    } finally {
      setSendingWA(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/events"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Kembali ke Event
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
            <ShoppingBag className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Daftar Pesanan</h1>
            {event && <p className="text-sm text-muted-foreground">{event.title}</p>}
          </div>
        </div>
        <Badge variant="secondary" className="text-sm bg-primary/10 text-primary border-0 w-fit">
          {filteredOrders.length} pesanan
        </Badge>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, telepon, atau no. pesanan..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-border bg-card overflow-hidden shadow-[var(--shadow-card)]"
      >
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Memuat pesanan...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-3">
              <ShoppingBag className="w-7 h-7 text-primary" />
            </div>
            <p className="text-muted-foreground font-medium">Belum ada pesanan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="text-xs font-semibold text-muted-foreground">No. Pesanan</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Pembeli</TableHead>
                  <TableHead className="hidden md:table-cell text-xs font-semibold text-muted-foreground">Kontak</TableHead>
                  <TableHead className="hidden sm:table-cell text-xs font-semibold text-muted-foreground">Tiket</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Total</TableHead>
                  <TableHead className="hidden md:table-cell text-xs font-semibold text-muted-foreground">Waktu</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Status</TableHead>
                  <TableHead className="text-right text-xs font-semibold text-muted-foreground">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order: any) => (
                  <TableRow key={order.id} className="hover:bg-primary/[0.02] transition-colors">
                    <TableCell className="font-mono text-xs text-foreground">{order.order_number}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="font-medium text-foreground text-sm">{order.buyer_name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="w-3 h-3" /> {order.buyer_email}
                        </div>
                        {order.buyer_phone && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Phone className="w-3 h-3" /> {order.buyer_phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <div className="space-y-0.5">
                        {(order.order_items || []).map((item: any) => (
                          <div key={item.id} className="text-xs text-muted-foreground">
                            {item.ticket_categories?.name} x{item.quantity}
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-accent text-sm">{formatPrice(order.total_amount)}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`text-xs border-0 ${
                          order.status === "paid"
                            ? "bg-available/10 text-available"
                            : order.status === "pending"
                            ? "bg-accent/10 text-accent"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleResendWA(order)}
                        disabled={!order.buyer_phone || sendingWA === order.id}
                        title={order.buyer_phone ? "Kirim ulang notifikasi WhatsApp" : "Tidak ada nomor WhatsApp"}
                        className="hover:bg-green-500/10 hover:text-green-600"
                      >
                        {sendingWA === order.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <MessageCircle className="w-4 h-4" />
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default OrdersList;
