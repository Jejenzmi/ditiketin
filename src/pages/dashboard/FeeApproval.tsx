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

const FeeApproval = () => {
  const { user, role } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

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

  const handleApprove = async (eventId: string) => {
    setProcessingId(eventId);
    const { error } = await supabase
      .from("events")
      .update({ fee_status: "approved" } as any)
      .eq("id", eventId);
    setProcessingId(null);
    if (error) toast.error("Gagal approve: " + error.message);
    else {
      toast.success("Fee berhasil di-approve!");
      queryClient.invalidateQueries({ queryKey: ["fee-approval-events"] });
    }
  };

  const handleReject = async (eventId: string) => {
    setProcessingId(eventId);
    const { error } = await supabase
      .from("events")
      .update({ fee_status: "rejected", platform_fee_percent: 3.00 } as any)
      .eq("id", eventId);
    setProcessingId(null);
    if (error) toast.error("Gagal reject: " + error.message);
    else {
      toast.success("Fee ditolak, dikembalikan ke default 3%");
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
                  onClick={() => handleApprove(event.id)}
                  disabled={processingId === event.id}
                  className="rounded-xl bg-available text-white hover:bg-available/90 gap-1.5"
                >
                  {processingId === event.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleReject(event.id)}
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
    </div>
  );
};

export default FeeApproval;
