import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Ticket, Loader2, QrCode, Search, X, Mail, Phone, Save, LogOut } from "lucide-react";
import { formatPrice, formatDateShort } from "@/lib/events";
import { motion } from "framer-motion";

const statusOptions = [
  { value: "all", label: "Semua Status" },
  { value: "paid", label: "Terbayar" },
  { value: "pending", label: "Menunggu" },
  { value: "expired", label: "Kadaluarsa" },
  { value: "cancelled", label: "Dibatalkan" },
  { value: "refunded", label: "Refund" },
];

const statusBadge = (status: string) => {
  switch (status) {
    case "paid": return "bg-available/15 text-available";
    case "pending": return "bg-primary/15 text-primary";
    case "expired": return "bg-muted text-muted-foreground";
    case "cancelled": return "bg-destructive/15 text-destructive";
    case "refunded": return "bg-accent/15 text-accent-foreground";
    default: return "bg-muted text-muted-foreground";
  }
};

const ProfilePage = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"profile" | "tickets">("profile");
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) setProfile({ full_name: data.full_name || "", phone: data.phone || "" });
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setTicketsLoading(true);
    supabase
      .from("orders")
      .select("*, events(title, slug), order_items(*, ticket_categories(name, price), tickets(id, qr_code, status, holder_name))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data || []);
        setTicketsLoading(false);
      });
  }, [user]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (dateFrom && new Date(order.created_at) < new Date(dateFrom)) return false;
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59);
        if (new Date(order.created_at) > end) return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchOrder = order.order_number?.toLowerCase().includes(q);
        const matchItem = order.order_items?.some((item: any) =>
          item.ticket_categories?.name?.toLowerCase().includes(q) ||
          item.tickets?.some((t: any) => t.holder_name?.toLowerCase().includes(q))
        );
        if (!matchOrder && !matchItem) return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery, dateFrom, dateTo]);

  const hasActiveFilters = statusFilter !== "all" || searchQuery || dateFrom || dateTo;
  const clearFilters = () => { setStatusFilter("all"); setSearchQuery(""); setDateFrom(""); setDateTo(""); };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: profile.full_name, phone: profile.phone }).eq("user_id", user.id);
    setSaving(false);
    if (error) toast.error("Gagal menyimpan profil");
    else toast.success("Profil berhasil disimpan");
  };

  if (authLoading || !user) return null;

  const initials = (profile.full_name || user.email || "U").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center text-primary font-bold text-xl font-display">
              {initials}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground font-display">Akun Saya</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-8 bg-muted/50 p-1 rounded-xl w-fit">
            {[
              { key: "profile" as const, label: "Profil", icon: User },
              { key: "tickets" as const, label: "Tiket Saya", icon: Ticket },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  tab === t.key
                    ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            ))}
          </div>

          {/* Profile Tab */}
          {tab === "profile" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-lg"
            >
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8 shadow-[var(--shadow-card)] space-y-5">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-foreground">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input value={user.email || ""} disabled className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-foreground">Nama Lengkap</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      value={profile.full_name}
                      onChange={(e) => setProfile(p => ({ ...p, full_name: e.target.value }))}
                      className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-foreground">No. Telepon</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      value={profile.phone}
                      onChange={(e) => setProfile(p => ({ ...p, phone: e.target.value }))}
                      placeholder="08xxxxxxxxxx"
                      className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-3">
                  <Button onClick={handleSaveProfile} disabled={saving} className="h-11 rounded-xl font-semibold gap-2 bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Simpan</>}
                  </Button>
                  <Button variant="outline" onClick={signOut} className="h-11 rounded-xl gap-2 hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive">
                    <LogOut className="w-4 h-4" /> Keluar
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tickets Tab */}
          {tab === "tickets" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Filters */}
              <div className="rounded-2xl border border-border bg-card p-4 md:p-5 mb-5 shadow-[var(--shadow-card)]">
                <div className="flex flex-wrap gap-3 items-end">
                  <div className="flex-1 min-w-[180px]">
                    <Label className="text-xs text-muted-foreground">Cari</Label>
                    <div className="relative mt-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="No. order, nama tiket..." className="pl-9 h-10 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                    </div>
                  </div>
                  <div className="min-w-[140px]">
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-xl border border-border bg-muted/50 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-background transition-all">
                      {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="min-w-[130px]">
                    <Label className="text-xs text-muted-foreground">Dari Tanggal</Label>
                    <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="mt-1 h-10 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                  <div className="min-w-[130px]">
                    <Label className="text-xs text-muted-foreground">Sampai Tanggal</Label>
                    <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="mt-1 h-10 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                  {hasActiveFilters && (
                    <button onClick={clearFilters} className="flex items-center gap-1 px-3 py-2 rounded-xl bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors h-10">
                      <X className="w-3 h-3" /> Reset
                    </button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-3">{filteredOrders.length} pesanan ditemukan</p>
              </div>

              {ticketsLoading ? (
                <div className="flex justify-center py-16">
                  <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-20 rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 mb-4">
                    <Ticket className="w-7 h-7 text-primary" />
                  </div>
                  <p className="text-foreground font-medium mb-1">{orders.length === 0 ? "Belum ada tiket" : "Tidak ada pesanan yang cocok"}</p>
                  <p className="text-sm text-muted-foreground">{orders.length === 0 ? "Tiket yang kamu beli akan muncul di sini" : "Coba ubah filter pencarian"}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order: any, i: number) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:border-primary/20 transition-all"
                    >
                      <div className="p-4 md:p-5 bg-muted/30 border-b border-border flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs text-muted-foreground font-mono">#{order.order_number}</span>
                          <p className="text-sm font-semibold text-foreground">{(order as any).events?.title || "Event"}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{formatDateShort(order.created_at)}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${statusBadge(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="p-4 md:p-5 space-y-3">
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
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
      <Footer />
    </div>
  );
};

export default ProfilePage;
