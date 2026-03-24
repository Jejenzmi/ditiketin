import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Lock, ArrowRight, CheckCircle, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import logoImg from "@/assets/logo-ditiketin.png";
import { Link } from "react-router-dom";

const ResetPasswordPage = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("type=recovery")) {
      setIsRecovery(true);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password minimal 6 karakter");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Password tidak cocok");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSuccess(true);
      toast.success("Password berhasil direset!");
      setTimeout(() => navigate("/"), 2000);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-secondary flex flex-col">
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, hsl(var(--primary) / 0.4), transparent 50%), radial-gradient(circle at 70% 80%, hsl(var(--accent) / 0.3), transparent 50%)" }} />

        <div className="flex-1 flex items-center justify-center px-4 py-10 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm"
          >
            {/* Logo */}
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex items-center gap-2 mb-6">
                <img src={logoImg} alt="Ditiketin" className="h-8" />
              </Link>
              <h1 className="text-2xl font-bold text-white font-display">
                {success ? "Berhasil!" : "Reset Password"}
              </h1>
              <p className="text-white/50 text-sm mt-1">
                {success ? "Password kamu telah diperbarui" : "Masukkan password baru untuk akun kamu"}
              </p>
            </div>

            {/* Card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card p-6 shadow-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
              {success ? (
                <div className="text-center py-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-available/10 mb-4">
                    <CheckCircle className="w-6 h-6 text-available" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">Kamu akan diarahkan ke halaman utama...</p>
                  <Loader2 className="w-5 h-5 animate-spin text-primary mx-auto" />
                </div>
              ) : !isRecovery ? (
                <div className="text-center py-4">
                  <p className="text-muted-foreground text-sm">Link reset tidak valid atau sudah kadaluarsa. Silakan minta link baru.</p>
                  <Button onClick={() => navigate("/forgot-password")} className="mt-4 rounded-xl bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20">
                    Minta Link Baru
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleReset} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-foreground">Password Baru</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm" className="text-sm font-medium text-foreground">Konfirmasi Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Ulangi password baru" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-11 rounded-xl font-semibold text-base gap-2 bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20" disabled={loading}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Simpan Password</span><ArrowRight className="w-4 h-4" /></>}
                  </Button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default ResetPasswordPage;
