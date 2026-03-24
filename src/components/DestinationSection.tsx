import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const DestinationSection = () => {
  const { data: destinations } = useQuery({
    queryKey: ["destinations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("city, image_url")
        .eq("status", "published" as any)
        .order("city", { ascending: true });
      if (error) throw error;

      // Group by city, take the first image per city
      const cityMap = new Map<string, string>();
      (data || []).forEach((e: any) => {
        if (!cityMap.has(e.city) && e.image_url) {
          cityMap.set(e.city, e.image_url);
        }
      });

      return Array.from(cityMap.entries())
        .slice(0, 5)
        .map(([name, image]) => ({ name, image }));
    },
  });

  if (!destinations || destinations.length === 0) return null;

  return (
    <section className="py-10 md:py-14">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-end justify-between mb-6"
        >
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Destinasi Favorit</h2>
            <p className="text-sm text-muted-foreground mt-1">Jelajahi event di destinasi populer</p>
          </div>
          <Link to="/search" className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
            Lihat semua <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
          {destinations.map((dest, i) => (
            <motion.div
              key={dest.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
            >
              <Link to={`/search?q=${encodeURIComponent(dest.name)}`} className="group block">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/5]">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-white font-bold text-sm md:text-base">{dest.name}</p>
                    <p className="text-white/60 text-xs mt-0.5">Jelajahi →</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DestinationSection;
