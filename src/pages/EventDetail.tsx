import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MapPin, Clock, ArrowLeft, Users, Minus, Plus } from "lucide-react";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEvent, useTicketCategories, formatPrice, formatDate, formatTime, categoryLabels } from "@/lib/events";
import { Loader2 } from "lucide-react";

const EventDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: event, isLoading: eventLoading } = useEvent(slug || "");
  const { data: categories, isLoading: catLoading } = useTicketCategories(event?.id || "");
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const updateQty = (catId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[catId] || 0;
      const next = Math.max(0, Math.min(10, current + delta));
      return { ...prev, [catId]: next };
    });
  };

  const totalAmount = categories?.reduce((sum, cat) => {
    return sum + (quantities[cat.id] || 0) * cat.price;
  }, 0) || 0;

  const totalTickets = Object.values(quantities).reduce((a, b) => a + b, 0);

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Acara tidak ditemukan</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-16">
        <div className="relative h-[50vh] overflow-hidden">
          <img
            src={event.image_url || "/placeholder.svg"}
            alt={event.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/20" />
        </div>

        <div className="container mx-auto px-4 -mt-32 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Kembali
            </Link>

            <div className="flex flex-wrap gap-3 mb-4">
              <Badge variant="secondary" className="text-xs">
                {categoryLabels[event.category] || event.category}
              </Badge>
              {event.is_featured && (
                <Badge className="bg-gradient-primary text-primary-foreground text-xs">
                  Featured
                </Badge>
              )}
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display text-foreground mb-4">
              {event.title}
            </h1>

            <p className="text-lg text-muted-foreground max-w-3xl mb-8">
              {event.short_description}
            </p>

            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span>{formatDate(event.event_date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                <span>{formatTime(event.event_date)}{event.event_end_date && ` - ${formatTime(event.event_end_date)}`}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <span>{event.venue_name}, {event.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span>Oleh {event.organizer_name}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Description */}
            <div className="lg:col-span-2">
              <div className="bg-card rounded-xl border border-border p-6 md:p-8">
                <h2 className="text-2xl font-bold font-display text-foreground mb-4">
                  Tentang Acara
                </h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>

                <div className="mt-8 pt-8 border-t border-border">
                  <h3 className="text-lg font-semibold font-display text-foreground mb-4">Lokasi</h3>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-foreground font-medium">{event.venue_name}</p>
                      <p className="text-sm text-muted-foreground">{event.venue_address}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Ticket Selection */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                  <div className="p-6 border-b border-border">
                    <h2 className="text-xl font-bold font-display text-foreground">Pilih Tiket</h2>
                  </div>

                  {catLoading ? (
                    <div className="p-6 flex justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {categories?.map((cat) => {
                        const remaining = cat.quota - cat.sold;
                        const isSoldOut = remaining <= 0;
                        const qty = quantities[cat.id] || 0;

                        return (
                          <div key={cat.id} className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-semibold text-foreground">{cat.name}</h4>
                                {cat.description && (
                                  <p className="text-xs text-muted-foreground mt-0.5">{cat.description}</p>
                                )}
                              </div>
                              <p className="text-lg font-bold text-gradient-primary whitespace-nowrap">
                                {formatPrice(cat.price)}
                              </p>
                            </div>
                            <div className="flex items-center justify-between mt-3">
                              <span className={`text-xs ${remaining <= 20 ? "text-destructive" : "text-muted-foreground"}`}>
                                {isSoldOut ? "Habis" : `Sisa ${remaining} tiket`}
                              </span>
                              {!isSoldOut && (
                                <div className="flex items-center gap-3">
                                  <button
                                    onClick={() => updateQty(cat.id, -1)}
                                    disabled={qty === 0}
                                    className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-secondary-foreground disabled:opacity-30 hover:bg-secondary/80 transition-colors"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="w-6 text-center font-semibold text-foreground">{qty}</span>
                                  <button
                                    onClick={() => updateQty(cat.id, 1)}
                                    disabled={qty >= Math.min(10, remaining)}
                                    className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-secondary-foreground disabled:opacity-30 hover:bg-secondary/80 transition-colors"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {totalTickets > 0 && (
                    <div className="p-6 border-t border-border space-y-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{totalTickets} tiket</span>
                        <span className="text-2xl font-bold text-gradient-primary">{formatPrice(totalAmount)}</span>
                      </div>
                      <Button variant="hero" className="w-full" size="lg">
                        Beli Sekarang
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default EventDetail;
