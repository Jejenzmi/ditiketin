import { MapPin, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { type Event, formatPrice } from "@/lib/events";

interface AttractionCardProps {
  event: Event;
}

const AttractionCard = ({ event }: AttractionCardProps) => {
  return (
    <Link to={`/event/${event.slug}`} className="group block">
      <div className="bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-border">
        <div className="aspect-[4/3] overflow-hidden">
          <img
            src={event.image_url || "/placeholder.svg"}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
        <div className="p-4">
          {event.city && (
            <div className="flex items-center gap-1.5 text-muted-foreground mb-2">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs">{event.city}</span>
            </div>
          )}
          <h3 className="font-bold text-foreground text-sm leading-snug mb-3 line-clamp-2 min-h-[2.5rem]">
            {event.title}
          </h3>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs text-muted-foreground">Mulai dari</span>
              <p className="text-sm font-bold text-price">
                {formatPrice(event.min_price)}
              </p>
            </div>
            <span className="text-xs font-medium text-available">Tiket Tersedia</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AttractionCard;
