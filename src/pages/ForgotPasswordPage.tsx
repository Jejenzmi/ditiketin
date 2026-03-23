import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";
import { Loader2, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success("Email reset password telah dikirim!");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex items-center justify-center py-16 px-4 min-h-[calc(100vh-4rem)]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 mb-4">
              <Mail className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground font-display">Lupa Password</h1>
            <p className="text-muted-foreground mt-2">Masukkan email untuk menerima link reset password</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-card)]">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
            {sent ? (
              <div className="text-center py-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-available/10 mb-4">
                  <CheckCircle className="w-6 h-6 text-available" />
                </div>
                <h2 className="text-lg font-semibold text-foreground mb-2">Email Terkirim!</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Cek inbox <strong className="text-foreground">{email}</strong> untuk link reset password.
                </p>
                <Link to="/login">
                  <Button variant="outline" className="rounded-xl gap-2 hover:border-primary/40 hover:bg-primary/5">
                    <ArrowLeft className="w-4 h-4" /> Kembali ke Login
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-foreground">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@contoh.com"
                      required
                      className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-11 rounded-xl font-semibold text-base bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Kirim Link Reset"}
                </Button>
              </form>
            )}

            {!sent && (
              <div className="mt-6 pt-6 border-t border-border text-center text-sm">
                <Link to="/login" className="text-primary font-semibold hover:underline inline-flex items-center gap-1">
                  <ArrowLeft className="w-3 h-3" /> Kembali ke Login
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
