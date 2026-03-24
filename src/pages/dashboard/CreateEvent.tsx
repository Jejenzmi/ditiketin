import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ImageUpload from "@/components/ImageUpload";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Sparkles, MapPin, Calendar, Type, Image, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import ConfirmDialog from "@/components/ConfirmDialog";

const categories = [
  { value: "musik", label: "🎵 Musik" },
  { value: "olahraga", label: "⚽ Olahraga" },
  { value: "seminar", label: "📚 Seminar" },
  { value: "festival", label: "🎪 Festival" },
  { value: "teater", label: "🎭 Teater" },
  { value: "konferensi", label: "💼 Konferensi" },
  { value: "lainnya", label: "✨ Lainnya" },
];

const CreateEvent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "musik" as any,
    type: "event" as "event" | "atraksi",
    description: "",
    short_description: "",
    venue_name: "",
    venue_address: "",
    city: "",
    country: "Indonesia",
    event_date: "",
    event_end_date: "",
    image_url: "",
    min_price: 0,
    max_price: 0,
    status: "draft" as any,
    platform_fee_percent: 3,
  });

  const updateField = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36);
  };

  const validateForm = () => {
    if (!user) return false;
    if (!form.title || !form.venue_name || !form.city || !form.event_date) {
      toast.error("Mohon lengkapi field yang wajib diisi");
      return false;
    }
    return true;
  };

  const handleSubmitClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    if (!user) return;
    setLoading(true);
    const slug = generateSlug(form.title);
    const feeChanged = form.platform_fee_percent !== 3;
    const { error } = await supabase.from("events").insert({
      ...form,
      slug,
      organizer_id: user.id,
      organizer_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Organizer",
      min_price: form.min_price as any,
      max_price: form.max_price as any,
      platform_fee_percent: form.platform_fee_percent,
      fee_status: feeChanged ? "pending_approval" : "approved",
    } as any);

    setLoading(false);
    if (error) {
      toast.error("Gagal membuat event: " + error.message);
    } else {
      toast.success("Event berhasil dibuat!");
      navigate("/dashboard/events");
    }
  };

  return (
    <div className="max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Link to="/dashboard/events" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-1">Buat Event Baru</h1>
        <p className="text-sm text-muted-foreground mb-8">Isi detail event yang ingin kamu buat</p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmitClick}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="space-y-6"
      >
        {/* Section: Basic Info */}
        <div className="bg-card rounded-2xl border border-border p-6 md:p-8" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-base font-bold text-foreground">Informasi Dasar</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <Label className="text-sm text-foreground font-medium">Judul Event <span className="text-destructive">*</span></Label>
              <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} placeholder="Nama event" required className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Tipe</Label>
              <select value={form.type} onChange={(e) => updateField("type", e.target.value)} className="mt-1.5 w-full h-11 px-3 rounded-xl border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary transition-all">
                <option value="event">Event</option>
                <option value="atraksi">Atraksi</option>
              </select>
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Kategori</Label>
              <select value={form.category} onChange={(e) => updateField("category", e.target.value)} className="mt-1.5 w-full h-11 px-3 rounded-xl border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary transition-all">
                {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label className="text-sm text-foreground font-medium">Deskripsi Singkat</Label>
              <Input value={form.short_description} onChange={(e) => updateField("short_description", e.target.value)} placeholder="Ringkasan event" className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-sm text-foreground font-medium">Deskripsi Lengkap</Label>
              <textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Detail event..." rows={4} className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none transition-all" />
            </div>
          </div>
        </div>

        {/* Section: Location */}
        <div className="bg-card rounded-2xl border border-border p-6 md:p-8" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-base font-bold text-foreground">Lokasi</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label className="text-sm text-foreground font-medium">Venue <span className="text-destructive">*</span></Label>
              <Input value={form.venue_name} onChange={(e) => updateField("venue_name", e.target.value)} placeholder="Nama venue" required className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Alamat Venue</Label>
              <Input value={form.venue_address} onChange={(e) => updateField("venue_address", e.target.value)} placeholder="Alamat lengkap" className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Kota <span className="text-destructive">*</span></Label>
              <Input value={form.city} onChange={(e) => updateField("city", e.target.value)} placeholder="Kota" required className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Negara</Label>
              <Input value={form.country} onChange={(e) => updateField("country", e.target.value)} placeholder="Indonesia" className="mt-1.5 h-11 rounded-xl" />
            </div>
          </div>
        </div>

        {/* Section: Date & Time */}
        <div className="bg-card rounded-2xl border border-border p-6 md:p-8" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-base font-bold text-foreground">Jadwal</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label className="text-sm text-foreground font-medium">Tanggal Mulai <span className="text-destructive">*</span></Label>
              <Input type="datetime-local" value={form.event_date} onChange={(e) => updateField("event_date", e.target.value)} required className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Tanggal Selesai</Label>
              <Input type="datetime-local" value={form.event_end_date} onChange={(e) => updateField("event_end_date", e.target.value)} className="mt-1.5 h-11 rounded-xl" />
            </div>
          </div>
        </div>

        {/* Section: Pricing & Media */}
        <div className="bg-card rounded-2xl border border-border p-6 md:p-8" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-base font-bold text-foreground">Harga & Media</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label className="text-sm text-foreground font-medium">Harga Min (Rp)</Label>
              <Input type="number" value={form.min_price} onChange={(e) => updateField("min_price", Number(e.target.value))} className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Harga Max (Rp)</Label>
              <Input type="number" value={form.max_price} onChange={(e) => updateField("max_price", Number(e.target.value))} className="mt-1.5 h-11 rounded-xl" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-sm text-foreground font-medium">Gambar Event</Label>
              <div className="mt-1.5">
                <ImageUpload value={form.image_url} onChange={(url) => updateField("image_url", url)} />
              </div>
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Status</Label>
              <select value={form.status} onChange={(e) => updateField("status", e.target.value)} className="mt-1.5 w-full h-11 px-3 rounded-xl border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary transition-all">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <Label className="text-sm text-foreground font-medium">Fee Platform (%)</Label>
              <Input type="number" step="0.01" min="0" max="100" value={form.platform_fee_percent} onChange={(e) => updateField("platform_fee_percent", Number(e.target.value))} className="mt-1.5 h-11 rounded-xl" />
              {form.platform_fee_percent !== 3 && (
                <p className="text-xs text-primary mt-1">Fee non-default akan memerlukan persetujuan superadmin</p>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading} className="h-12 px-8 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-md shadow-primary/20">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Event"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate("/dashboard/events")} className="h-12 px-6 rounded-xl">
            Batal
          </Button>
        </div>
      </motion.form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Simpan Event?"
        description={`Event "${form.title}" akan disimpan sebagai ${form.status === "published" ? "Published" : "Draft"}.`}
        confirmLabel="Ya, Simpan"
        onConfirm={handleConfirmSave}
      />
    </div>
  );
};

export default CreateEvent;
