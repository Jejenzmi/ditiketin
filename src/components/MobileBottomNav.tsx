import { Link, useLocation } from "react-router-dom";
import { Home, Search, Ticket, User, ScanLine, Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const MobileBottomNav = () => {
  const location = useLocation();
  const { user } = useAuth();

  // Don't show on dashboard pages (they have their own nav)
  if (location.pathname.startsWith("/dashboard")) return null;

  const navItems = [
    { path: "/", icon: Home, label: "Beranda" },
    { path: "/search", icon: Search, label: "Cari" },
    ...(user ? [{ path: "/dashboard/scanner", icon: ScanLine, label: "Scan" }] : []),
    { path: user ? "/profile" : "/login", icon: user ? User : User, label: user ? "Akun" : "Masuk" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-xl border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-1">
        {navItems.map((item) => {
          const isActive = item.path === "/"
            ? location.pathname === "/"
            : location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all min-w-[60px] ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              <div className={`relative ${isActive ? "" : ""}`}>
                {isActive && (
                  <div className="absolute -inset-1.5 bg-primary/10 rounded-lg" />
                )}
                <item.icon className={`relative w-5 h-5 ${isActive ? "stroke-[2.5]" : ""}`} />
              </div>
              <span className={`text-[10px] font-medium ${isActive ? "font-semibold" : ""}`}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
