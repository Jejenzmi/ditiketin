import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Building2, Clock, CheckCircle2, XCircle, FileText, Image, ExternalLink, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { formatDateShort } from "@/lib/events";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";

const MerchantStatusDashboard = () => {
  const { user } = useAuth();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLabel, setPreviewLabel] = useState("");

  const { data: application, isLoading } = useQuery({
    queryKey: ["my-merchant-application", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("merchant_applications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const statusConfig: Record<string, { icon: React.ReactNode; label: string; color: string; bg: string }> = {
    pending: { icon: <Clock className="w-5 h-5" />, label: "Menunggu Review", color: "text-primary", bg: "bg-primary/10" },
    approved: { icon: <CheckCircle2 className="w-5 h-5" />, label: "Disetujui", color: "text-available", bg: "bg-available/10" },
    rejected: { icon: <XCircle className="w-5 h-5" />, label: "Ditolak", color: "text-destructive", bg: "bg-destructive/10" },
  };

  if (isLoading) return (
    <div className="flex justify-center py-16">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  if (!application) return (
    <div className="text-center py-16 bg-card rounded-2xl border border-border shadow-[var(--shadow-card)]">
      <Building2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
      <p className="text-foreground font-medium">Belum ada pendaftaran merchant</p>
      <p className="text-sm text-muted-foreground mt-1">Anda belum mengajukan pendaftaran merchant.</p>
    </div>
  );

  const config = statusConfig[application.status] || statusConfig.pending;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Status Pendaftaran Merchant</h1>
      <p className="text-sm text-muted-foreground mb-6">Pantau status pendaftaran merchant Anda</p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border shadow-[var(--shadow-card)] overflow-hidden"
      >
        {/* Status Banner */}
        <div className={`p-5 ${config.bg} border-b border-border flex items-center gap-3`}>
          <div className={`${config.color}`}>{config.icon}</div>
          <div>
            <p className={`font-semibold ${config.color}`}>{config.label}</p>
            <p className="text-xs text-muted-foreground">Diajukan {formatDateShort(application.created_at)}</p>
          </div>
        </div>

        {/* Details */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoItem label="Nama Perusahaan" value={application.company_name} />
            <InfoItem label="Tipe Bisnis" value={application.business_type || "-"} />
            <InfoItem label="Nama PIC" value={application.pic_name} />
            <InfoItem label="Email PIC" value={application.pic_email} />
            <InfoItem label="Telepon PIC" value={application.pic_phone} />
            <InfoItem label="No. KTP" value={application.ktp_number} />
            {application.npwp_number && <InfoItem label="No. NPWP" value={application.npwp_number} />}
          </div>

          {application.company_address && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Alamat Perusahaan</p>
              <p className="text-sm text-foreground">{application.company_address}</p>
            </div>
          )}

          {/* Documents */}
          {(application.ktp_file_url || application.npwp_file_url) && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Dokumen</p>
              <div className="flex flex-wrap gap-2">
                {application.ktp_file_url && (
                  <button
                    onClick={() => { setPreviewUrl(application.ktp_file_url); setPreviewLabel("Dokumen KTP"); }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors"
                  >
                    <Image className="w-3.5 h-3.5" /> Lihat KTP
                  </button>
                )}
                {application.npwp_file_url && (
                  <button
                    onClick={() => { setPreviewUrl(application.npwp_file_url); setPreviewLabel("Dokumen NPWP"); }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
                  >
                    <Image className="w-3.5 h-3.5" /> Lihat NPWP
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Rejection reason */}
          {application.status === "rejected" && application.rejection_reason && (
            <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20">
              <p className="text-xs font-semibold text-destructive mb-1">Alasan Penolakan</p>
              <p className="text-sm text-foreground">{application.rejection_reason}</p>
            </div>
          )}
        </div>
      </motion.div>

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
    </div>
  );
};

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
    <p className="text-sm font-medium text-foreground">{value}</p>
  </div>
);

export default MerchantStatusDashboard;
