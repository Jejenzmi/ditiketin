import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import BannerCarousel from "@/components/BannerCarousel";
import EventSection from "@/components/EventSection";
import EventCard from "@/components/EventCard";
import AttractionSection from "@/components/AttractionSection";
import DestinationSection from "@/components/DestinationSection";
import Footer from "@/components/Footer";
import { useEvents, useFeaturedEvents, categoryLabels } from "@/lib/events";
import { Loader2, Sparkles, TrendingUp, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const categoryIcons: Record<string, string> = {
  musik: "🎵", olahraga: "⚽", seminar: "📚", festival: "🎪", teater: "🎭", konferensi: "💼", lainnya: "✨",
};

const Index = () => {
  const { data: allEvents, isLoading } = useEvents();
  const { data: featuredEvents } = useFeaturedEvents();
  const [activeCategory, setActiveCategory] = useState("semua");

  const filteredEvents = useMemo(() => {
    if (!allEvents) return [];
    if (activeCategory === "semua") return allEvents;
    return allEvents.filter((e) => e.category === activeCategory);
  }, [allEvents, activeCategory]);

  const categories = ["semua", ...Object.keys(categoryLabels)];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Banner */}
      {featuredEvents && featuredEvents.length > 0 ? (
        <BannerCarousel events={featuredEvents} />
      ) : (
        <section className="relative overflow-hidden bg-secondary py-20 md:py-28">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, hsl(36 95% 52% / 0.3), transparent 50%), radial-gradient(circle at 80% 50%, hsl(225 35% 30% / 0.5), transparent 50%)" }} />
          <div className="container mx-auto px-4 relative">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-full mb-4 border border-primary/20">
                <Sparkles className="w-3 h-3" /> Platform Tiket #1 di Indonesia
              </span>
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight tracking-tight">
                Temukan Event<br />
                <span className="text-gradient">Seru & Terbaik</span>
              </h1>
              <p className="text-white/60 text-base md:text-lg mb-6 max-w-lg">
                Beli tiket konser, festival, seminar, dan atraksi wisata dengan mudah dan aman.
              </p>
              <div className="flex gap-3">
                <Link to="/search" className="inline-flex items-center px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/25">
                  Jelajahi Event
                </Link>
                <Link to="/dashboard" className="inline-flex items-center px-6 py-3 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all border border-white/10 backdrop-blur-sm">
                  Buat Event
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Quick Stats */}
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-3 gap-3 -mt-6 relative z-10"
        >
          {[
            { icon: Zap, label: "Proses Cepat", desc: "Beli tiket dalam 30 detik" },
            { icon: TrendingUp, label: "Event Terpercaya", desc: "Ratusan event terverifikasi" },
            { icon: Sparkles, label: "Harga Terbaik", desc: "Garansi harga resmi" },
          ].map((item, i) => (
            <div key={i} className="glass-card rounded-2xl p-4 md:p-5 text-center">
              <item.icon className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-xs md:text-sm font-semibold text-foreground">{item.label}</p>
              <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5 hidden sm:block">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Category filter tabs */}
          <div className="container mx-auto px-4 pt-10 md:pt-14">
            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }}>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-1">Jelajahi Event</h2>
              <p className="text-sm text-muted-foreground mb-5">Temukan event berdasarkan kategori favoritmu</p>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeCategory === cat ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"}`}
                  >
                    {cat === "semua" ? "🔥 Semua" : `${categoryIcons[cat] || "✨"} ${categoryLabels[cat]}`}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Filtered events grid */}
          <section className="py-6 md:py-8">
            <div className="container mx-auto px-4">
              {filteredEvents.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredEvents.slice(0, 8).map((event, i) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: i * 0.04 }}
                    >
                      <EventCard event={event} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-muted/50 rounded-2xl">
                  <p className="text-muted-foreground">Belum ada event di kategori ini</p>
                </div>
              )}
              {filteredEvents.length > 8 && (
                <div className="text-center mt-6">
                  <Link to={`/search${activeCategory !== "semua" ? `?category=${activeCategory}` : ""}`} className="inline-flex items-center px-6 py-3 rounded-xl border border-border text-sm font-semibold text-foreground hover:bg-muted transition-all">
                    Lihat Semua Event
                  </Link>
                </div>
              )}
            </div>
          </section>

          <div className="border-t border-border/50" />

          <AttractionSection title="Yang Seru di Singapura" country="Singapore" />
          <AttractionSection title="Lagi Populer di Malaysia" country="Malaysia" />

          <div className="border-t border-border/50" />

          <DestinationSection />

          {/* CTA Section */}
          <section className="py-14 md:py-20">
            <div className="container mx-auto px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="relative bg-secondary rounded-3xl p-8 md:p-14 overflow-hidden text-center"
              >
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 30% 50%, hsl(36 95% 52% / 0.3), transparent 50%)" }} />
                <div className="relative">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">Punya Event? Jual Tiket di Ditiketin</h2>
                  <p className="text-white/60 text-sm md:text-base mb-6 max-w-md mx-auto">
                    Kelola event, jual tiket, dan pantau analytics dalam satu platform.
                  </p>
                  <Link to="/dashboard" className="inline-flex items-center px-7 py-3.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/30">
                    Mulai Sekarang — Gratis
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>
        </>
      )}

      <Footer />
    </div>
  );
};

// Inline import for grid usage
import EventCard from "@/components/EventCard";

export default Index;
