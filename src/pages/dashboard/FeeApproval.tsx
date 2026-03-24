import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, CheckCircle2, XCircle, Percent, Search } from "lucide-react";
import { motion } from "framer-motion";
import { formatDateShort } from "@/lib/events";
import ConfirmDialog from "@/components/ConfirmDialog";

const FeeApproval = () => {
  const { user, role } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] = useState<any>(null);
  const [rejectTarget, setRejectTarget] = useState<any>(null);

  const { data: events, isLoading } = useQuery({
    queryKey: ["fee-approval-events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("id, title, slug, organizer_id, organizer_name, platform_fee_percent, fee_status, event_date, created_at")
        .eq("fee_status", "pending_approval" as any)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: role === "superadmin",
  });

  const sendFeeNotification = async (organizerId: string, eventTitle: string, feePercent: number, action: "approved" | "rejected") => {
    try {
      const { data: profile } = await supabase.from("profiles").select("phone, full_name").eq("user_id", organizerId).single();
      if (!profile?.phone) return;
      const message = action === "approved"
        ? `✅ *Fee Platform Disetujui*\n\nHalo ${profile.full_name || "Merchant"},\n\nFee platform sebesar *${feePercent}%* untuk event *${eventTitle}* telah *disetujui* oleh admin.\n\nTerima kasih! 🎉`
        : `❌ *Fee Platform Ditolak*\n\nHalo ${profile.full_name || "Merchant"},\n\nPermintaan fee platform sebesar *${feePercent}%* untuk event *${eventTitle}* telah *ditolak*.\n\nFee dikembalikan ke default *3%*.\n\nSilakan hubungi admin untuk info lebih lanjut.`;
      await supabase.functions.invoke("send-whatsapp", { body: { phone: profile.phone, message } });
    } catch (err) {
      console.error("Failed to send WA notification:", err);
    }
  };

  const handleApprove = async (event: any) => {
    setProcessingId(event.id);
    const { error } = await supabase
      .from("events")
      .update({ fee_status: "approved" } as any)
      .eq("id", event.id);
    setProcessingId(null);
    if (error) toast.error("Gagal approve: " + error.message);
    else {
      toast.success("Fee berhasil di-approve!");
      sendFeeNotification(event.organizer_id, event.title, event.platform_fee_percent, "approved");
      queryClient.invalidateQueries({ queryKey: ["fee-approval-events"] });
    }
  };

  const handleReject = async (event: any) => {
    setProcessingId(event.id);
    const { error } = await supabase
      .from("events")
      .update({ fee_status: "rejected", platform_fee_percent: 3.00 } as any)
      .eq("id", event.id);
    setProcessingId(null);
    if (error) toast.error("Gagal reject: " + error.message);
    else {
      toast.success("Fee ditolak, dikembalikan ke default 3%");
      sendFeeNotification(event.organizer_id, event.title, event.platform_fee_percent, "rejected");
      queryClient.invalidateQueries({ queryKey: ["fee-approval-events"] });
    }
  };

  const filtered = events?.filter((e: any) =>
    !search || e.title?.toLowerCase().includes(search.toLowerCase()) || e.organizer_name?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (role !== "superadmin") return <p className="text-muted-foreground p-8">Akses ditolak</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Persetujuan Fee Platform</h1>
      <p className="text-sm text-muted-foreground mb-6">Approve atau tolak request fee khusus dari merchant</p>

      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari event atau merchant..." className="pl-9 h-10 rounded-xl" />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-border shadow-[var(--shadow-card)]">
          <CheckCircle2 className="w-10 h-10 text-available mx-auto mb-3" />
          <p className="text-foreground font-medium">Tidak ada request fee yang menunggu</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((event: any, i: number) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{event.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Organizer: {event.organizer_name} • {formatDateShort(event.event_date)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Percent className="w-4 h-4 text-primary" />
                  <span className="text-sm font-bold text-primary">{event.platform_fee_percent}%</span>
                  <span className="text-xs text-muted-foreground">fee yang diminta</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  onClick={() => setApproveTarget(event)}
                  disabled={processingId === event.id}
                  className="rounded-xl bg-available text-white hover:bg-available/90 gap-1.5"
                >
                  {processingId === event.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRejectTarget(event)}
                  disabled={processingId === event.id}
                  className="rounded-xl hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" /> Tolak
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      <ConfirmDialog
        open={!!approveTarget}
        onOpenChange={(open) => { if (!open) setApproveTarget(null); }}
        title="Approve Fee?"
        description={`Fee platform ${approveTarget?.platform_fee_percent}% untuk event "${approveTarget?.title}" akan disetujui.`}
        confirmLabel="Ya, Approve"
        onConfirm={() => handleApprove(approveTarget)}
      />
      <ConfirmDialog
        open={!!rejectTarget}
        onOpenChange={(open) => { if (!open) setRejectTarget(null); }}
        title="Tolak Fee?"
        description={`Fee platform ${rejectTarget?.platform_fee_percent}% untuk event "${rejectTarget?.title}" akan ditolak dan dikembalikan ke default 3%.`}
        confirmLabel="Ya, Tolak"
        variant="destructive"
        onConfirm={() => handleReject(rejectTarget)}
      />
    </div>
  );
};

export default FeeApproval;
