import { useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import EventCard from "@/components/EventCard";
import { type Event } from "@/lib/events";
import { motion } from "framer-motion";

interface EventSectionProps {
  title: string;
  events: Event[];
  seeAllLink?: string;
  subtitle?: string;
}

const EventSection = ({ title, events, seeAllLink, subtitle }: EventSectionProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  if (events.length === 0) return null;

  return (
    <section className="py-10 md:py-14">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="flex items-end justify-between mb-6"
        >
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2">
            {seeAllLink && (
              <Link to={seeAllLink} className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
                Lihat semua <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <div className="hidden md:flex gap-1.5 ml-3">
              <button onClick={() => scroll("left")} className="w-9 h-9 rounded-xl border border-border bg-card flex items-center justify-center hover:bg-muted hover:border-primary/30 transition-all">
                <ChevronLeft className="w-4 h-4 text-foreground" />
              </button>
              <button onClick={() => scroll("right")} className="w-9 h-9 rounded-xl border border-border bg-card flex items-center justify-center hover:bg-muted hover:border-primary/30 transition-all">
                <ChevronRight className="w-4 h-4 text-foreground" />
              </button>
            </div>
          </div>
        </motion.div>

        <div ref={scrollRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {events.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="w-[240px] md:w-[280px] shrink-0"
            >
              <EventCard event={event} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EventSection;
