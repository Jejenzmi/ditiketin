import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, Lock, ArrowRight, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import logoImg from "@/assets/logo-ditiketin.png";

const MerchantLoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }

    // Check if user is a merchant
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "merchant" as any)
      .limit(1)
      .single();

    if (roleData) {
      toast.success("Berhasil masuk sebagai Merchant!");
      navigate("/dashboard");
      return;
    }

    // Check if superadmin
    const { data: saData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "superadmin" as any)
      .limit(1)
      .single();

    if (saData) {
      toast.success("Berhasil masuk sebagai Superadmin!");
      navigate("/dashboard");
      return;
    }

    // Check if has pending application
    const { data: appData } = await supabase
      .from("merchant_applications")
      .select("status")
      .eq("user_id", data.user.id)
      .limit(1)
      .single();

    if (appData?.status === "pending") {
      await supabase.auth.signOut();
      toast.error("Pendaftaran merchant kamu masih dalam proses review. Silakan tunggu notifikasi dari admin.");
      return;
    }
    if (appData?.status === "rejected") {
      await supabase.auth.signOut();
      toast.error("Pendaftaran merchant kamu ditolak. Silakan hubungi admin untuk info lebih lanjut.");
      return;
    }

    // Not a merchant
    await supabase.auth.signOut();
    toast.error("Akun ini bukan akun merchant. Silakan daftar sebagai merchant terlebih dahulu.");
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-secondary flex flex-col">
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, hsl(var(--accent) / 0.4), transparent 50%), radial-gradient(circle at 70% 80%, hsl(var(--primary) / 0.3), transparent 50%)" }} />

        <div className="flex-1 flex items-center justify-center px-4 py-10 relative">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-sm">
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex items-center gap-2 mb-6">
                <img src={logoImg} alt="Ditiketin" className="h-8" />
              </Link>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/20 text-accent text-xs font-semibold mb-3">
                <Building2 className="w-3.5 h-3.5" /> Portal Merchant
              </div>
              <h1 className="text-2xl font-bold text-white font-display">Login Merchant</h1>
              <p className="text-white/50 text-sm mt-1">Masuk ke dashboard penyelenggara event</p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card p-6 shadow-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-primary to-accent" />
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-foreground">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@perusahaan.com" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-foreground">Password</Label>
                    <Link to="/forgot-password" className="text-xs text-primary hover:underline">Lupa password?</Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Masukkan password" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                </div>
                <Button type="submit" className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-accent to-accent/90 shadow-md shadow-accent/20 active:scale-[0.98] transition-all" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Masuk sebagai Merchant <ArrowRight className="w-4 h-4" /></>}
                </Button>
              </form>
              <div className="mt-5 pt-5 border-t border-border text-center text-sm">
                <span className="text-muted-foreground">Belum terdaftar sebagai merchant? </span>
                <Link to="/merchant/register" className="text-accent font-semibold hover:underline">Daftar Merchant</Link>
              </div>
              <div className="mt-3 text-center text-xs">
                <Link to="/login" className="text-muted-foreground hover:text-foreground transition-colors">← Login sebagai Pengunjung</Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default MerchantLoginPage;
