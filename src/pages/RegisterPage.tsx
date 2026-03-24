import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, Lock, User, ArrowRight, Ticket, MapPin, Calendar, Phone } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleNextStep = () => {
    if (!fullName.trim()) { toast.error("Nama lengkap wajib diisi"); return; }
    if (!email.trim()) { toast.error("Email wajib diisi"); return; }
    if (!phone.trim()) { toast.error("Nomor HP wajib diisi"); return; }
    if (password.length < 6) { toast.error("Password minimal 6 karakter"); return; }
    if (password !== confirmPassword) { toast.error("Password tidak cocok"); return; }
    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) { toast.error("Tanggal lahir wajib diisi"); return; }
    if (!address.trim()) { toast.error("Alamat wajib diisi"); return; }
    if (!city.trim()) { toast.error("Kota wajib diisi"); return; }
    if (!province.trim()) { toast.error("Provinsi wajib diisi"); return; }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }

    // Update profile with additional data
    if (data.user) {
      await supabase.from("profiles").update({
        phone,
        birth_date: birthDate,
        gender: gender || null,
        address,
        city,
        province,
        postal_code: postalCode || null,
      }).eq("user_id", data.user.id);
    }

    setLoading(false);
    toast.success("Pendaftaran berhasil! Cek email untuk konfirmasi.");
    navigate("/login");
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-secondary flex flex-col">
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 70% 20%, hsl(var(--accent) / 0.4), transparent 50%), radial-gradient(circle at 30% 80%, hsl(var(--primary) / 0.3), transparent 50%)" }} />

        <div className="flex-1 flex items-center justify-center px-4 py-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm"
          >
            {/* Logo */}
            <div className="text-center mb-6">
              <Link to="/" className="inline-flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
                  <Ticket className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white font-display">Ditiketin</span>
              </Link>
              <h1 className="text-2xl font-bold text-white font-display">Buat Akun</h1>
              <p className="text-white/50 text-sm mt-1">Isi data diri kamu untuk mendaftar</p>
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-2 mb-5 px-1">
              <div className={`flex-1 h-1 rounded-full transition-all ${step >= 1 ? "bg-primary" : "bg-white/10"}`} />
              <div className={`flex-1 h-1 rounded-full transition-all ${step >= 2 ? "bg-primary" : "bg-white/10"}`} />
            </div>

            {/* Card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card shadow-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-primary to-accent" />

              {step === 1 ? (
                <div className="p-6">
                  <p className="text-xs font-semibold text-primary mb-4 uppercase tracking-wider">Langkah 1 — Akun</p>
                  <div className="space-y-3.5">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Nama Lengkap</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama lengkap sesuai KTP" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Nomor HP</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Konfirmasi Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Ketik ulang password" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>

                    <Button onClick={handleNextStep} className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20 active:scale-[0.98] transition-all">
                      Lanjutkan <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="mt-5 pt-5 border-t border-border text-center text-sm">
                    <span className="text-muted-foreground">Sudah punya akun? </span>
                    <Link to="/login" className="text-primary font-semibold hover:underline">Masuk</Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider">Langkah 2 — Data Diri</p>
                    <button type="button" onClick={() => setStep(1)} className="text-xs text-muted-foreground hover:text-primary transition-colors">← Kembali</button>
                  </div>
                  <div className="space-y-3.5">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Tanggal Lahir</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required className="pl-10 h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Jenis Kelamin</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: "laki-laki", label: "Laki-laki" },
                          { value: "perempuan", label: "Perempuan" },
                          { value: "lainnya", label: "Lainnya" },
                        ].map((g) => (
                          <button
                            key={g.value}
                            type="button"
                            onClick={() => setGender(g.value)}
                            className={`py-2 rounded-xl text-xs font-medium border transition-all active:scale-95 ${
                              gender === g.value
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-muted/50 text-muted-foreground border-border hover:border-primary/30"
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Alamat Lengkap</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <textarea
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Jalan, RT/RW, Kelurahan, Kecamatan"
                          required
                          rows={2}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium text-foreground">Kota</Label>
                        <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Kota" required className="h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium text-foreground">Provinsi</Label>
                        <Input value={province} onChange={(e) => setProvince(e.target.value)} placeholder="Provinsi" required className="h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Kode Pos</Label>
                      <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="Kode pos (opsional)" className="h-11 rounded-xl bg-muted/50 border-border focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20 active:scale-[0.98] transition-all"
                      disabled={loading}
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Daftar Sekarang <ArrowRight className="w-4 h-4" /></>}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default RegisterPage;
