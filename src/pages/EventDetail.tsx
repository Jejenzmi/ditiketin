import { useParams, Link, useNavigate } from "react-router-dom";
import { MapPin, ChevronRight, Minus, Plus, Calendar, Clock, Users, Share2, Heart, ArrowLeft, Loader2, Ticket, ShieldCheck } from "lucide-react";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useEvent, useTicketCategories, formatPrice, formatDate, formatTime, formatDateShort, categoryLabels } from "@/lib/events";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { motion } from "framer-motion";

const EventDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: event, isLoading: eventLoading } = useEvent(slug || "");
  const { data: categories, isLoading: catLoading } = useTicketCategories(event?.id || "");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const { user } = useAuth();
  const navigate = useNavigate();

  const updateQty = (catId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[catId] || 0;
      const next = Math.max(0, Math.min(10, current + delta));
      return { ...prev, [catId]: next };
    });
  };

  const totalAmount = categories?.reduce((sum, cat) => sum + (quantities[cat.id] || 0) * cat.price, 0) || 0;
  const totalTickets = Object.values(quantities).reduce((a, b) => a + b, 0);

  const handleCheckout = () => {
    if (!user) { toast.error("Silakan login terlebih dahulu"); navigate("/login"); return; }
    if (!event || !categories) return;
    const items = categories
      .filter((cat) => (quantities[cat.id] || 0) > 0)
      .map((cat) => ({ categoryId: cat.id, categoryName: cat.name, price: cat.price, quantity: quantities[cat.id] }));
    navigate("/checkout", { state: { eventId: event.id, eventTitle: event.title, eventSlug: event.slug, items, totalAmount } });
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title: event?.title, url: window.location.href });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link disalin!");
    }
  };

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Calendar className="w-8 h-8 text-primary" />
          </div>
          <p className="text-muted-foreground text-lg">Acara tidak ditemukan</p>
          <Link to="/" className="text-sm text-primary font-semibold hover:underline">Kembali ke Beranda</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Image */}
      <div className="relative w-full overflow-hidden bg-secondary">
        <div className="aspect-[16/6] md:aspect-[16/5] relative">
          <img
            src={event.image_url || "/placeholder.svg"}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/70 via-transparent to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <div className="container mx-auto px-4 pb-6 md:pb-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-white/50 text-xs mb-4">
                <Link to="/" className="hover:text-white flex items-center gap-1 transition-colors">
                  <ArrowLeft className="w-3 h-3" /> Home
                </Link>
                <ChevronRight className="w-3 h-3" />
                <Link to="/search" className="hover:text-white transition-colors">Event</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white/70 truncate max-w-[200px]">{event.title}</span>
              </div>

              {/* Tags */}
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  <Calendar className="w-3 h-3" /> {formatDateShort(event.event_date)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  <MapPin className="w-3 h-3" /> {event.city}
                </span>
                <span className="inline-flex items-center text-xs font-semibold text-accent-foreground bg-accent/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm">
                  {categoryLabels[event.category] || event.category}
                </span>
              </div>

              <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight max-w-3xl">
                {event.title}
              </h1>

              {event.short_description && (
                <p className="text-sm md:text-base text-white/50 mt-2 max-w-xl line-clamp-2">{event.short_description}</p>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Quick info bar */}
      <div className="border-b border-border bg-card/80 backdrop-blur-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-3.5 gap-4 overflow-x-auto scrollbar-hide">
            <div className="flex items-center gap-5 md:gap-6 shrink-0">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-foreground font-medium">{formatDate(event.event_date)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-foreground font-medium">
                  {formatTime(event.event_date)}{event.event_end_date && ` - ${formatTime(event.event_end_date)}`} WIB
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-foreground font-medium">{event.venue_name}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={handleShare} className="p-2.5 rounded-xl border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-muted-foreground hover:text-primary">
                <Share2 className="w-4 h-4" />
              </button>
              <button className="p-2.5 rounded-xl border border-border hover:bg-destructive/5 hover:border-destructive/30 transition-all text-muted-foreground hover:text-destructive">
                <Heart className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Description & Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-2 space-y-8"
          >
            {/* Description */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1.5 h-7 bg-gradient-to-b from-primary to-accent rounded-full" />
                <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">Tentang Event Ini</h2>
              </div>
              <div className="bg-card rounded-2xl border border-border p-6 md:p-8" style={{ boxShadow: "var(--shadow-card)" }}>
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                  {event.description || "Deskripsi belum tersedia."}
                </p>
              </div>
            </div>

            {/* Event Info */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1.5 h-7 bg-gradient-to-b from-primary to-accent rounded-full" />
                <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">Detail Event</h2>
              </div>
              <div className="bg-card rounded-2xl border border-border p-6 md:p-8" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <InfoItem icon={Calendar} label="Tanggal" value={formatDate(event.event_date)} />
                  <InfoItem icon={Clock} label="Waktu" value={`${formatTime(event.event_date)}${event.event_end_date ? ` - ${formatTime(event.event_end_date)}` : ""} WIB`} />
                  <InfoItem icon={MapPin} label="Lokasi" value={`${event.venue_name}${event.venue_address ? `, ${event.venue_address}` : ""}, ${event.city}`} />
                  <InfoItem icon={Users} label="Penyelenggara" value={event.organizer_name} />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Ticket Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="lg:sticky lg:top-20">
              <div className="bg-card rounded-2xl border border-border overflow-hidden" style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="p-5 bg-gradient-to-r from-secondary to-secondary/90">
                  <h2 className="text-base md:text-lg font-bold text-secondary-foreground tracking-tight flex items-center gap-2">
                    <Ticket className="w-4 h-4" /> Pilih Tiket
                  </h2>
                  {event.min_price !== undefined && event.min_price > 0 && (
                    <p className="text-xs text-secondary-foreground/50 mt-0.5">Mulai dari {formatPrice(event.min_price)}</p>
                  )}
                </div>

                {catLoading ? (
                  <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : categories && categories.length > 0 ? (
                  <div className="divide-y divide-border">
                    {categories.map((cat) => {
                      const remaining = cat.quota - cat.sold;
                      const isSoldOut = remaining <= 0;
                      const qty = quantities[cat.id] || 0;
                      return (
                        <div key={cat.id} className={`p-4 transition-colors ${qty > 0 ? "bg-primary/5" : "hover:bg-muted/30"}`}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-foreground text-sm">{cat.name}</h4>
                              {cat.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{cat.description}</p>}
                              <p className="text-sm font-bold text-accent mt-1.5">{formatPrice(cat.price)}</p>
                              <span className={`text-[10px] font-semibold mt-1 inline-block px-2 py-0.5 rounded-full ${isSoldOut ? "text-destructive bg-destructive/10" : remaining <= 20 ? "text-accent bg-accent/10" : "text-available bg-available/10"}`}>
                                {isSoldOut ? "Habis" : `Sisa ${remaining}`}
                              </span>
                            </div>
                            {!isSoldOut && (
                              <div className="flex items-center gap-1.5 shrink-0 mt-1">
                                <button
                                  onClick={() => updateQty(cat.id, -1)}
                                  disabled={qty === 0}
                                  className="w-8 h-8 rounded-xl border border-border flex items-center justify-center text-foreground disabled:opacity-20 hover:bg-primary/10 hover:border-primary/30 transition-all"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-7 text-center text-sm font-bold text-foreground">{qty}</span>
                                <button
                                  onClick={() => updateQty(cat.id, 1)}
                                  disabled={qty >= Math.min(10, remaining)}
                                  className="w-8 h-8 rounded-xl border border-border flex items-center justify-center text-foreground disabled:opacity-20 hover:bg-primary/10 hover:border-primary/30 transition-all"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <Ticket className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Belum ada tiket tersedia</p>
                  </div>
                )}

                {/* Summary & CTA */}
                {totalTickets > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 border-t border-border bg-muted/30 space-y-4"
                  >
                    <div className="space-y-1.5">
                      {categories?.filter((c) => (quantities[c.id] || 0) > 0).map((cat) => (
                        <div key={cat.id} className="flex justify-between text-xs text-muted-foreground">
                          <span>{cat.name} × {quantities[cat.id]}</span>
                          <span className="font-medium">{formatPrice(cat.price * quantities[cat.id])}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-border">
                      <div>
                        <span className="text-xs text-muted-foreground">{totalTickets} tiket</span>
                        <p className="text-xl font-bold text-accent">{formatPrice(totalAmount)}</p>
                      </div>
                    </div>
                    <Button
                      onClick={handleCheckout}
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-xl h-12 text-sm shadow-lg shadow-primary/25 transition-all"
                    >
                      Beli Sekarang
                    </Button>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground justify-center">
                      <ShieldCheck className="w-3.5 h-3.5 text-available" />
                      <span>Transaksi aman & terenkripsi</span>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

const InfoItem = ({ icon: Icon, label, value }: { icon: any; label: string; value: string }) => (
  <div className="flex items-start gap-3">
    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center shrink-0">
      <Icon className="w-4 h-4 text-primary" />
    </div>
    <div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</p>
      <p className="text-sm text-foreground font-medium mt-0.5">{value}</p>
    </div>
  </div>
);

export default EventDetail;
