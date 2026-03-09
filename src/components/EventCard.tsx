import { MapPin, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { type Event, formatPrice, formatDateShort } from "@/lib/events";

interface EventCardProps {
  event: Event;
}

const EventCard = ({ event }: EventCardProps) => {
  const hasTickets = true;

  return (
    <Link to={`/event/${event.slug}`} className="group block">
      <div className="bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-border">
        {/* Image */}
        <div className="aspect-[4/3] overflow-hidden">
          <img
            src={event.image_url || "/placeholder.svg"}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Location */}
          <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs">{event.city}</span>
          </div>

          {/* Date */}
          <div className="flex items-center gap-1.5 text-muted-foreground mb-2">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs">{formatDateShort(event.event_date)}</span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-foreground text-sm leading-snug mb-3 line-clamp-2 min-h-[2.5rem]">
            {event.title.toUpperCase()}
          </h3>

          {/* Price & Availability */}
          <div className="flex items-end justify-between">
            <div>
              {event.min_price > 0 && (
                <>
                  <span className="text-xs text-muted-foreground">Mulai dari</span>
                  <p className="text-sm font-bold text-price">
                    {formatPrice(event.min_price)}
                  </p>
                </>
              )}
            </div>
            <span className={`text-xs font-medium ${hasTickets ? "text-available" : "text-muted-foreground"}`}>
              {hasTickets ? "Tiket Tersedia" : "Tiket Tidak Tersedia"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
