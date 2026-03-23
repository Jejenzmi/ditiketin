import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { type Event, formatPrice } from "@/lib/events";

interface AttractionCardProps {
  event: Event;
}

const AttractionCard = ({ event }: AttractionCardProps) => {
  return (
    <Link to={`/event/${event.slug}`} className="group block">
      <div className="bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/30 transition-all duration-300" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="aspect-[4/3] overflow-hidden relative">
          <img
            src={event.image_url || "/placeholder.svg"}
            alt={event.title}
            width={400}
            height={300}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="p-4">
          {event.city && (
            <div className="flex items-center gap-1.5 text-muted-foreground mb-2">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-medium">{event.city}</span>
            </div>
          )}
          <h3 className="font-bold text-foreground text-sm leading-snug mb-3 line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
            {event.title}
          </h3>
          <div className="flex items-end justify-between pt-2 border-t border-border/50">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Mulai dari</span>
              <p className="text-sm font-bold text-price">{formatPrice(event.min_price)}</p>
            </div>
            <span className="text-[10px] font-semibold text-available bg-available/10 px-2 py-1 rounded-full">
              Tersedia
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AttractionCard;
