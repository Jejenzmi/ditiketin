import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, Lock, ArrowRight, ArrowLeft, Building2, User, Phone, FileText, CreditCard, MapPin, Briefcase, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import { useProvinces, useRegencies, useDistricts, useVillages } from "@/hooks/useRegions";
import DocumentUpload from "@/components/merchant/DocumentUpload";
import logoImg from "@/assets/logo-ditiketin.png";

const SelectField = ({ label, value, onChange, options, loading, placeholder, disabled, required }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { id: string; name: string }[]; loading?: boolean; placeholder: string; disabled?: boolean; required?: boolean;
}) => (
  <div className="space-y-1.5">
    <Label className="text-sm font-medium text-foreground">{label}{required && <span className="text-destructive ml-0.5">*</span>}</Label>
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled || loading}
        className="w-full h-11 rounded-xl bg-muted/50 border border-border px-3 pr-8 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none disabled:opacity-50">
        <option value="">{loading ? "Memuat..." : placeholder}</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
    </div>
  </div>
);

const businessTypes = [
  { value: "pt", label: "PT (Perseroan Terbatas)" },
  { value: "cv", label: "CV" },
  { value: "ud", label: "UD (Usaha Dagang)" },
  { value: "yayasan", label: "Yayasan" },
  { value: "komunitas", label: "Komunitas/Organisasi" },
  { value: "perorangan", label: "Perorangan" },
  { value: "lainnya", label: "Lainnya" },
];

const MerchantRegisterPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Step 1: PIC info
  const [picName, setPicName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Step 2: Company info
  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [ktpNumber, setKtpNumber] = useState("");
  const [npwpNumber, setNpwpNumber] = useState("");
  const [provinceId, setProvinceId] = useState("");
  const [provinceName, setProvinceName] = useState("");
  const [regencyId, setRegencyId] = useState("");
  const [regencyName, setRegencyName] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [districtName, setDistrictName] = useState("");
  const [villageId, setVillageId] = useState("");
  const [villageName, setVillageName] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");

  // Step 2b: Document uploads
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [npwpFile, setNpwpFile] = useState<File | null>(null);

  // Step 3: Password
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { provinces, loading: provLoading } = useProvinces();
  const { regencies, loading: regLoading } = useRegencies(provinceId);
  const { districts, loading: disLoading } = useDistricts(regencyId);
  const { villages, loading: vilLoading } = useVillages(districtId);

  const handleProvinceChange = (id: string) => {
    setProvinceId(id); setProvinceName(provinces.find((p) => p.id === id)?.name || "");
    setRegencyId(""); setRegencyName(""); setDistrictId(""); setDistrictName(""); setVillageId(""); setVillageName("");
  };
  const handleRegencyChange = (id: string) => {
    setRegencyId(id); setRegencyName(regencies.find((r) => r.id === id)?.name || "");
    setDistrictId(""); setDistrictName(""); setVillageId(""); setVillageName("");
  };
  const handleDistrictChange = (id: string) => {
    setDistrictId(id); setDistrictName(districts.find((d) => d.id === id)?.name || "");
    setVillageId(""); setVillageName("");
  };
  const handleVillageChange = (id: string) => {
    setVillageId(id); setVillageName(villages.find((v) => v.id === id)?.name || "");
  };

  const handleStep1 = () => {
    if (!picName.trim()) { toast.error("Nama PIC wajib diisi"); return; }
    if (!email.trim()) { toast.error("Email wajib diisi"); return; }
    if (!phone.trim()) { toast.error("Nomor HP wajib diisi"); return; }
    setStep(2);
  };

  const handleStep2 = () => {
    if (!companyName.trim()) { toast.error("Nama perusahaan/organisasi wajib diisi"); return; }
    if (!ktpNumber.trim()) { toast.error("Nomor KTP wajib diisi"); return; }
    if (!provinceId) { toast.error("Provinsi wajib dipilih"); return; }
    if (!regencyId) { toast.error("Kabupaten/Kota wajib dipilih"); return; }
    setStep(3);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password minimal 6 karakter"); return; }
    if (password !== confirmPassword) { toast.error("Password tidak cocok"); return; }

    setLoading(true);

    // 1. Sign up user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: picName },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) { setLoading(false); toast.error(error.message); return; }

    if (data.user) {
      // 2. Upload documents if provided
      let ktpUrl: string | null = null;
      let npwpUrl: string | null = null;

      if (ktpFile) {
        const ext = ktpFile.name.split(".").pop();
        const path = `${data.user.id}/ktp/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("merchant-documents").upload(path, ktpFile);
        if (!upErr) {
          const { data: urlData } = supabase.storage.from("merchant-documents").getPublicUrl(path);
          ktpUrl = urlData.publicUrl;
        }
      }
      if (npwpFile) {
        const ext = npwpFile.name.split(".").pop();
        const path = `${data.user.id}/npwp/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("merchant-documents").upload(path, npwpFile);
        if (!upErr) {
          const { data: urlData } = supabase.storage.from("merchant-documents").getPublicUrl(path);
          npwpUrl = urlData.publicUrl;
        }
      }

      // 3. Update profile
      const fullAddr = `${companyAddress}, ${villageName}, ${districtName}, ${regencyName}, ${provinceName}`.replace(/, ,/g, ",").replace(/^, |, $/g, "");
      await supabase.from("profiles").update({
        phone,
        city: regencyName,
        province: provinceName,
      }).eq("user_id", data.user.id);

      // 4. Create merchant application
      await supabase.from("merchant_applications").insert({
        user_id: data.user.id,
        company_name: companyName,
        company_address: fullAddr || null,
        ktp_number: ktpNumber,
        npwp_number: npwpNumber || null,
        pic_name: picName,
        pic_phone: phone,
        pic_email: email,
        business_type: businessType || null,
        ktp_file_url: ktpUrl,
        npwp_file_url: npwpUrl,
        status: "pending",
      } as any);

      // 4. Sign out (merchant needs approval)
      await supabase.auth.signOut();
    }

    setLoading(false);
    toast.success("Pendaftaran merchant berhasil dikirim! Tim kami akan mereview dalam 1-3 hari kerja.");
    navigate("/merchant/login");
  };

  const stepLabels = ["Data PIC", "Data Perusahaan", "Password"];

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
                <Building2 className="w-3.5 h-3.5" /> Pendaftaran Merchant
              </div>
              <h1 className="text-2xl font-bold text-white font-display">Daftar Merchant</h1>
              <p className="text-white/50 text-sm mt-1">Daftarkan perusahaan kamu sebagai penyelenggara event</p>
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-1.5 mb-4 px-1">
              {stepLabels.map((label, i) => (
                <div key={i} className="flex items-center gap-1.5 flex-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${step > i ? "bg-accent text-white" : step === i + 1 ? "bg-primary text-primary-foreground" : "bg-white/10 text-white/40"}`}>{i + 1}</div>
                  {i < stepLabels.length - 1 && <div className={`flex-1 h-1 rounded-full ${step > i + 1 ? "bg-accent" : step > i ? "bg-primary" : "bg-white/10"}`} />}
                </div>
              ))}
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card shadow-2xl max-h-[70vh] overflow-y-auto scrollbar-hide">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-primary to-accent sticky z-10" />

              {step === 1 && (
                <div className="p-5">
                  <p className="text-xs font-semibold text-accent mb-3 uppercase tracking-wider">Langkah 1 — Data PIC</p>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Nama Lengkap PIC <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={picName} onChange={(e) => setPicName(e.target.value)} placeholder="Penanggung jawab" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Email <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@perusahaan.com" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">No. WhatsApp <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <Button onClick={handleStep1} className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-accent to-accent/90 shadow-md shadow-accent/20 active:scale-[0.98]">
                      Lanjutkan <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="mt-4 pt-4 border-t border-border text-center text-sm space-y-1">
                    <div><span className="text-muted-foreground">Sudah terdaftar? </span><Link to="/merchant/login" className="text-accent font-semibold hover:underline">Login Merchant</Link></div>
                    <div><Link to="/merchant/status" className="text-muted-foreground hover:text-primary transition-colors text-xs">Cek status pendaftaran →</Link></div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-accent uppercase tracking-wider">Langkah 2 — Data Perusahaan</p>
                    <button type="button" onClick={() => setStep(1)} className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1">
                      <ArrowLeft className="w-3 h-3" /> Kembali
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Nama Perusahaan/Organisasi <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="PT / CV / Organisasi" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Jenis Usaha</Label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <select value={businessType} onChange={(e) => setBusinessType(e.target.value)}
                          className="w-full h-11 rounded-xl bg-muted/50 border border-border pl-10 pr-8 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none">
                          <option value="">Pilih jenis usaha</option>
                          {businessTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">No. KTP (PIC) <span className="text-destructive">*</span></Label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={ktpNumber} onChange={(e) => setKtpNumber(e.target.value)} placeholder="16 digit nomor KTP" required className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">No. NPWP (opsional)</Label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={npwpNumber} onChange={(e) => setNpwpNumber(e.target.value)} placeholder="Nomor NPWP" className="pl-10 h-11 rounded-xl bg-muted/50 border-border" />
                      </div>
                    </div>

                    <SelectField label="Provinsi" value={provinceId} onChange={handleProvinceChange} options={provinces} loading={provLoading} placeholder="Pilih Provinsi" required />
                    <SelectField label="Kabupaten/Kota" value={regencyId} onChange={handleRegencyChange} options={regencies} loading={regLoading} placeholder="Pilih Kabupaten/Kota" disabled={!provinceId} required />
                    <SelectField label="Kecamatan" value={districtId} onChange={handleDistrictChange} options={districts} loading={disLoading} placeholder="Pilih Kecamatan" disabled={!regencyId} />
                    <SelectField label="Desa/Kelurahan" value={villageId} onChange={handleVillageChange} options={villages} loading={vilLoading} placeholder="Pilih Desa/Kelurahan" disabled={!districtId} />

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium text-foreground">Alamat Perusahaan</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <textarea value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} placeholder="Alamat lengkap kantor/perusahaan" rows={2}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none" />
                      </div>
                    </div>

                    <div className="border-t border-border/50 pt-3 space-y-3">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Upload Dokumen</p>
                      <DocumentUpload label="Foto KTP (PIC)" value={ktpFile} onChange={setKtpFile} />
                      <DocumentUpload label="Foto NPWP (opsional)" value={npwpFile} onChange={setNpwpFile} />
                    </div>

                    <Button onClick={handleStep2} className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-accent to-accent/90 shadow-md shadow-accent/20 active:scale-[0.98]">
                      Lanjutkan <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <form onSubmit={handleRegister} className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-accent uppercase tracking-wider">Langkah 3 — Password</p>
                    <button type="button" onClick={() => setStep(2)} className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1">
                      <ArrowLeft className="w-3 h-3" /> Kembali
                    </button>
                  </div>

                  {/* Summary */}
                  <div className="bg-muted/30 rounded-xl p-3 mb-4 border border-border/50 space-y-1.5 text-sm">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Ringkasan Data</p>
                    <div className="flex justify-between"><span className="text-muted-foreground">PIC</span><span className="text-foreground font-medium truncate ml-4">{picName}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="text-foreground font-medium truncate ml-4">{email}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Perusahaan</span><span className="text-foreground font-medium truncate ml-4">{companyName}</span></div>
                    {businessType && <div className="flex justify-between"><span className="text-muted-foreground">Jenis</span><span className="text-foreground font-medium">{businessTypes.find(t => t.value === businessType)?.label}</span></div>}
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

                    <div className="bg-accent/5 border border-accent/20 rounded-xl p-3 text-xs text-muted-foreground">
                      <p className="font-semibold text-accent mb-1">⚠️ Syarat & Ketentuan Merchant</p>
                      <ul className="space-y-0.5 list-disc list-inside">
                        <li>Data acara lengkap (nama, tanggal, waktu, lokasi venue)</li>
                        <li>Identitas penyelenggara (KTP, NPWP)</li>
                        <li>Informasi tiket (kategori, harga, kuota)</li>
                        <li>Wajib tunduk pada peraturan Ditiketin dan aturan venue</li>
                      </ul>
                    </div>

                    <label className="flex items-start gap-2 cursor-pointer">
                      <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary/20" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        Saya menyetujui <Link to="/terms" target="_blank" className="text-accent hover:underline font-medium">Syarat & Ketentuan</Link> dan <Link to="/privacy-policy" target="_blank" className="text-accent hover:underline font-medium">Kebijakan Privasi</Link> Ditiketin
                      </span>
                    </label>

                    <Button type="submit" className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-gradient-to-r from-accent to-accent/90 shadow-md shadow-accent/20 active:scale-[0.98]" disabled={loading || !agreeTerms}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Daftar sebagai Merchant <ArrowRight className="w-4 h-4" /></>}
                    </Button>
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

export default MerchantRegisterPage;
