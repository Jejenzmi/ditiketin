import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventCard from "@/components/EventCard";
import AttractionCard from "@/components/AttractionCard";
import { useSearchEvents } from "@/lib/events";
import { Loader2, X, Search, MapPin, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const categories = [
  { key: "semua", label: "Semua" },
  { key: "musik", label: "🎵 Musik" },
  { key: "olahraga", label: "⚽ Olahraga" },
  { key: "seminar", label: "🎤 Seminar" },
  { key: "festival", label: "🎪 Festival" },
  { key: "teater", label: "🎭 Teater" },
  { key: "konferensi", label: "📋 Konferensi" },
];

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const type = searchParams.get("type") || "semua";
  const category = searchParams.get("category") || "semua";
  const city = searchParams.get("city") || "";

  const { data: results, isLoading } = useSearchEvents({
    query: query || undefined,
    category: category !== "semua" ? category : undefined,
    city: city || undefined,
    type: type !== "semua" ? type : undefined,
  });

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== "semua") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    setSearchParams(params);
  };

  const hasFilters = category !== "semua" || city || type !== "semua";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6"
        >
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>›</span>
          <span className="text-foreground font-medium">Pencarian</span>
          {query && (
            <>
              <span>›</span>
              <span className="text-foreground font-medium">"{query}"</span>
            </>
          )}
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display mb-1">
            {query ? `Hasil untuk "${query}"` : "Jelajahi Event"}
          </h1>
          <p className="text-muted-foreground text-sm">
            Temukan event dan atraksi menarik di sekitarmu
          </p>
        </motion.div>

        {/* Filters Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl border border-border bg-card p-4 md:p-5 mb-6 shadow-[var(--shadow-card)]"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            Filter
          </div>

          <div className="flex flex-wrap gap-3 items-end">
            {/* Type toggle */}
            <div className="flex rounded-xl overflow-hidden border border-border">
              {[
                { key: "semua", label: "Semua" },
                { key: "event", label: "Event" },
                { key: "atraksi", label: "Atraksi" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => updateParam("type", t.key)}
                  className={`px-4 py-2 text-sm font-medium transition-all ${
                    type === t.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Category pills */}
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c.key}
                  onClick={() => updateParam("category", c.key)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                    category === c.key
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* City filter */}
            <div className="relative min-w-[160px]">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Filter kota..."
                value={city}
                onChange={(e) => updateParam("city", e.target.value)}
                className="pl-9 h-10 rounded-xl bg-muted/50 border-border focus:bg-background transition-colors"
              />
            </div>

            {hasFilters && (
              <button
                onClick={() => setSearchParams(query ? { q: query } : {})}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors h-10"
              >
                <X className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          <p className="text-xs text-muted-foreground mt-4">
            {results?.length || 0} hasil ditemukan
          </p>
        </motion.div>

        {/* Results */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
          </div>
        ) : results && results.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
              >
                {event.type === "atraksi" ? (
                  <AttractionCard event={event} />
                ) : (
                  <EventCard event={event} />
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center py-24 rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]"
          >
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-muted mb-4">
              <Search className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium text-foreground mb-1">Tidak ada hasil ditemukan</p>
            <p className="text-sm text-muted-foreground">Coba ubah kata kunci atau filter pencarian</p>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SearchPage;
