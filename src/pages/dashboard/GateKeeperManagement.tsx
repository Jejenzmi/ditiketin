import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UserPlus, Trash2, ScanLine, Shield } from "lucide-react";
import { motion } from "framer-motion";
import ConfirmDialog from "@/components/ConfirmDialog";

interface GateKeeper {
  id: string;
  name: string;
  user_id: string;
  event_id: string;
  created_at: string;
}

interface EventOption {
  id: string;
  title: string;
}

const GateKeeperManagement = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventOption[]>([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [gateKeepers, setGateKeepers] = useState<GateKeeper[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // New gate keeper form
  const [gkName, setGkName] = useState("");
  const [gkEmail, setGkEmail] = useState("");
  const [gkPassword, setGkPassword] = useState("");

  // Fetch merchant's events
  useEffect(() => {
    if (!user) return;
    const fetchEvents = async () => {
      const { data } = await supabase
        .from("events")
        .select("id, title")
        .eq("organizer_id", user.id)
        .order("event_date", { ascending: false });
      setEvents(data || []);
      if (data && data.length > 0 && !selectedEvent) {
        setSelectedEvent(data[0].id);
      }
      setLoading(false);
    };
    fetchEvents();
  }, [user]);

  // Fetch gate keepers for selected event
  useEffect(() => {
    if (!selectedEvent) return;
    const fetchGK = async () => {
      const { data } = await supabase
        .from("gate_keepers")
        .select("*")
        .eq("event_id", selectedEvent)
        .order("created_at", { ascending: false });
      setGateKeepers(data || []);
    };
    fetchGK();
  }, [selectedEvent]);

  const handleCreateGateKeeper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gkName.trim() || !gkEmail.trim() || !gkPassword.trim()) {
      toast.error("Semua field wajib diisi");
      return;
    }
    if (gkPassword.length < 6) {
      toast.error("Password minimal 6 karakter");
      return;
    }
    if (!selectedEvent) {
      toast.error("Pilih event terlebih dahulu");
      return;
    }

    setCreating(true);

    // Call edge function to create gate keeper account
    const { data, error } = await supabase.functions.invoke("create-gate-keeper", {
      body: {
        name: gkName,
        email: gkEmail,
        password: gkPassword,
        event_id: selectedEvent,
        merchant_id: user?.id,
      },
    });

    setCreating(false);

    if (error || data?.error) {
      toast.error(data?.error || error?.message || "Gagal membuat akun gate keeper");
      return;
    }

    toast.success("Gate keeper berhasil dibuat!");
    setGkName("");
    setGkEmail("");
    setGkPassword("");

    // Refresh list
    const { data: refreshed } = await supabase
      .from("gate_keepers")
      .select("*")
      .eq("event_id", selectedEvent)
      .order("created_at", { ascending: false });
    setGateKeepers(refreshed || []);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await supabase.from("gate_keepers").delete().eq("id", deleteTarget.id);
    if (error) {
      toast.error("Gagal menghapus gate keeper");
      return;
    }
    setGateKeepers((prev) => prev.filter((gk) => gk.id !== deleteTarget.id));
    toast.success("Gate keeper dihapus");
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-7 h-7 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <ScanLine className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground font-display">Gate Keeper</h1>
            <p className="text-sm text-muted-foreground">Kelola penjaga tiket masuk untuk event kamu</p>
          </div>
        </div>
      </motion.div>

      {events.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-8 text-center shadow-sm">
          <p className="text-muted-foreground">Belum ada event. Buat event terlebih dahulu.</p>
        </div>
      ) : (
        <>
          {/* Event selector */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-foreground">Pilih Event</Label>
            <select
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="w-full h-11 rounded-xl bg-muted/50 border border-border px-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Create form */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-primary" /> Buat Akun Gate Keeper
              </h3>
              <form onSubmit={handleCreateGateKeeper} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground">Nama</Label>
                  <Input value={gkName} onChange={(e) => setGkName(e.target.value)} placeholder="Nama penjaga" className="h-11 rounded-xl bg-muted/50" required />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground">Email</Label>
                  <Input type="email" value={gkEmail} onChange={(e) => setGkEmail(e.target.value)} placeholder="email@contoh.com" className="h-11 rounded-xl bg-muted/50" required />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-foreground">Password</Label>
                  <Input type="password" value={gkPassword} onChange={(e) => setGkPassword(e.target.value)} placeholder="Min 6 karakter" className="h-11 rounded-xl bg-muted/50" required />
                </div>
                <Button type="submit" disabled={creating} className="w-full h-11 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20 active:scale-[0.98]">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Buat Gate Keeper"}
                </Button>
              </form>
            </div>

            {/* Gate keepers list */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Shield className="w-4 h-4 text-accent" /> Daftar Gate Keeper
              </h3>
              {gateKeepers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  Belum ada gate keeper untuk event ini
                </div>
              ) : (
                <div className="space-y-2">
                  {gateKeepers.map((gk) => (
                    <div key={gk.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/50">
                      <div>
                        <p className="text-sm font-medium text-foreground">{gk.name}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">{gk.user_id.slice(0, 12)}...</p>
                      </div>
                      <button
                        onClick={() => setDeleteTarget({ id: gk.id, name: gk.name })}
                        className="p-2 rounded-lg text-destructive/60 hover:text-destructive hover:bg-destructive/10 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Hapus Gate Keeper?"
        description={`Gate keeper "${deleteTarget?.name}" akan dihapus dari event ini.`}
        confirmLabel="Ya, Hapus"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default GateKeeperManagement;
