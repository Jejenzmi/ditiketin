import { motion } from "framer-motion";
import { Calendar, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { type Event, formatPrice, formatDateShort, categoryLabels } from "@/lib/events";

interface EventCardProps {
  event: Event;
  index: number;
}

const EventCard = ({ event, index }: EventCardProps) => {
  const isAlmostSoldOut = false; // TODO: calculate from ticket data

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link to={`/event/${event.slug}`} className="group block">
        <div className="relative rounded-xl overflow-hidden bg-gradient-card border border-border hover:border-primary/30 transition-all duration-500 hover:shadow-glow">
          {/* Image */}
          <div className="relative aspect-[16/10] overflow-hidden">
            <img
              src={event.image_url || "/placeholder.svg"}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
            
            {/* Date badge */}
            <div className="absolute top-3 left-3">
              <div className="glass glass-border rounded-lg px-3 py-2 text-center">
                <span className="block text-lg font-bold text-foreground leading-none">
                  {new Date(event.event_date).getDate()}
                </span>
                <span className="block text-xs text-muted-foreground uppercase">
                  {new Date(event.event_date).toLocaleDateString("id-ID", { month: "short" })}
                </span>
              </div>
            </div>

            {/* Category badge */}
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="glass glass-border text-xs">
                {categoryLabels[event.category] || event.category}
              </Badge>
            </div>

            {isAlmostSoldOut && (
              <div className="absolute bottom-3 right-3">
                <Badge className="bg-destructive text-destructive-foreground text-xs animate-pulse">
                  Hampir Habis!
                </Badge>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-5">
            <h3 className="text-lg font-semibold font-display text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
              {event.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
              {event.short_description}
            </p>
            
            <div className="flex flex-col gap-2 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary/70" />
                <span className="truncate">{event.venue_name}, {event.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary/70" />
                <span>{formatDateShort(event.event_date)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div>
                <span className="text-xs text-muted-foreground">Mulai dari</span>
                <p className="text-lg font-bold text-gradient-primary">
                  {formatPrice(event.min_price)}
                </p>
              </div>
              <div className="px-4 py-2 rounded-lg bg-primary/10 text-primary text-sm font-semibold group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                Beli Tiket
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default EventCard;
