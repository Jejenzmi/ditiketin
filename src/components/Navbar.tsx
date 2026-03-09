import { Link } from "react-router-dom";
import { Search, ShoppingCart } from "lucide-react";
import { useState } from "react";

interface NavbarProps {
  onSearch?: (query: string) => void;
}

const Navbar = ({ onSearch }: NavbarProps) => {
  const [searchValue, setSearchValue] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchValue);
  };

  return (
    <nav className="sticky top-0 z-50 bg-navbar">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1 shrink-0">
            <span className="text-navbar-foreground text-xl font-bold">kios</span>
            <span className="bg-primary text-primary-foreground text-xl font-bold px-1.5 py-0.5 rounded">Tix</span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-6 shrink-0">
            <Link to="/" className="text-navbar-foreground text-sm font-medium hover:text-primary transition-colors">
              Event
            </Link>
            <Link to="/" className="text-navbar-foreground text-sm font-medium hover:text-primary transition-colors">
              Atraksi
            </Link>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Cari event dan atraksi di sini ..."
                value={searchValue}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  onSearch?.(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card text-foreground text-sm placeholder:text-muted-foreground border-none outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </form>

          {/* Right Section */}
          <div className="flex items-center gap-4 shrink-0">
            <button className="text-navbar-foreground hover:text-primary transition-colors">
              <ShoppingCart className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Masuk
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
