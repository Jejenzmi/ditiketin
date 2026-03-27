import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LayoutDashboard, CalendarPlus, List, BarChart3, LogOut, Menu, X, ChevronLeft, ScanLine, Sparkles, ShieldCheck, Users, Percent, Building2, ClipboardList, FileCheck, Mail } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ConfirmDialog from "@/components/ConfirmDialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const DashboardLayout = () => {
  const { user, loading, role, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const isSuperadmin = role === "superadmin";
  const isMerchant = role === "merchant";

  // Realtime notification for new contact messages (superadmin only)
  useEffect(() => {
    if (!isSuperadmin) return;
    const channel = supabase
      .channel('contact-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'contact_messages' },
        (payload) => {
          const msg = payload.new as { name: string; email: string };
          toast.info(`Pesan baru dari ${msg.name}`, {
            description: msg.email,
            action: {
              label: "Lihat",
              onClick: () => navigate("/dashboard/admin/inbox"),
            },
          });
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [isSuperadmin, navigate]);

  // Fetch & subscribe unread count
  useEffect(() => {
    if (!isSuperadmin) return;
    const fetchUnread = async () => {
      const { count } = await supabase
        .from("contact_messages")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false);
      setUnreadCount(count || 0);
    };
    fetchUnread();
    const channel = supabase
      .channel('unread-count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, () => {
        fetchUnread();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [isSuperadmin]);
  // Fetch & subscribe unread count
  useEffect(() => {
    if (!isSuperadmin) return;
    const fetchUnread = async () => {
      const { count } = await supabase
        .from("contact_messages")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false);
      setUnreadCount(count || 0);
    };
    fetchUnread();
    const channel = supabase
      .channel('unread-count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, () => {
        fetchUnread();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [isSuperadmin]);

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <span className="text-muted-foreground text-sm">Memuat...</span>
      </div>
    </div>
  );
  if (!user) return null;

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    ...(isMerchant ? [
      { label: "Status Pendaftaran", path: "/dashboard/merchant-status", icon: FileCheck },
    ] : []),
    ...(isMerchant || isSuperadmin ? [
      { label: "Event Saya", path: "/dashboard/events", icon: List },
      { label: "Buat Event", path: "/dashboard/events/create", icon: CalendarPlus },
      { label: "Gate Keeper", path: "/dashboard/gate-keepers", icon: Users },
      { label: "Scanner", path: "/dashboard/scanner", icon: ScanLine },
      { label: "Analytics", path: "/dashboard/analytics", icon: BarChart3 },
    ] : []),
    ...(isSuperadmin ? [
      { label: "Kelola Role", path: "/dashboard/admin/roles", icon: ShieldCheck },
      { label: "Fee Approval", path: "/dashboard/admin/fee-approval", icon: Percent },
      { label: "Merchant", path: "/dashboard/admin/merchants", icon: Building2 },
      { label: "Pesan Masuk", path: "/dashboard/admin/inbox", icon: Mail, badge: unreadCount },
    ] : []),
  ];

  const initials = (user.user_metadata?.full_name || user.email || "U").slice(0, 2).toUpperCase();

  const roleLabel = role === "superadmin" ? "Superadmin" : role === "merchant" ? "Merchant" : "User";
  const roleBadgeClass = role === "superadmin" ? "bg-destructive/10 text-destructive" : "bg-accent/10 text-accent";

  const SidebarContent = () => (
    <>
      <div className="p-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold text-sidebar-foreground font-display">Ditiketin</span>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="md:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mx-5 h-px bg-gradient-to-r from-primary/40 via-accent/30 to-transparent mb-4" />

      <div className="px-5 pb-2">
        <span className="text-[10px] uppercase tracking-widest text-sidebar-foreground/30 font-bold">Menu</span>
      </div>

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
              {item.badge && item.badge > 0 && (
                <span className="ml-auto text-[10px] font-bold bg-destructive text-destructive-foreground rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {item.badge > 99 ? "99+" : item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {(isMerchant || isSuperadmin) && (
        <div className="px-3 mb-3">
          <Link
            to="/dashboard/events/create"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-accent to-accent/80 text-accent-foreground hover:opacity-90 transition-opacity shadow-md shadow-accent/20"
          >
            <Sparkles className="w-4 h-4" /> Buat Event Baru
          </Link>
        </div>
      )}

      <div className="p-4 mx-3 mb-3 rounded-xl bg-sidebar-accent/50 border border-sidebar-border/10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/30 to-accent/20 text-primary flex items-center justify-center text-xs font-bold">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-sidebar-foreground truncate">
              {user.user_metadata?.full_name || user.email?.split("@")[0]}
            </p>
            <span className={`inline-flex text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-0.5 ${roleBadgeClass}`}>
              {roleLabel}
            </span>
          </div>
        </div>
        <button
          onClick={() => setLogoutOpen(true)}
          className="flex items-center gap-2 text-xs text-sidebar-foreground/50 hover:text-destructive transition-colors w-full px-1 py-1 rounded-lg hover:bg-destructive/10"
        >
          <LogOut className="w-3.5 h-3.5" /> Keluar
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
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

      <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-sidebar text-sidebar-foreground flex flex-col z-50 transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 border-r border-sidebar-border/10`}>
        <SidebarContent />
      </aside>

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

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Keluar dari akun?"
        description="Kamu akan keluar dari dashboard. Pastikan semua perubahan sudah tersimpan."
        confirmLabel="Ya, Keluar"
        variant="destructive"
        onConfirm={signOut}
      />
    </div>
  );
};

export default DashboardLayout;
