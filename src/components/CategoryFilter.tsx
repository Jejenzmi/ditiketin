import { motion } from "framer-motion";

const categories = [
  { key: "semua", label: "Semua", icon: "🎪" },
  { key: "musik", label: "Musik", icon: "🎵" },
  { key: "olahraga", label: "Olahraga", icon: "⚽" },
  { key: "seminar", label: "Seminar", icon: "🎤" },
  { key: "festival", label: "Festival", icon: "🎉" },
  { key: "teater", label: "Teater", icon: "🎭" },
  { key: "konferensi", label: "Konferensi", icon: "💼" },
];

interface CategoryFilterProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const CategoryFilter = ({ activeCategory, onCategoryChange }: CategoryFilterProps) => {
  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((cat) => (
            <motion.button
              key={cat.key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onCategoryChange(cat.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeCategory === cat.key
                  ? "bg-gradient-primary text-primary-foreground shadow-glow"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border"
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryFilter;
