import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import AttractionCard from "@/components/AttractionCard";
import { useAttractions, type Event } from "@/lib/events";

interface AttractionSectionProps {
  title: string;
  country: string;
}

const AttractionSection = ({ title, country }: AttractionSectionProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: attractions } = useAttractions(country);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  if (!attractions || attractions.length === 0) return null;

  return (
    <section className="py-6 md:py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl md:text-2xl font-bold text-foreground">{title}</h2>
            <Link to={`/search?type=atraksi&q=${country}`} className="text-sm font-semibold text-primary hover:underline">
              Lihat semua
            </Link>
          </div>
          <div className="hidden md:flex gap-2">
            <button onClick={() => scroll("left")} className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors">
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </button>
            <button onClick={() => scroll("right")} className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors">
              <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {attractions.map((event) => (
            <div key={event.id} className="w-[220px] md:w-[260px] shrink-0">
              <AttractionCard event={event} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AttractionSection;
