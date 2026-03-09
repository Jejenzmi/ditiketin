import { Link } from "react-router-dom";

const destinations = [
  { name: "Bali", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=300&fit=crop" },
  { name: "Australia", image: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?w=400&h=300&fit=crop" },
  { name: "Turkey", image: "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=400&h=300&fit=crop" },
  { name: "South Korea", image: "https://images.unsplash.com/photo-1538485399081-7191377e8241?w=400&h=300&fit=crop" },
  { name: "Malaysia", image: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=400&h=300&fit=crop" },
];

const DestinationSection = () => {
  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-2xl font-bold text-foreground">Destinasi Favorit</h2>
          <Link to="/" className="text-sm font-semibold text-primary hover:underline">
            Lihat semua
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {destinations.map((dest) => (
            <Link
              key={dest.name}
              to="/"
              className="shrink-0 w-[220px] group"
            >
              <div className="relative rounded-lg overflow-hidden aspect-[4/3]">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-card font-bold text-sm">{dest.name}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DestinationSection;
