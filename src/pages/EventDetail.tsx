import { useParams, Link } from "react-router-dom";
import { MapPin, ChevronRight, Minus, Plus, Calendar, Clock, Users } from "lucide-react";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useEvent, useTicketCategories, formatPrice, formatDate, formatTime } from "@/lib/events";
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
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Acara tidak ditemukan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-1.5 text-xs md:text-sm text-muted-foreground flex-wrap">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/search" className="hover:text-foreground transition-colors">Event</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">{event.title.toUpperCase()}</span>
        </div>
      </div>

      {/* Event Header */}
      <div className="container mx-auto px-4 mb-4 md:mb-6">
        <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2">
          {event.title.toUpperCase()}
        </h1>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="w-4 h-4 text-primary" />
          <span className="text-sm">{event.venue_name}, {event.city}</span>
        </div>
      </div>

      {/* Event Image */}
      <div className="container mx-auto px-4 mb-6 md:mb-8">
        <div className="flex justify-center">
          <img
            src={event.image_url || "/placeholder.svg"}
            alt={event.title}
            className="max-w-2xl w-full rounded-lg"
          />
        </div>
      </div>

      {/* Content Grid */}
      <div className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Left: Description */}
          <div className="lg:col-span-2">
            <div className="mb-6 md:mb-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <h2 className="text-lg md:text-xl font-bold text-foreground">Tentang Event Ini</h2>
              </div>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            {/* Event Info */}
            <div className="bg-card rounded-lg border border-border p-4 md:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <h2 className="text-lg md:text-xl font-bold text-foreground">Info Event</h2>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="text-foreground">{formatDate(event.event_date)}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="text-foreground">{formatTime(event.event_date)}{event.event_end_date && ` - ${formatTime(event.event_end_date)}`} WIB</span>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="text-foreground">{event.venue_name}, {event.venue_address || event.city}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="text-foreground">{event.organizer_name}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Ticket Selection */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-20">
              <div className="bg-card rounded-lg border border-border overflow-hidden">
                <div className="p-4 bg-navbar">
                  <h2 className="text-base md:text-lg font-bold text-navbar-foreground">Pilih Tiket</h2>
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
                          <div className="mb-1">
                            <h4 className="font-semibold text-foreground text-sm">{cat.name}</h4>
                            {cat.description && (
                              <p className="text-xs text-muted-foreground">{cat.description}</p>
                            )}
                          </div>
                          <p className="text-sm font-bold text-price mb-2">
                            {formatPrice(cat.price)}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className={`text-xs ${isSoldOut ? "text-destructive" : remaining <= 20 ? "text-price" : "text-available"}`}>
                              {isSoldOut ? "Habis" : `Sisa ${remaining}`}
                            </span>
                            {!isSoldOut && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => updateQty(cat.id, -1)}
                                  disabled={qty === 0}
                                  className="w-7 h-7 rounded border border-border flex items-center justify-center text-foreground disabled:opacity-30 hover:bg-muted transition-colors"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-6 text-center text-sm font-semibold text-foreground">{qty}</span>
                                <button
                                  onClick={() => updateQty(cat.id, 1)}
                                  disabled={qty >= Math.min(10, remaining)}
                                  className="w-7 h-7 rounded border border-border flex items-center justify-center text-foreground disabled:opacity-30 hover:bg-muted transition-colors"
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
                )}

                {totalTickets > 0 && (
                  <div className="p-4 border-t border-border space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">{totalTickets} tiket</span>
                      <span className="text-lg font-bold text-price">{formatPrice(totalAmount)}</span>
                    </div>
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
                      Beli Sekarang
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default EventDetail;
