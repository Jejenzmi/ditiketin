import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LayoutDashboard, CalendarPlus, List, BarChart3, LogOut, Menu, X, ChevronLeft, ScanLine, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import logoImg from "@/assets/logo-ditiketin.png";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Event Saya", path: "/dashboard/events", icon: List },
  { label: "Buat Event", path: "/dashboard/events/create", icon: CalendarPlus },
  { label: "Scanner", path: "/dashboard/scanner", icon: ScanLine },
  { label: "Analytics", path: "/dashboard/analytics", icon: BarChart3 },
];

const DashboardLayout = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [user, loading, navigate]);

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <span className="text-muted-foreground text-sm">Memuat...</span>
      </div>
    </div>
  );
  if (!user) return null;

  const initials = (user.user_metadata?.full_name || user.email || "U").slice(0, 2).toUpperCase();

  const SidebarContent = () => (
    <>
      {/* Logo area with gradient accent */}
      <div className="p-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={logoImg} alt="Ditiketin" className="h-7" />
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="md:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Gradient divider */}
      <div className="mx-5 h-px bg-gradient-to-r from-primary/40 via-accent/30 to-transparent mb-4" />

      {/* Nav label */}
      <div className="px-5 pb-2">
        <span className="text-[10px] uppercase tracking-widest text-sidebar-foreground/30 font-bold">Menu</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25"
                  : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
              }`}
            >
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-accent" />
              )}
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Quick action */}
      <div className="px-3 mb-3">
        <Link
          to="/dashboard/events/create"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-accent to-accent/80 text-accent-foreground hover:opacity-90 transition-opacity shadow-md shadow-accent/20"
        >
          <Sparkles className="w-4 h-4" /> Buat Event Baru
        </Link>
      </div>

      {/* User section */}
      <div className="p-4 mx-3 mb-3 rounded-xl bg-sidebar-accent/50 border border-sidebar-border/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/30 to-accent/20 text-primary flex items-center justify-center text-xs font-bold">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-sidebar-foreground truncate">
              {user.user_metadata?.full_name || user.email?.split("@")[0]}
            </p>
            <p className="text-[10px] text-sidebar-foreground/40 truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-2 text-xs text-sidebar-foreground/50 hover:text-destructive transition-colors w-full px-1 py-1 rounded-lg hover:bg-destructive/10"
        >
          <LogOut className="w-3.5 h-3.5" /> Keluar
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-sidebar text-sidebar-foreground flex flex-col z-50 transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 border-r border-sidebar-border/10`}>
        <SidebarContent />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="bg-card/80 backdrop-blur-xl border-b border-border px-4 md:px-6 py-3.5 flex items-center gap-3 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-foreground hover:text-primary transition-colors p-1 rounded-lg hover:bg-primary/5">
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1.5 transition-colors group">
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Kembali ke Beranda
          </Link>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
