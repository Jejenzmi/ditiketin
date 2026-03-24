import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import EventCard from "@/components/EventCard";
import { useAuth } from "@/hooks/useAuth";
import { useWishlist } from "@/hooks/useBehavior";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Heart, Loader2, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

const WishlistPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { wishlistIds, isLoading: wishlistLoading } = useWishlist();

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, user, navigate]);

  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ["wishlist-events", wishlistIds],
    queryFn: async () => {
      if (!wishlistIds.length) return [];
      const { data } = await supabase
        .from("events")
        .select("*")
        .in("id", wishlistIds)
        .eq("status", "published");
      return data || [];
    },
    enabled: wishlistIds.length > 0,
  });

  const isLoading = authLoading || wishlistLoading || eventsLoading;

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <div className="container mx-auto px-4 py-6 md:py-10">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors">
              <ArrowLeft className="w-4 h-4 text-foreground" />
            </button>
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500 fill-red-500" />
              <h1 className="text-xl md:text-2xl font-bold text-foreground tracking-tight font-display">Wishlist Saya</h1>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : events && events.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {events.map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <EventCard event={event} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-red-500/40" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Belum ada event di wishlist</h3>
              <p className="text-sm text-muted-foreground mb-4">Tekan ❤️ di halaman event untuk menyimpan event favoritmu</p>
              <Link to="/search" className="inline-flex items-center px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all">
                Jelajahi Event
              </Link>
            </div>
          )}
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default WishlistPage;
