import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, Lock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import logoImg from "@/assets/logo-ditiketin.png";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Berhasil masuk!");
      // Check role to determine redirect
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .limit(1)
        .single();
      const role = roleData?.role || "user";

      // Check if user is a gatekeeper
      const { data: gkData } = await supabase
        .from("gate_keepers")
        .select("id")
        .eq("user_id", data.user.id)
        .limit(1);
      const isGatekeeper = gkData && gkData.length > 0;

      if (isGatekeeper && role === "user") {
        navigate("/gatekeeper");
      } else if (role === "user") {
        navigate("/");
      } else {
        navigate("/dashboard");
      }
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
              <h1 className="text-2xl font-bold text-white font-display">Selamat Datang</h1>
              <p className="text-white/50 text-sm mt-1">Masuk ke akun kamu</p>
            </div>

            {/* Card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card p-6 shadow-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium text-foreground">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium text-foreground">Password</Label>
                    <Link to="/forgot-password" className="text-xs text-primary hover:underline">Lupa password?</Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Masukkan password" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
                  </div>
                </div>

                <Button type="submit" className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20 active:scale-[0.98] transition-all" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Masuk <ArrowRight className="w-4 h-4" /></>}
                </Button>
              </form>

              <div className="mt-5 pt-5 border-t border-border text-center text-sm">
                <span className="text-muted-foreground">Belum punya akun? </span>
                <Link to="/register" className="text-primary font-semibold hover:underline">Daftar sekarang</Link>
              </div>
              <div className="mt-3 text-center text-xs">
                <Link to="/merchant/login" className="text-muted-foreground hover:text-accent transition-colors">Login sebagai Merchant →</Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default LoginPage;
