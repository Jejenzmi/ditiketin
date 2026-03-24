import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, Search, Building2, Clock, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import logoImg from "@/assets/logo-ditiketin.png";

const statusConfig: Record<string, { icon: React.ReactNode; label: string; color: string; description: string }> = {
  pending: {
    icon: <Clock className="w-8 h-8" />,
    label: "Menunggu Review",
    color: "text-yellow-400",
    description: "Pendaftaran kamu sedang dalam proses review oleh tim kami. Biasanya membutuhkan 1-3 hari kerja.",
  },
  approved: {
    icon: <CheckCircle2 className="w-8 h-8" />,
    label: "Disetujui",
    color: "text-green-400",
    description: "Selamat! Pendaftaran merchant kamu telah disetujui. Silakan login untuk mulai membuat event.",
  },
  rejected: {
    icon: <XCircle className="w-8 h-8" />,
    label: "Ditolak",
    color: "text-red-400",
    description: "Maaf, pendaftaran kamu ditolak. Silakan periksa alasan penolakan dan daftar ulang.",
  },
};

interface ApplicationResult {
  company_name: string;
  pic_name: string;
  status: string;
  rejection_reason: string | null;
  created_at: string;
}

const MerchantStatusPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApplicationResult | null>(null);
  const [searched, setSearched] = useState(false);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { toast.error("Email wajib diisi"); return; }

    setLoading(true);
    setResult(null);

    const { data, error } = await supabase
      .from("merchant_applications")
      .select("company_name, pic_name, status, rejection_reason, created_at")
      .eq("pic_email", email.trim().toLowerCase())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    setLoading(false);
    setSearched(true);

    if (error) { toast.error("Terjadi kesalahan. Coba lagi nanti."); return; }
    if (data) setResult(data);
  };

  const status = result ? statusConfig[result.status] || statusConfig.pending : null;

  return (
    <PageTransition>
      <div className="min-h-screen bg-secondary flex flex-col">
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 70% 20%, hsl(var(--accent) / 0.4), transparent 50%), radial-gradient(circle at 30% 80%, hsl(var(--primary) / 0.3), transparent 50%)" }} />

        <div className="flex-1 flex items-center justify-center px-4 py-6 relative">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-sm">
            <div className="text-center mb-5">
              <Link to="/" className="inline-flex items-center gap-2 mb-3">
                <img src={logoImg} alt="Ditiketin" className="h-8" />
              </Link>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/20 text-accent text-xs font-semibold mb-3">
                <Search className="w-3.5 h-3.5" /> Cek Status Pendaftaran
              </div>
              <h1 className="text-2xl font-bold text-white font-display">Status Merchant</h1>
              <p className="text-white/50 text-sm mt-1">Cek status pendaftaran merchant kamu</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-card shadow-2xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-accent via-primary to-accent" />

              <form onSubmit={handleCheck} className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-foreground">Email Pendaftaran</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@perusahaan.com" className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                  </div>
                </div>
                <Button type="submit" className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-accent to-accent/90 shadow-md shadow-accent/20" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Search className="w-4 h-4" /> Cek Status</>}
                </Button>
              </form>

              {searched && (
                <div className="px-5 pb-5">
                  {result && status ? (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-muted/30 rounded-xl p-4 border border-border/50 space-y-3">
                      <div className={`flex items-center gap-3 ${status.color}`}>
                        {status.icon}
                        <div>
                          <p className="font-bold text-lg">{status.label}</p>
                          <p className="text-xs text-muted-foreground">{result.company_name}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{status.description}</p>
                      {result.rejection_reason && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm">
                          <p className="font-semibold text-red-400 mb-1">Alasan Penolakan:</p>
                          <p className="text-muted-foreground">{result.rejection_reason}</p>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Didaftarkan: {new Date(result.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                      </p>
                      {result.status === "approved" && (
                        <Link to="/merchant/login">
                          <Button className="w-full h-10 rounded-xl text-sm font-semibold bg-gradient-to-r from-green-500 to-green-600">
                            Login Merchant
                          </Button>
                        </Link>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-muted/30 rounded-xl p-4 border border-border/50 text-center">
                      <Building2 className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm font-medium text-foreground">Tidak ditemukan</p>
                      <p className="text-xs text-muted-foreground mt-1">Tidak ada pendaftaran merchant dengan email ini.</p>
                    </motion.div>
                  )}
                </div>
              )}

              <div className="px-5 pb-5 space-y-2">
                <div className="border-t border-border pt-4 flex items-center justify-between text-sm">
                  <Link to="/merchant/login" className="text-accent font-semibold hover:underline inline-flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" /> Login Merchant
                  </Link>
                  <Link to="/merchant/register" className="text-muted-foreground hover:text-primary transition-colors">
                    Daftar Merchant
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default MerchantStatusPage;
