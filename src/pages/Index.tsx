import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import BannerCarousel from "@/components/BannerCarousel";
import EventCard from "@/components/EventCard";
import AttractionSection from "@/components/AttractionSection";
import DestinationSection from "@/components/DestinationSection";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { useEvents, useFeaturedEvents, categoryLabels } from "@/lib/events";
import { useRecentlyViewed, useRecommendedEvents } from "@/hooks/useBehavior";
import { useAuth } from "@/hooks/useAuth";
import { Sparkles, TrendingUp, Zap, Clock, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const categoryIcons: Record<string, string> = {
  musik: "🎵", olahraga: "⚽", seminar: "📚", festival: "🎪", teater: "🎭", konferensi: "💼", lainnya: "✨",
};

const Index = () => {
  const { data: allEvents, isLoading } = useEvents();
  const { data: featuredEvents } = useFeaturedEvents();
  const { user } = useAuth();
  const { data: recentlyViewed } = useRecentlyViewed(4);
  const { data: recommended } = useRecommendedEvents(4);
  const [activeCategory, setActiveCategory] = useState("semua");

  const filteredEvents = useMemo(() => {
    if (!allEvents) return [];
    if (activeCategory === "semua") return allEvents;
    return allEvents.filter((e) => e.category === activeCategory);
  }, [allEvents, activeCategory]);

  const categories = ["semua", ...Object.keys(categoryLabels)];

  return (
    <PageTransition>
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Navbar />

      {/* Hero Banner */}
      {featuredEvents && featuredEvents.length > 0 ? (
        <BannerCarousel events={featuredEvents} />
      ) : (
        <section className="relative overflow-hidden bg-secondary py-16 md:py-28">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, hsl(var(--primary) / 0.4), transparent 50%), radial-gradient(circle at 80% 50%, hsl(var(--accent) / 0.3), transparent 50%)" }} />
          <div className="container mx-auto px-4 relative">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-foreground bg-accent/20 px-3 py-1.5 rounded-full mb-4 border border-accent/30">
                <Sparkles className="w-3 h-3" /> Platform Tiket #1 di Indonesia
              </span>
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight tracking-tight font-display">
                Temukan Event<br />
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Seru & Terbaik</span>
              </h1>
              <p className="text-white/60 text-base md:text-lg mb-6 max-w-lg">
                Beli tiket konser, festival, seminar, dan atraksi wisata dengan mudah dan aman.
              </p>
              <div className="flex gap-3">
                <Link to="/search" className="inline-flex items-center px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-primary/30">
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
          className="grid grid-cols-3 gap-2 md:gap-3 mt-4 md:-mt-6 relative z-10"
        >
          {[
            { icon: Zap, label: "Proses Cepat", desc: "Beli tiket dalam 30 detik", color: "text-primary" },
            { icon: TrendingUp, label: "Event Terpercaya", desc: "Ratusan event terverifikasi", color: "text-accent" },
            { icon: Sparkles, label: "Harga Terbaik", desc: "Garansi harga resmi", color: "text-primary" },
          ].map((item, i) => (
            <div key={i} className="relative overflow-hidden bg-card rounded-2xl border border-border p-3 md:p-5 text-center shadow-[var(--shadow-card)]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-accent/[0.03] pointer-events-none" />
              <div className={`relative w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-1.5 md:mb-2`}>
                <item.icon className={`w-4 h-4 md:w-5 md:h-5 ${item.color}`} />
              </div>
              <p className="relative text-[11px] md:text-sm font-semibold text-foreground">{item.label}</p>
              <p className="relative text-[10px] md:text-xs text-muted-foreground mt-0.5 hidden sm:block">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <>
          {/* Category filter tabs */}
          <div className="container mx-auto px-4 pt-8 md:pt-14">
            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }}>
              <h2 className="text-xl md:text-3xl font-bold text-foreground tracking-tight mb-1 font-display">Jelajahi Event</h2>
              <p className="text-sm text-muted-foreground mb-4 md:mb-5">Temukan event berdasarkan kategori favoritmu</p>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                      activeCategory === cat
                        ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-md shadow-primary/25"
                        : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                    }`}
                  >
                    {cat === "semua" ? "🔥 Semua" : `${categoryIcons[cat] || "✨"} ${categoryLabels[cat]}`}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Filtered events grid */}
          <section className="py-5 md:py-8">
            <div className="container mx-auto px-4">
              {filteredEvents.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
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
                <div className="text-center py-12 bg-card rounded-2xl border border-border shadow-[var(--shadow-card)]">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-3">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-muted-foreground">Belum ada event di kategori ini</p>
                </div>
              )}
              {filteredEvents.length > 8 && (
                <div className="text-center mt-6">
                  <Link to={`/search${activeCategory !== "semua" ? `?category=${activeCategory}` : ""}`} className="inline-flex items-center px-6 py-3 rounded-xl border border-border text-sm font-semibold text-foreground hover:bg-primary/5 hover:border-primary/30 transition-all active:scale-95">
                    Lihat Semua Event
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Recommended for you */}
          {recommended && recommended.length > 0 && (
            <section className="py-5 md:py-8">
              <div className="container mx-auto px-4">
                <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <div className="flex items-center gap-2 mb-4">
                    <Star className="w-5 h-5 text-accent" />
                    <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight font-display">
                      {user ? "Rekomendasi Untukmu" : "Event Populer"}
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {recommended.map((event, i) => (
                      <motion.div key={event.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                        <EventCard event={event} />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </section>
          )}

          {/* Recently viewed */}
          {user && recentlyViewed && recentlyViewed.length > 0 && (
            <section className="py-5 md:py-8">
              <div className="container mx-auto px-4">
                <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight font-display">Terakhir Dilihat</h2>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {recentlyViewed.map((event, i) => (
                      <motion.div key={event.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                        <EventCard event={event} />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </section>
          )}

          <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          <AttractionSection title="Yang Seru di Singapura" country="Singapore" />
          <AttractionSection title="Lagi Populer di Malaysia" country="Malaysia" />

          <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          <DestinationSection />

          {/* CTA Section */}
          <section className="py-10 md:py-20">
            <div className="container mx-auto px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="relative bg-secondary rounded-3xl p-8 md:p-14 overflow-hidden text-center"
              >
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 30% 50%, hsl(var(--primary) / 0.4), transparent 50%), radial-gradient(circle at 75% 60%, hsl(var(--accent) / 0.3), transparent 40%)" }} />
                <div className="relative">
                  <h2 className="text-xl md:text-3xl font-bold text-white mb-3 tracking-tight font-display">Punya Event? Jual Tiket di Ditiketin</h2>
                  <p className="text-white/60 text-sm md:text-base mb-6 max-w-md mx-auto">
                    Kelola event, jual tiket, dan pantau analytics dalam satu platform.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link to="/merchant/login" className="inline-flex items-center px-7 py-3.5 rounded-xl bg-gradient-to-r from-accent to-accent/90 text-accent-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-accent/30 active:scale-95">
                      Masuk sebagai Merchant
                    </Link>
                    <Link to="/merchant/register" className="inline-flex items-center px-7 py-3.5 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all border border-white/20 backdrop-blur-sm active:scale-95">
                      Daftar Merchant — Gratis
                    </Link>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </>
      )}

      <Footer />
    </div>
    </PageTransition>
  );
};

export default Index;
