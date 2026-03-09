import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LayoutDashboard, CalendarPlus, List, BarChart3, LogOut, Menu, X, ChevronLeft, ScanLine } from "lucide-react";
import { useState, useEffect } from "react";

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

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><span className="text-muted-foreground">Memuat...</span></div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-muted flex">
      {/* Sidebar overlay mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-navbar text-navbar-foreground flex flex-col z-50 transition-transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        <div className="p-4 flex items-center justify-between border-b border-navbar-foreground/10">
          <Link to="/" className="flex items-center gap-1">
            <span className="text-lg font-bold">Di</span>
            <span className="bg-primary text-primary-foreground text-lg font-bold px-1.5 py-0.5 rounded">tiketin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-navbar-foreground/70">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-3 pt-2 pb-1">
          <span className="text-[11px] uppercase tracking-wider text-navbar-foreground/40 font-semibold">Promotor</span>
        </div>

        <nav className="flex-1 px-2 space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active ? "bg-primary text-primary-foreground" : "text-navbar-foreground/70 hover:text-navbar-foreground hover:bg-navbar-foreground/5"}`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-navbar-foreground/10">
          <div className="text-xs text-navbar-foreground/50 mb-2 truncate">{user.email}</div>
          <button onClick={signOut} className="flex items-center gap-2 text-sm text-navbar-foreground/60 hover:text-navbar-foreground transition-colors w-full">
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-foreground">
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            <ChevronLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
