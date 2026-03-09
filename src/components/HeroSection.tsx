import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroConcert from "@/assets/hero-concert.jpg";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const HeroSection = ({ searchQuery, onSearchChange }: HeroSectionProps) => {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroConcert}
          alt="Live concert atmosphere"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/40 to-transparent" />
      </div>

      {/* Glow effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] animate-pulse-glow" />

      <div className="relative z-10 container mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <span className="inline-block px-4 py-1.5 mb-6 text-xs font-semibold tracking-widest uppercase rounded-full border border-primary/30 text-primary bg-primary/5">
            Platform Tiket #1 di Indonesia
          </span>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold font-display leading-tight mb-6">
            <span className="text-foreground">Temukan</span>{" "}
            <span className="text-gradient-primary">Pengalaman</span>
            <br />
            <span className="text-foreground">Tak Terlupakan</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Konser, festival, seminar, dan lebih banyak lagi. Pesan tiket dengan aman dan mudah.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="max-w-xl mx-auto"
        >
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-primary rounded-xl opacity-20 blur group-focus-within:opacity-40 transition-opacity" />
            <div className="relative flex items-center gap-2 bg-card rounded-xl border border-border p-2">
              <Search className="w-5 h-5 text-muted-foreground ml-3" />
              <input
                type="text"
                placeholder="Cari acara, artis, atau lokasi..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground py-3 px-2"
              />
              <Button variant="hero" size="lg">
                Cari
              </Button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-12 flex flex-wrap justify-center gap-3 text-sm text-muted-foreground"
        >
          <span>Populer:</span>
          {["Konser", "Festival", "Seminar", "Olahraga"].map((tag) => (
            <button
              key={tag}
              onClick={() => onSearchChange(tag.toLowerCase())}
              className="px-3 py-1 rounded-full border border-border hover:border-primary/50 hover:text-primary transition-colors"
            >
              {tag}
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
