import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Clock, CheckCircle2, XCircle, FileText, Image, ExternalLink, Loader2, RefreshCw, User, Phone, CreditCard, Briefcase, MapPin, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { formatDateShort } from "@/lib/events";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import DocumentUpload from "@/components/merchant/DocumentUpload";
import ConfirmDialog from "@/components/ConfirmDialog";

const businessTypes = [
  { value: "pt", label: "PT (Perseroan Terbatas)" },
  { value: "cv", label: "CV" },
  { value: "ud", label: "UD (Usaha Dagang)" },
  { value: "yayasan", label: "Yayasan" },
  { value: "komunitas", label: "Komunitas/Organisasi" },
  { value: "perorangan", label: "Perorangan" },
  { value: "lainnya", label: "Lainnya" },
];

const MerchantStatusDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLabel, setPreviewLabel] = useState("");
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Edit form state
  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [ktpNumber, setKtpNumber] = useState("");
  const [npwpNumber, setNpwpNumber] = useState("");
  const [picName, setPicName] = useState("");
  const [picPhone, setPicPhone] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [npwpFile, setNpwpFile] = useState<File | null>(null);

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

  const startEditing = () => {
    if (!application) return;
    setCompanyName(application.company_name);
    setBusinessType(application.business_type || "");
    setKtpNumber(application.ktp_number);
    setNpwpNumber(application.npwp_number || "");
    setPicName(application.pic_name);
    setPicPhone(application.pic_phone);
    setCompanyAddress(application.company_address || "");
    setKtpFile(null);
    setNpwpFile(null);
    setEditing(true);
  };

  const handleResubmit = async () => {
    if (!application || !user) return;
    if (!companyName.trim()) { toast.error("Nama perusahaan wajib diisi"); return; }
    if (!ktpNumber.trim()) { toast.error("Nomor KTP wajib diisi"); return; }
    if (!picName.trim()) { toast.error("Nama PIC wajib diisi"); return; }
    if (!picPhone.trim()) { toast.error("No. HP PIC wajib diisi"); return; }

    setSubmitting(true);

    let ktpUrl = application.ktp_file_url;
    let npwpUrl = application.npwp_file_url;

    // Upload new KTP if provided
    if (ktpFile) {
      const ext = ktpFile.name.split(".").pop();
      const path = `${user.id}/ktp/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("merchant-documents").upload(path, ktpFile);
      if (!upErr) {
        const { data: urlData } = supabase.storage.from("merchant-documents").getPublicUrl(path);
        ktpUrl = urlData.publicUrl;
      }
    }

    // Upload new NPWP if provided
    if (npwpFile) {
      const ext = npwpFile.name.split(".").pop();
      const path = `${user.id}/npwp/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("merchant-documents").upload(path, npwpFile);
      if (!upErr) {
        const { data: urlData } = supabase.storage.from("merchant-documents").getPublicUrl(path);
        npwpUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase
      .from("merchant_applications")
      .update({
        company_name: companyName,
        business_type: businessType || null,
        ktp_number: ktpNumber,
        npwp_number: npwpNumber || null,
        pic_name: picName,
        pic_phone: picPhone,
        company_address: companyAddress || null,
        ktp_file_url: ktpUrl,
        npwp_file_url: npwpUrl,
        status: "pending",
        rejection_reason: null,
      } as any)
      .eq("id", application.id);

    setSubmitting(false);
    if (error) {
      toast.error("Gagal mengirim ulang: " + error.message);
      return;
    }

    toast.success("Pendaftaran berhasil dikirim ulang! Tim kami akan mereview kembali.");
    setEditing(false);
    queryClient.invalidateQueries({ queryKey: ["my-merchant-application"] });
  };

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
        <div className={`p-5 ${config.bg} border-b border-border flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className={`${config.color}`}>{config.icon}</div>
            <div>
              <p className={`font-semibold ${config.color}`}>{config.label}</p>
              <p className="text-xs text-muted-foreground">Diajukan {formatDateShort(application.created_at)}</p>
            </div>
          </div>
          {application.status === "rejected" && !editing && (
            <Button size="sm" onClick={startEditing} className="rounded-xl gap-1.5 bg-primary text-primary-foreground">
              <RefreshCw className="w-3.5 h-3.5" /> Ajukan Ulang
            </Button>
          )}
        </div>

        {/* Edit Form */}
        {editing ? (
          <div className="p-5 space-y-4">
            <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-2">Edit & Kirim Ulang Pendaftaran</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm">Nama PIC <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={picName} onChange={(e) => setPicName(e.target.value)} className="pl-10 h-10 rounded-xl bg-muted/50" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">No. WhatsApp <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={picPhone} onChange={(e) => setPicPhone(e.target.value)} className="pl-10 h-10 rounded-xl bg-muted/50" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Nama Perusahaan <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="pl-10 h-10 rounded-xl bg-muted/50" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Jenis Usaha</Label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select value={businessType} onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full h-10 rounded-xl bg-muted/50 border border-border pl-10 pr-8 text-sm text-foreground appearance-none">
                    <option value="">Pilih jenis usaha</option>
                    {businessTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">No. KTP <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={ktpNumber} onChange={(e) => setKtpNumber(e.target.value)} className="pl-10 h-10 rounded-xl bg-muted/50" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">No. NPWP</Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={npwpNumber} onChange={(e) => setNpwpNumber(e.target.value)} className="pl-10 h-10 rounded-xl bg-muted/50" />
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Alamat Perusahaan</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <textarea value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} rows={2}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-muted/50 border border-border text-sm text-foreground resize-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DocumentUpload label="Upload KTP Baru (opsional)" accept=".jpg,.jpeg,.png,.pdf" maxSize={5} file={ktpFile} onFileChange={setKtpFile} />
              <DocumentUpload label="Upload NPWP Baru (opsional)" accept=".jpg,.jpeg,.png,.pdf" maxSize={5} file={npwpFile} onFileChange={setNpwpFile} />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(false)} className="rounded-xl">Batal</Button>
              <Button onClick={() => setConfirmOpen(true)} disabled={submitting} className="rounded-xl gap-1.5">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Kirim Ulang Pendaftaran
              </Button>
            </div>
          </div>
        ) : (
          /* Details View */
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

            {(application.ktp_file_url || application.npwp_file_url) && (
              <div>
                <p className="text-xs text-muted-foreground mb-2">Dokumen</p>
                <div className="flex flex-wrap gap-2">
                  {application.ktp_file_url && (
                    <button onClick={() => { setPreviewUrl(application.ktp_file_url); setPreviewLabel("Dokumen KTP"); }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors">
                      <Image className="w-3.5 h-3.5" /> Lihat KTP
                    </button>
                  )}
                  {application.npwp_file_url && (
                    <button onClick={() => { setPreviewUrl(application.npwp_file_url); setPreviewLabel("Dokumen NPWP"); }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">
                      <Image className="w-3.5 h-3.5" /> Lihat NPWP
                    </button>
                  )}
                </div>
              </div>
            )}

            {application.status === "rejected" && application.rejection_reason && (
              <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20">
                <p className="text-xs font-semibold text-destructive mb-1">Alasan Penolakan</p>
                <p className="text-sm text-foreground">{application.rejection_reason}</p>
              </div>
            )}
          </div>
        )}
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

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Kirim Ulang Pendaftaran?"
        description="Data pendaftaran merchant akan diperbarui dan dikirim ulang untuk direview oleh tim kami."
        confirmLabel="Ya, Kirim Ulang"
        onConfirm={handleResubmit}
      />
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
