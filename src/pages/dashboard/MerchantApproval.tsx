import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, CheckCircle2, XCircle, Search, Building2, User, Phone, FileText, CreditCard, Clock, Eye, ExternalLink, Image, Download } from "lucide-react";
import { motion } from "framer-motion";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { formatDateShort } from "@/lib/events";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import ConfirmDialog from "@/components/ConfirmDialog";

const MerchantApproval = () => {
  const { role } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLabel, setPreviewLabel] = useState("");
  const [approveTarget, setApproveTarget] = useState<any>(null);
  const [rejectConfirmTarget, setRejectConfirmTarget] = useState<any>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const { data: applications, isLoading } = useQuery({
    queryKey: ["merchant-applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("merchant_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: role === "superadmin",
  });

  const sendNotification = async (userId: string, message: string) => {
    try {
      const { data: profile } = await supabase.from("profiles").select("phone").eq("user_id", userId).single();
      if (profile?.phone) {
        await supabase.functions.invoke("send-whatsapp", { body: { phone: profile.phone, message } });
      }
    } catch (err) {
      console.error("Failed to send WA:", err);
    }
  };

  const handleApprove = async (app: any) => {
    setProcessingId(app.id);

    // 1. Update application status
    const { error: appError } = await supabase
      .from("merchant_applications")
      .update({ status: "approved" } as any)
      .eq("id", app.id);

    if (appError) { toast.error("Gagal approve: " + appError.message); setProcessingId(null); return; }

    // 2. Add merchant role
    const { error: roleError } = await supabase
      .from("user_roles")
      .insert({ user_id: app.user_id, role: "merchant" as any });

    if (roleError && !roleError.message.includes("duplicate")) {
      console.error("Role insert error:", roleError);
    }

    // 3. Notify merchant
    sendNotification(app.user_id, `✅ *Pendaftaran Merchant Disetujui*\n\nHalo ${app.pic_name},\n\nSelamat! Pendaftaran merchant untuk *${app.company_name}* telah *disetujui*.\n\nSilakan login melalui portal merchant untuk mulai membuat event.\n\n🔗 Login: ${window.location.origin}/merchant/login`);

    setProcessingId(null);
    toast.success("Merchant berhasil di-approve!");
    queryClient.invalidateQueries({ queryKey: ["merchant-applications"] });
  };

  const handleReject = async (app: any) => {
    setProcessingId(app.id);

    const { error } = await supabase
      .from("merchant_applications")
      .update({ status: "rejected", rejection_reason: rejectReason || null } as any)
      .eq("id", app.id);

    if (error) { toast.error("Gagal reject: " + error.message); setProcessingId(null); return; }

    sendNotification(app.user_id, `❌ *Pendaftaran Merchant Ditolak*\n\nHalo ${app.pic_name},\n\nMohon maaf, pendaftaran merchant untuk *${app.company_name}* belum dapat kami setujui.${rejectReason ? `\n\nAlasan: ${rejectReason}` : ""}\n\nSilakan hubungi admin untuk info lebih lanjut.`);

    setProcessingId(null);
    setRejectingId(null);
    setRejectReason("");
    toast.success("Pendaftaran merchant ditolak.");
    queryClient.invalidateQueries({ queryKey: ["merchant-applications"] });
  };

  const handleDownloadDocs = async (app: any) => {
    const files: { url: string; name: string }[] = [];
    if (app.ktp_file_url) files.push({ url: app.ktp_file_url, name: `KTP_${app.pic_name}${getExt(app.ktp_file_url)}` });
    if (app.npwp_file_url) files.push({ url: app.npwp_file_url, name: `NPWP_${app.pic_name}${getExt(app.npwp_file_url)}` });
    if (files.length === 0) { toast.error("Tidak ada dokumen untuk diunduh"); return; }

    setDownloadingId(app.id);
    try {
      const zip = new JSZip();
      for (const file of files) {
        const response = await fetch(file.url);
        const blob = await response.blob();
        zip.file(file.name, blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `Dokumen_${app.company_name.replace(/\s+/g, "_")}.zip`);
      toast.success("Dokumen berhasil diunduh!");
    } catch (err) {
      console.error("ZIP download error:", err);
      toast.error("Gagal mengunduh dokumen");
    } finally {
      setDownloadingId(null);
    }
  };

  const getExt = (url: string) => {
    const match = url.match(/\.(pdf|png|jpg|jpeg)(\?|$)/i);
    return match ? `.${match[1]}` : ".bin";
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "pending": return "bg-primary/15 text-primary";
      case "approved": return "bg-available/15 text-available";
      case "rejected": return "bg-destructive/15 text-destructive";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const filtered = applications?.filter((a: any) =>
    !search || a.company_name?.toLowerCase().includes(search.toLowerCase()) || a.pic_name?.toLowerCase().includes(search.toLowerCase()) || a.pic_email?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (role !== "superadmin") return <p className="text-muted-foreground p-8">Akses ditolak</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Pendaftaran Merchant</h1>
      <p className="text-sm text-muted-foreground mb-6">Kelola pendaftaran merchant baru</p>

      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari perusahaan atau PIC..." className="pl-9 h-10 rounded-xl" />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-border shadow-[var(--shadow-card)]">
          <Building2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-foreground font-medium">Tidak ada pendaftaran merchant</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app: any, i: number) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl border border-border shadow-[var(--shadow-card)] overflow-hidden"
            >
              <div className="p-4 md:p-5 bg-muted/30 border-b border-border flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-accent" />
                    <p className="font-semibold text-foreground">{app.company_name}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{app.business_type ? `${app.business_type} • ` : ""}{formatDateShort(app.created_at)}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${statusBadge(app.status)}`}>
                  {app.status === "pending" ? "Menunggu Review" : app.status === "approved" ? "Disetujui" : "Ditolak"}
                </span>
              </div>
              <div className="p-4 md:p-5 space-y-3 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2"><User className="w-3.5 h-3.5 text-muted-foreground shrink-0" /><span className="text-muted-foreground">PIC:</span><span className="text-foreground font-medium">{app.pic_name}</span></div>
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-muted-foreground shrink-0" /><span className="text-muted-foreground">HP:</span><span className="text-foreground font-medium">{app.pic_phone}</span></div>
                  <div className="flex items-center gap-2"><CreditCard className="w-3.5 h-3.5 text-muted-foreground shrink-0" /><span className="text-muted-foreground">KTP:</span><span className="text-foreground font-medium">{app.ktp_number}</span></div>
                  {app.npwp_number && <div className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" /><span className="text-muted-foreground">NPWP:</span><span className="text-foreground font-medium">{app.npwp_number}</span></div>}
                </div>

                {/* Document previews */}
                {(app.ktp_file_url || app.npwp_file_url) && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {app.ktp_file_url && (
                      <button
                        type="button"
                        onClick={() => { setPreviewUrl(app.ktp_file_url); setPreviewLabel("Dokumen KTP - " + app.pic_name); }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors"
                      >
                        <Image className="w-3.5 h-3.5" /> Lihat KTP
                      </button>
                    )}
                    {app.npwp_file_url && (
                      <button
                        type="button"
                        onClick={() => { setPreviewUrl(app.npwp_file_url); setPreviewLabel("Dokumen NPWP - " + app.pic_name); }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
                      >
                        <Image className="w-3.5 h-3.5" /> Lihat NPWP
                      </button>
                    )}
                    {(app.ktp_file_url || app.npwp_file_url) && (
                      <button
                        type="button"
                        onClick={() => handleDownloadDocs(app)}
                        disabled={downloadingId === app.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-foreground text-xs font-medium hover:bg-muted/80 transition-colors"
                      >
                        {downloadingId === app.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} Download ZIP
                      </button>
                    )}
                  </div>
                )}

                {app.company_address && <p className="text-xs text-muted-foreground">📍 {app.company_address}</p>}
                {app.rejection_reason && <p className="text-xs text-destructive">Alasan ditolak: {app.rejection_reason}</p>}

                {app.status === "pending" && (
                  <div className="pt-3 border-t border-border">
                    {rejectingId === app.id ? (
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Alasan penolakan (opsional)</Label>
                        <Input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Masukkan alasan..." className="h-9 rounded-xl text-sm" />
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => { setRejectingId(null); setRejectReason(""); }} className="rounded-xl text-xs">Batal</Button>
                          <Button size="sm" onClick={() => setRejectConfirmTarget(app)} disabled={processingId === app.id} className="rounded-xl bg-destructive text-white hover:bg-destructive/90 text-xs gap-1">
                            {processingId === app.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />} Konfirmasi Tolak
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => setApproveTarget(app)} disabled={processingId === app.id} className="rounded-xl bg-available text-white hover:bg-available/90 gap-1.5">
                          {processingId === app.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />} Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setRejectingId(app.id)} className="rounded-xl hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive gap-1.5">
                          <XCircle className="w-3.5 h-3.5" /> Tolak
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
      {/* Document preview dialog */}
      <Dialog open={!!previewUrl} onOpenChange={(open) => { if (!open) setPreviewUrl(null); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] p-0 overflow-hidden">
          <DialogTitle className="px-5 pt-4 pb-2 text-sm font-semibold flex items-center justify-between">
            {previewLabel}
            {previewUrl && (
              <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline inline-flex items-center gap-1 font-normal">
                Buka tab baru <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </DialogTitle>
          <div className="px-5 pb-5 overflow-auto max-h-[70vh]">
            {previewUrl && (
              previewUrl.match(/\.pdf/i) ? (
                <iframe src={previewUrl} className="w-full h-[60vh] rounded-lg border border-border" />
              ) : (
                <img src={previewUrl} alt={previewLabel} className="w-full rounded-lg object-contain max-h-[60vh]" />
              )
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!approveTarget}
        onOpenChange={(open) => { if (!open) setApproveTarget(null); }}
        title="Approve Merchant?"
        description={`Merchant "${approveTarget?.company_name}" akan disetujui dan mendapat akses dashboard.`}
        confirmLabel="Ya, Approve"
        onConfirm={() => handleApprove(approveTarget)}
      />

      <ConfirmDialog
        open={!!rejectConfirmTarget}
        onOpenChange={(open) => { if (!open) setRejectConfirmTarget(null); }}
        title="Tolak Merchant?"
        description={`Pendaftaran merchant "${rejectConfirmTarget?.company_name}" akan ditolak.${rejectReason ? ` Alasan: ${rejectReason}` : ""}`}
        confirmLabel="Ya, Tolak"
        variant="destructive"
        onConfirm={() => handleReject(rejectConfirmTarget)}
      />
    </div>
  );
};

export default MerchantApproval;
