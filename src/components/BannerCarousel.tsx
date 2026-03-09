import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Calendar, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { type Event, formatDateShort, formatPrice } from "@/lib/events";
import { motion, AnimatePresence } from "framer-motion";

interface BannerCarouselProps {
  events: Event[];
}

const BannerCarousel = ({ events }: BannerCarouselProps) => {
  const [current, setCurrent] = useState(0);
  const total = events.length;

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, total]);

  if (total === 0) return null;

  const event = events[current];

  return (
    <section className="relative w-full overflow-hidden bg-secondary">
      <div className="relative aspect-[16/7] md:aspect-[16/5]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <img
              src={event.image_url || "/placeholder.svg"}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-secondary/90 via-secondary/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-secondary/70 via-transparent to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Content overlay */}
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="max-w-lg"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-foreground/80 bg-primary/20 backdrop-blur-sm px-3 py-1 rounded-full border border-primary/30">
                    <Calendar className="w-3 h-3" /> {formatDateShort(event.event_date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-foreground/80 bg-navbar-foreground/10 backdrop-blur-sm px-3 py-1 rounded-full border border-navbar-foreground/10">
                    <MapPin className="w-3 h-3" /> {event.city}
                  </span>
                </div>
                <h2 className="text-2xl md:text-4xl font-bold text-white mb-3 leading-tight tracking-tight">
                  {event.title}
                </h2>
                {event.short_description && (
                  <p className="text-sm text-white/70 mb-4 line-clamp-2 max-w-md">{event.short_description}</p>
                )}
                <div className="flex items-center gap-4">
                  <Link
                    to={`/event/${event.slug}`}
                    className="inline-flex items-center px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/30"
                  >
                    Beli Tiket
                  </Link>
                  {event.min_price > 0 && (
                    <span className="text-sm text-white/60">
                      Mulai <span className="text-primary font-bold">{formatPrice(event.min_price)}</span>
                    </span>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation */}
        {total > 1 && (
          <>
            <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 flex items-center justify-center transition-all border border-white/10">
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
            <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 flex items-center justify-center transition-all border border-white/10">
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </>
        )}
      </div>

      {/* Dots */}
      {total > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {events.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all duration-400 ${i === current ? "w-8 bg-primary" : "w-3 bg-white/30 hover:bg-white/50"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default BannerCarousel;
