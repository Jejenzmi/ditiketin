import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, Lock, User, ArrowRight, ArrowLeft, MapPin, Calendar, Phone, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import { useProvinces, useRegencies, useDistricts, useVillages } from "@/hooks/useRegions";
import logoImg from "@/assets/logo-ditiketin.png";

const SelectField = ({ label, value, onChange, options, loading, placeholder, disabled, required }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { id: string; name: string }[]; loading?: boolean; placeholder: string; disabled?: boolean; required?: boolean;
}) => (
  <div className="space-y-1.5">
    <Label className="text-sm font-medium text-foreground">{label}{required && <span className="text-destructive ml-0.5">*</span>}</Label>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || loading}
        className="w-full h-11 rounded-xl bg-muted/50 border border-border px-3 pr-8 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none disabled:opacity-50"
      >
        <option value="">{loading ? "Memuat..." : placeholder}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.name}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
    </div>
  </div>
);

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [provinceId, setProvinceId] = useState("");
  const [provinceName, setProvinceName] = useState("");
  const [regencyId, setRegencyId] = useState("");
  const [regencyName, setRegencyName] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [districtName, setDistrictName] = useState("");
  const [villageId, setVillageId] = useState("");
  const [villageName, setVillageName] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const navigate = useNavigate();

  const { provinces, loading: provLoading } = useProvinces();
  const { regencies, loading: regLoading } = useRegencies(provinceId);
  const { districts, loading: disLoading } = useDistricts(regencyId);
  const { villages, loading: vilLoading } = useVillages(districtId);

  const handleProvinceChange = (id: string) => {
    setProvinceId(id);
    setProvinceName(provinces.find((p) => p.id === id)?.name || "");
    setRegencyId(""); setRegencyName("");
    setDistrictId(""); setDistrictName("");
    setVillageId(""); setVillageName("");
  };
  const handleRegencyChange = (id: string) => {
    setRegencyId(id);
    setRegencyName(regencies.find((r) => r.id === id)?.name || "");
    setDistrictId(""); setDistrictName("");
    setVillageId(""); setVillageName("");
  };
  const handleDistrictChange = (id: string) => {
    setDistrictId(id);
    setDistrictName(districts.find((d) => d.id === id)?.name || "");
    setVillageId(""); setVillageName("");
  };
  const handleVillageChange = (id: string) => {
    setVillageId(id);
    setVillageName(villages.find((v) => v.id === id)?.name || "");
  };

  // Step 1: Personal data validation
  const handleNextStep = () => {
    if (!fullName.trim()) { toast.error("Nama lengkap wajib diisi"); return; }
    if (!email.trim()) { toast.error("Email wajib diisi"); return; }
    if (!phone.trim()) { toast.error("Nomor HP wajib diisi"); return; }
    if (!birthDate) { toast.error("Tanggal lahir wajib diisi"); return; }
    if (!provinceId) { toast.error("Provinsi wajib dipilih"); return; }
    if (!regencyId) { toast.error("Kabupaten/Kota wajib dipilih"); return; }
    if (!districtId) { toast.error("Kecamatan wajib dipilih"); return; }
    if (!villageId) { toast.error("Desa/Kelurahan wajib dipilih"); return; }
    if (!address.trim()) { toast.error("Alamat lengkap wajib diisi"); return; }
    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password minimal 6 karakter"); return; }
    if (password !== confirmPassword) { toast.error("Password tidak cocok"); return; }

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

    if (data.user) {
      const fullAddress = `${address}, ${villageName}, ${districtName}, ${regencyName}, ${provinceName}${postalCode ? ` ${postalCode}` : ""}`;
      await supabase.from("profiles").update({
        phone,
        birth_date: birthDate,
        gender: gender || null,
        address: fullAddress,
        city: regencyName,
        province: provinceName,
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

        <div className="flex-1 flex items-center justify-center px-4 py-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm"
          >
            {/* Logo */}
            <div className="text-center mb-5">
              <Link to="/" className="inline-flex items-center gap-2 mb-3">
                <img src={logoImg} alt="Ditiketin" className="h-8" />
              </Link>
              <h1 className="text-2xl font-bold text-white font-display">Buat Akun</h1>
              <p className="text-white/50 text-sm mt-1">
                {step === 1 ? "Isi data diri kamu" : "Buat password untuk akun kamu"}
              </p>
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-2 mb-4 px-1">
              <div className="flex items-center gap-1.5 flex-1">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold">1</div>
                <div className={`flex-1 h-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-white/10"}`} />
              </div>
              <div className="flex items-center gap-1.5 flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${step >= 2 ? "bg-primary text-primary-foreground" : "bg-white/10 text-white/40"}`}>2</div>
                <div className="flex-1 h-1 rounded-full bg-white/10" />
              </div>
            </div>

            {/* Card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card shadow-2xl max-h-[70vh] overflow-y-auto scrollbar-hide">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-primary to-accent sticky z-10" />

              {step === 1 ? (
                <div className="p-5">
                  <p className="text-xs font-semibold text-primary mb-3 uppercase tracking-wider">Langkah 1 — Data Diri</p>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Nama Lengkap <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama lengkap sesuai KTP" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Email <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Nomor HP <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium text-foreground">Tanggal Lahir <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium text-foreground">Jenis Kelamin</Label>
                        <div className="relative">
                          <select
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                            className="w-full h-11 rounded-xl bg-muted/50 border border-border px-3 pr-8 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none"
                          >
                            <option value="">Pilih</option>
                            <option value="laki-laki">Laki-laki</option>
                            <option value="perempuan">Perempuan</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Cascading region dropdowns */}
                    <SelectField label="Provinsi" value={provinceId} onChange={handleProvinceChange} options={provinces} loading={provLoading} placeholder="Pilih Provinsi" required />
                    <SelectField label="Kabupaten/Kota" value={regencyId} onChange={handleRegencyChange} options={regencies} loading={regLoading} placeholder="Pilih Kabupaten/Kota" disabled={!provinceId} required />
                    <SelectField label="Kecamatan" value={districtId} onChange={handleDistrictChange} options={districts} loading={disLoading} placeholder="Pilih Kecamatan" disabled={!regencyId} required />
                    <SelectField label="Desa/Kelurahan" value={villageId} onChange={handleVillageChange} options={villages} loading={vilLoading} placeholder="Pilih Desa/Kelurahan" disabled={!districtId} required />

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Alamat Lengkap <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <textarea
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Jalan, RT/RW, No. Rumah"
                          required
                          rows={2}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Kode Pos (opsional)</Label>
                      <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="Kode pos" className="h-11 rounded-xl bg-muted/50 border-border" />
                    </div>

                    <Button onClick={handleNextStep} className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20 active:scale-[0.98]">
                      Lanjutkan <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="mt-4 pt-4 border-t border-border text-center text-sm">
                    <span className="text-muted-foreground">Sudah punya akun? </span>
                    <Link to="/login" className="text-primary font-semibold hover:underline">Masuk</Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider">Langkah 2 — Password</p>
                    <button type="button" onClick={() => setStep(1)} className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1">
                      <ArrowLeft className="w-3 h-3" /> Kembali
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Password <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Konfirmasi Password <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Ketik ulang password" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>

                    <label className="flex items-start gap-2 cursor-pointer">
                      <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary/20" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        Saya menyetujui <Link to="/terms" target="_blank" className="text-primary hover:underline font-medium">Syarat & Ketentuan</Link> dan <Link to="/privacy-policy" target="_blank" className="text-primary hover:underline font-medium">Kebijakan Privasi</Link> Ditiketin
                      </span>
                    </label>

                    <Button
                      type="submit"
                      className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20 active:scale-[0.98]"
                      disabled={loading || !agreeTerms}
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
