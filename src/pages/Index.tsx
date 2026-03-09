import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import BannerCarousel from "@/components/BannerCarousel";
import EventSection from "@/components/EventSection";
import AttractionSection from "@/components/AttractionSection";
import DestinationSection from "@/components/DestinationSection";
import Footer from "@/components/Footer";
import { useEvents, useFeaturedEvents } from "@/lib/events";
import { Loader2 } from "lucide-react";

const Index = () => {
  const { data: allEvents, isLoading } = useEvents();
  const { data: featuredEvents } = useFeaturedEvents();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {featuredEvents && featuredEvents.length > 0 && (
        <BannerCarousel events={featuredEvents} />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <EventSection
            title="Event Terbaru"
            events={allEvents || []}
            seeAllLink="/search"
          />

          <AttractionSection title="Yang Seru di Singapura" country="Singapore" />
          <AttractionSection title="Lagi Populer di Negeri Malaysia" country="Malaysia" />

          <DestinationSection />
        </>
      )}

      <Footer />
    </div>
  );
};

export default Index;
