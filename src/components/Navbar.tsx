import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingCart, Menu, X, User, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

const Navbar = () => {
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchValue.trim())}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-navbar">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14 md:h-16 gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <span className="text-navbar-foreground text-lg md:text-xl font-bold">Di</span>
            <span className="bg-primary text-primary-foreground text-lg md:text-xl font-bold px-1.5 py-0.5 rounded">tiketin</span>
          </Link>

          {/* Nav Links - Desktop */}
          <div className="hidden md:flex items-center gap-6 shrink-0">
            <Link to="/" className="text-navbar-foreground text-sm font-medium hover:text-primary transition-colors">
              Event
            </Link>
            <Link to="/search?type=atraksi" className="text-navbar-foreground text-sm font-medium hover:text-primary transition-colors">
              Atraksi
            </Link>
          </div>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
            <div className="relative flex items-center w-full">
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Cari event dan atraksi di sini ..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card text-foreground text-sm placeholder:text-muted-foreground border-none outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </form>

          {/* Right Section */}
          <div className="flex items-center gap-3 shrink-0">
            <button className="text-navbar-foreground hover:text-primary transition-colors hidden md:block">
              <ShoppingCart className="w-5 h-5" />
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link to="/profile" className="flex items-center gap-2 text-navbar-foreground text-sm hover:text-primary transition-colors">
                  <User className="w-4 h-4" />
                  <span className="max-w-[100px] truncate">{user.email?.split("@")[0]}</span>
                </Link>
                <button onClick={signOut} className="text-navbar-foreground/70 hover:text-navbar-foreground transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden md:block px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
              >
                Masuk
              </Link>
            )}

            {/* Hamburger - Mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-navbar-foreground"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearch} className="md:hidden pb-3">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari event dan atraksi ..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card text-foreground text-sm placeholder:text-muted-foreground border-none outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </form>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-navbar border-t border-navbar-foreground/10">
          <div className="container mx-auto px-4 py-4 space-y-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-navbar-foreground text-sm font-medium py-2 hover:text-primary transition-colors"
            >
              Event
            </Link>
            <Link
              to="/search?type=atraksi"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-navbar-foreground text-sm font-medium py-2 hover:text-primary transition-colors"
            >
              Atraksi
            </Link>
            <div className="border-t border-navbar-foreground/10 pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-2 text-navbar-foreground text-sm py-2">
                    <User className="w-4 h-4" />
                    <span>{user.email}</span>
                  </div>
                  <button
                    onClick={() => { signOut(); setMobileMenuOpen(false); }}
                    className="flex items-center gap-2 text-navbar-foreground/70 text-sm py-2 hover:text-navbar-foreground"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold"
                >
                  Masuk
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
