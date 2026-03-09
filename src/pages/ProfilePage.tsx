import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Ticket, Loader2, Calendar, MapPin, QrCode } from "lucide-react";
import { formatPrice, formatDateShort } from "@/lib/events";

const ProfilePage = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"profile" | "tickets">("profile");
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [tickets, setTickets] = useState<any[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [user, authLoading, navigate]);

  // Load profile
  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) setProfile({ full_name: data.full_name || "", phone: data.phone || "" });
    });
  }, [user]);

  // Load tickets with order and event info
  useEffect(() => {
    if (!user) return;
    setTicketsLoading(true);
    supabase
      .from("orders")
      .select("*, order_items(*, ticket_categories(name, price), tickets(id, qr_code, status, holder_name))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setTickets(data || []);
        setTicketsLoading(false);
      });
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      full_name: profile.full_name,
      phone: profile.phone,
    }).eq("user_id", user.id);
    setSaving(false);
    if (error) toast.error("Gagal menyimpan profil");
    else toast.success("Profil berhasil disimpan");
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-6">Akun Saya</h1>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-border">
          <button onClick={() => setTab("profile")} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === "profile" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            <User className="w-4 h-4" /> Profil
          </button>
          <button onClick={() => setTab("tickets")} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === "tickets" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            <Ticket className="w-4 h-4" /> Tiket Saya
          </button>
        </div>

        {tab === "profile" && (
          <div className="max-w-lg">
            <div className="bg-card rounded-xl border border-border p-6 space-y-4">
              <div>
                <Label className="text-sm text-foreground">Email</Label>
                <Input value={user.email || ""} disabled className="mt-1 bg-muted" />
              </div>
              <div>
                <Label className="text-sm text-foreground">Nama Lengkap</Label>
                <Input value={profile.full_name} onChange={(e) => setProfile(p => ({ ...p, full_name: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm text-foreground">No. Telepon</Label>
                <Input value={profile.phone} onChange={(e) => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="08xxxxxxxxxx" className="mt-1" />
              </div>
              <div className="flex gap-3 pt-2">
                <Button onClick={handleSaveProfile} disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan"}
                </Button>
                <Button variant="outline" onClick={signOut}>Keluar</Button>
              </div>
            </div>
          </div>
        )}

        {tab === "tickets" && (
          <div>
            {ticketsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : tickets.length === 0 ? (
              <div className="text-center py-16 bg-card rounded-xl border border-border">
                <Ticket className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-1">Belum ada tiket</p>
                <p className="text-sm text-muted-foreground">Tiket yang kamu beli akan muncul di sini</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tickets.map((order: any) => (
                  <div key={order.id} className="bg-card rounded-xl border border-border overflow-hidden">
                    <div className="p-4 bg-muted/30 border-b border-border flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs text-muted-foreground">Order #{order.order_number}</span>
                        <p className="text-sm font-semibold text-foreground">{formatDateShort(order.created_at)}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${order.status === "paid" ? "bg-green-100 text-green-700" : order.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="p-4 space-y-3">
                      {order.order_items?.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <div>
                            <p className="font-medium text-foreground">{item.ticket_categories?.name}</p>
                            <p className="text-xs text-muted-foreground">{item.quantity}x {formatPrice(item.unit_price)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.tickets?.map((t: any) => (
                              <div key={t.id} className="flex items-center gap-1 text-xs text-muted-foreground">
                                <QrCode className="w-3 h-3" />
                                <span className={t.status === "active" ? "text-available" : "text-muted-foreground"}>{t.status}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-border flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total</span>
                        <span className="font-bold text-price">{formatPrice(order.total_amount)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default ProfilePage;
