import { Link, useNavigate } from "react-router-dom";
import { Search, Menu, X, User, LogOut, LayoutDashboard, Sun, Moon, Monitor } from "lucide-react";
import logoImg from "@/assets/logo-ditiketin.png";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

const Navbar = () => {
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchValue.trim())}`);
    }
  };

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-navbar/95 backdrop-blur-lg shadow-lg" : "bg-navbar"}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0 group">
            <span className="text-navbar-foreground text-xl font-bold tracking-tight">Di</span>
            <span className="bg-primary text-primary-foreground text-xl font-bold px-2 py-0.5 rounded-lg ml-0.5 group-hover:bg-primary/90 transition-colors">tiketin</span>
          </Link>

          {/* Nav Links - Desktop */}
          <div className="hidden md:flex items-center gap-1 shrink-0">
            <Link to="/" className="text-navbar-foreground/80 text-sm font-medium hover:text-primary px-3 py-2 rounded-lg hover:bg-navbar-foreground/5 transition-all">
              Event
            </Link>
            <Link to="/search?type=atraksi" className="text-navbar-foreground/80 text-sm font-medium hover:text-primary px-3 py-2 rounded-lg hover:bg-navbar-foreground/5 transition-all">
              Atraksi
            </Link>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
            <div className="relative flex items-center w-full">
              <Search className="absolute left-3.5 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Cari event seru..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navbar-foreground/10 text-navbar-foreground text-sm placeholder:text-navbar-foreground/40 border border-navbar-foreground/10 outline-none focus:ring-2 focus:ring-primary/50 focus:bg-navbar-foreground/15 transition-all"
              />
            </div>
          </form>

          {/* Right Section */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : theme === "dark" ? "auto" : "light")}
              className="text-navbar-foreground/60 hover:text-navbar-foreground p-2 rounded-lg hover:bg-navbar-foreground/5 transition-all"
              title={theme === "auto" ? "Otomatis (berdasarkan waktu)" : theme === "dark" ? "Mode Gelap" : "Mode Terang"}
            >
              {theme === "auto" ? <Monitor className="w-4 h-4" /> : theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-1">
                <Link to="/dashboard" className="flex items-center gap-2 text-navbar-foreground/70 text-sm px-3 py-2 rounded-lg hover:bg-navbar-foreground/5 hover:text-navbar-foreground transition-all">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link to="/profile" className="flex items-center gap-2 text-navbar-foreground/70 text-sm px-3 py-2 rounded-lg hover:bg-navbar-foreground/5 hover:text-navbar-foreground transition-all">
                  <User className="w-4 h-4" />
                  <span className="max-w-[80px] truncate">{user.user_metadata?.full_name || user.email?.split("@")[0]}</span>
                </Link>
                <button onClick={signOut} className="text-navbar-foreground/50 hover:text-navbar-foreground p-2 rounded-lg hover:bg-navbar-foreground/5 transition-all">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden md:block px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
                Masuk
              </Link>
            )}

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-navbar-foreground p-1">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearch} className="md:hidden pb-3">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-navbar-foreground/40" />
            <input
              type="text"
              placeholder="Cari event seru..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navbar-foreground/10 text-navbar-foreground text-sm placeholder:text-navbar-foreground/40 border border-navbar-foreground/10 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
        </form>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-navbar/95 backdrop-blur-lg border-t border-navbar-foreground/10 animate-in slide-in-from-top-2">
          <div className="container mx-auto px-4 py-4 space-y-1">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block text-navbar-foreground text-sm font-medium py-2.5 px-3 rounded-lg hover:bg-navbar-foreground/5 transition-all">
              Event
            </Link>
            <Link to="/search?type=atraksi" onClick={() => setMobileMenuOpen(false)} className="block text-navbar-foreground text-sm font-medium py-2.5 px-3 rounded-lg hover:bg-navbar-foreground/5 transition-all">
              Atraksi
            </Link>
            {user && (
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block text-navbar-foreground text-sm font-medium py-2.5 px-3 rounded-lg hover:bg-navbar-foreground/5 transition-all">
                Dashboard
              </Link>
            )}
            <div className="border-t border-navbar-foreground/10 pt-3 mt-2">
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-navbar-foreground/80 text-sm py-2.5 px-3 rounded-lg hover:bg-navbar-foreground/5">
                    <User className="w-4 h-4" /> {user.email}
                  </Link>
                  <button onClick={() => { signOut(); setMobileMenuOpen(false); }} className="flex items-center gap-2 text-navbar-foreground/60 text-sm py-2.5 px-3 rounded-lg hover:bg-navbar-foreground/5 w-full">
                    <LogOut className="w-4 h-4" /> Keluar
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block w-full text-center px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-md shadow-primary/20">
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
