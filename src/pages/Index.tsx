import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import BannerCarousel from "@/components/BannerCarousel";
import EventSection from "@/components/EventSection";
import DestinationSection from "@/components/DestinationSection";
import Footer from "@/components/Footer";
import { useEvents, useFeaturedEvents } from "@/lib/events";
import { Loader2 } from "lucide-react";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: allEvents, isLoading } = useEvents();
  const { data: featuredEvents } = useFeaturedEvents();

  const filteredEvents = useMemo(() => {
    if (!allEvents) return [];
    if (!searchQuery.trim()) return allEvents;
    const q = searchQuery.toLowerCase();
    return allEvents.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.venue_name.toLowerCase().includes(q) ||
        (e.short_description && e.short_description.toLowerCase().includes(q))
    );
  }, [allEvents, searchQuery]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onSearch={setSearchQuery} />

      {/* Banner Carousel */}
      {!searchQuery && featuredEvents && featuredEvents.length > 0 && (
        <BannerCarousel events={featuredEvents} />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Event Terbaru */}
          <EventSection
            title="Event Terbaru"
            events={filteredEvents}
            seeAllLink="/"
          />

          {/* Destinasi Favorit */}
          {!searchQuery && <DestinationSection />}
        </>
      )}

      <Footer />
    </div>
  );
};

export default Index;
