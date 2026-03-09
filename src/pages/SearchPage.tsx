import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventCard from "@/components/EventCard";
import AttractionCard from "@/components/AttractionCard";
import { useSearchEvents, categoryLabels } from "@/lib/events";
import { Loader2, Filter, X } from "lucide-react";

const categories = [
  { key: "semua", label: "Semua" },
  { key: "musik", label: "Musik" },
  { key: "olahraga", label: "Olahraga" },
  { key: "seminar", label: "Seminar" },
  { key: "festival", label: "Festival" },
  { key: "teater", label: "Teater" },
  { key: "konferensi", label: "Konferensi" },
];

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>›</span>
          <span className="text-foreground font-medium">Pencarian</span>
          {query && (
            <>
              <span>›</span>
              <span className="text-foreground font-medium">"{query}"</span>
            </>
          )}
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Type toggle */}
          <div className="flex rounded-lg border border-border overflow-hidden">
            {[
              { key: "semua", label: "Semua" },
              { key: "event", label: "Event" },
              { key: "atraksi", label: "Atraksi" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => updateParam("type", t.key)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  type === t.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-foreground hover:bg-muted"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Category filter */}
          <select
            value={category}
            onChange={(e) => updateParam("category", e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          >
            {categories.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>

          {/* City filter */}
          <input
            type="text"
            placeholder="Filter kota..."
            value={city}
            onChange={(e) => updateParam("city", e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary w-40"
          />

          {/* Active filter badges */}
          {(category !== "semua" || city || type !== "semua") && (
            <button
              onClick={() => setSearchParams(query ? { q: query } : {})}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors"
            >
              <X className="w-3 h-3" />
              Reset Filter
            </button>
          )}
        </div>

        {/* Results count */}
        <p className="text-sm text-muted-foreground mb-4">
          {results?.length || 0} hasil ditemukan
        </p>

        {/* Results */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : results && results.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.map((event) =>
              event.type === "atraksi" ? (
                <AttractionCard key={event.id} event={event} />
              ) : (
                <EventCard key={event.id} event={event} />
              )
            )}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground mb-2">Tidak ada hasil ditemukan</p>
            <p className="text-sm text-muted-foreground">Coba ubah kata kunci atau filter pencarian</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SearchPage;
