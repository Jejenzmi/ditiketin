import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ImageUpload from "@/components/ImageUpload";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Loader2 } from "lucide-react";

const categories = [
  { value: "musik", label: "Musik" },
  { value: "olahraga", label: "Olahraga" },
  { value: "seminar", label: "Seminar" },
  { value: "festival", label: "Festival" },
  { value: "teater", label: "Teater" },
  { value: "konferensi", label: "Konferensi" },
  { value: "lainnya", label: "Lainnya" },
];

const EditEvent = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [form, setForm] = useState({
    title: "",
    category: "musik",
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
    status: "draft",
  });

  useEffect(() => {
    if (!id) return;
    supabase.from("events").select("*").eq("id", id).single().then(({ data, error }) => {
      setFetching(false);
      if (error || !data) { toast.error("Event tidak ditemukan"); navigate("/dashboard/events"); return; }
      const toLocalDatetime = (d: string | null) => d ? new Date(d).toISOString().slice(0, 16) : "";
      setForm({
        title: data.title,
        category: data.category,
        type: data.type as "event" | "atraksi",
        description: data.description || "",
        short_description: data.short_description || "",
        venue_name: data.venue_name,
        venue_address: data.venue_address || "",
        city: data.city,
        country: data.country || "Indonesia",
        event_date: toLocalDatetime(data.event_date),
        event_end_date: toLocalDatetime(data.event_end_date),
        image_url: data.image_url || "",
        min_price: data.min_price || 0,
        max_price: data.max_price || 0,
        status: data.status,
      });
    });
  }, [id, navigate]);

  const updateField = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    setLoading(true);
    const { error } = await supabase.from("events").update({
      title: form.title,
      category: form.category as any,
      type: form.type as any,
      description: form.description || null,
      short_description: form.short_description || null,
      venue_name: form.venue_name,
      venue_address: form.venue_address || null,
      city: form.city,
      country: form.country,
      event_date: form.event_date,
      event_end_date: form.event_end_date || null,
      image_url: form.image_url || null,
      min_price: form.min_price as any,
      max_price: form.max_price as any,
      status: form.status as any,
    } as any).eq("id", id);

    setLoading(false);
    if (error) toast.error("Gagal menyimpan: " + error.message);
    else { toast.success("Event berhasil diperbarui!"); navigate("/dashboard/events"); }
  };

  if (fetching) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-foreground mb-6">Edit Event</h1>
      <form onSubmit={handleSubmit} className="space-y-5 bg-card rounded-xl border border-border p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label className="text-sm text-foreground">Judul Event *</Label>
            <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} required className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Tipe</Label>
            <select value={form.type} onChange={(e) => updateField("type", e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary">
              <option value="event">Event</option>
              <option value="atraksi">Atraksi</option>
            </select>
          </div>
          <div>
            <Label className="text-sm text-foreground">Kategori</Label>
            <select value={form.category} onChange={(e) => updateField("category", e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary">
              {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Label className="text-sm text-foreground">Deskripsi Singkat</Label>
            <Input value={form.short_description} onChange={(e) => updateField("short_description", e.target.value)} className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-sm text-foreground">Deskripsi Lengkap</Label>
            <textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} rows={4} className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Venue *</Label>
            <Input value={form.venue_name} onChange={(e) => updateField("venue_name", e.target.value)} required className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Alamat Venue</Label>
            <Input value={form.venue_address} onChange={(e) => updateField("venue_address", e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Kota *</Label>
            <Input value={form.city} onChange={(e) => updateField("city", e.target.value)} required className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Negara</Label>
            <Input value={form.country} onChange={(e) => updateField("country", e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Tanggal Mulai *</Label>
            <Input type="datetime-local" value={form.event_date} onChange={(e) => updateField("event_date", e.target.value)} required className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Tanggal Selesai</Label>
            <Input type="datetime-local" value={form.event_end_date} onChange={(e) => updateField("event_end_date", e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Harga Min (Rp)</Label>
            <Input type="number" value={form.min_price} onChange={(e) => updateField("min_price", Number(e.target.value))} className="mt-1" />
          </div>
          <div>
            <Label className="text-sm text-foreground">Harga Max (Rp)</Label>
            <Input type="number" value={form.max_price} onChange={(e) => updateField("max_price", Number(e.target.value))} className="mt-1" />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-sm text-foreground">Gambar Event</Label>
            <div className="mt-1">
              <ImageUpload value={form.image_url} onChange={(url) => updateField("image_url", url)} />
            </div>
          </div>
          <div>
            <Label className="text-sm text-foreground">Status</Label>
            <select value={form.status} onChange={(e) => updateField("status", e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Perubahan"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate("/dashboard/events")}>Batal</Button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;
