import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents, useOrganizerOrders } from "@/lib/organizer";
import { CalendarDays, Ticket, DollarSign, TrendingUp, Users, CheckCircle, ArrowRight, Plus, LayoutDashboard } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { motion } from "framer-motion";

const DashboardHome = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: events, isLoading } = useOrganizerEvents(user?.id || "");
  const { data: orders } = useOrganizerOrders(user?.id || "");

  const eventIds = events?.map((e) => e.id) || [];

  const { data: ticketStats } = useQuery({
    queryKey: ["ticket-stats", eventIds],
    queryFn: async () => {
      if (eventIds.length === 0) return { total: 0, checkedIn: 0 };
      const { data, error } = await supabase
        .from("tickets")
        .select("status")
        .in("event_id", eventIds);
      if (error) throw error;
      const total = data?.length || 0;
      const checkedIn = data?.filter((t) => t.status === "checked_in").length || 0;
      return { total, checkedIn };
    },
    enabled: eventIds.length > 0,
  });

  useEffect(() => {
    if (eventIds.length === 0) return;
    const channel = supabase
      .channel("dashboard-tickets")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tickets" },
        (payload) => {
          const eventId = (payload.new as any)?.event_id || (payload.old as any)?.event_id;
          if (eventIds.includes(eventId)) {
            queryClient.invalidateQueries({ queryKey: ["ticket-stats"] });
          }
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [eventIds.join(","), queryClient]);

  const totalEvents = events?.length || 0;
  const publishedEvents = events?.filter((e) => e.status === "published").length || 0;
  const totalRevenue = orders?.filter((o) => o.status === "paid").reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0;
  const totalTickets = ticketStats?.total || 0;
  const totalCheckedIn = ticketStats?.checkedIn || 0;

  const stats = [
    { label: "Total Event", value: totalEvents.toString(), icon: CalendarDays, gradient: "from-primary/20 to-primary/5", iconBg: "bg-gradient-to-br from-primary/20 to-primary/5", iconColor: "text-primary" },
    { label: "Event Aktif", value: publishedEvents.toString(), icon: Ticket, gradient: "from-available/20 to-available/5", iconBg: "bg-gradient-to-br from-available/20 to-available/5", iconColor: "text-available" },
    { label: "Pendapatan", value: formatPrice(totalRevenue), icon: DollarSign, gradient: "from-accent/20 to-accent/5", iconBg: "bg-gradient-to-br from-accent/20 to-accent/5", iconColor: "text-accent" },
    { label: "Tiket Terjual", value: totalTickets.toString(), icon: TrendingUp, gradient: "from-primary/20 to-primary/5", iconBg: "bg-gradient-to-br from-primary/20 to-primary/5", iconColor: "text-primary" },
    { label: "Sudah Check-in", value: totalCheckedIn.toString(), icon: CheckCircle, gradient: "from-available/20 to-available/5", iconBg: "bg-gradient-to-br from-available/20 to-available/5", iconColor: "text-available" },
    { label: "Belum Check-in", value: (totalTickets - totalCheckedIn).toString(), icon: Users, gradient: "from-muted-foreground/10 to-muted-foreground/5", iconBg: "bg-muted", iconColor: "text-muted-foreground" },
  ];

  return (
    <div className="space-y-8">
      {/* Header with gradient accent */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight font-display">Dashboard</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1 ml-[52px]">
            Selamat datang, <span className="text-foreground font-medium">{user?.user_metadata?.full_name || user?.email?.split("@")[0]}</span>
          </p>
        </div>
        <Link
          to="/dashboard/events/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-md shadow-primary/20 shrink-0"
        >
          <Plus className="w-4 h-4" /> Buat Event
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className="relative overflow-hidden bg-card rounded-2xl border border-border p-4 md:p-5 hover:border-primary/30 transition-all group shadow-[var(--shadow-card)]"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-50 pointer-events-none`} />
            <div className="relative flex items-center justify-between mb-3">
              <span className="text-xs md:text-sm text-muted-foreground font-medium">{stat.label}</span>
              <div className={`w-9 h-9 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
              </div>
            </div>
            <p className="relative text-xl md:text-2xl font-bold text-foreground tracking-tight">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Check-in Progress */}
      {events && events.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary" />
            Progress Check-in
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {events.slice(0, 4).map((event) => (
              <CheckInProgressCard key={event.id} eventId={event.id} eventTitle={event.title} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Events */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-accent" />
            Event Terbaru
          </h2>
          <Link to="/dashboard/events" className="text-sm text-primary font-medium hover:underline flex items-center gap-1 group">
            Lihat Semua <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : events && events.length > 0 ? (
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-[var(--shadow-card)]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Event</th>
                    <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Tanggal</th>
                    <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {events.slice(0, 5).map((event) => (
                    <tr key={event.id} className="border-t border-border hover:bg-primary/[0.02] transition-colors">
                      <td className="px-5 py-4 font-medium text-foreground">{event.title}</td>
                      <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">
                        {new Date(event.event_date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          event.status === "published"
                            ? "bg-available/10 text-available"
                            : event.status === "draft"
                            ? "bg-accent/10 text-accent"
                            : "bg-muted text-muted-foreground"
                        }`}>
                          {event.status === "published" ? "Published" : event.status === "draft" ? "Draft" : event.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 bg-card rounded-2xl border border-border shadow-[var(--shadow-card)]">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="w-7 h-7 text-primary" />
            </div>
            <p className="text-muted-foreground mb-4">Belum ada event yang dibuat</p>
            <Link to="/dashboard/events/create" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-md shadow-primary/20">
              <Plus className="w-4 h-4" /> Buat Event Pertama
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
};

const CheckInProgressCard = ({ eventId, eventTitle }: { eventId: string; eventTitle: string }) => {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["checkin-progress", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("status")
        .eq("event_id", eventId);
      if (error) throw error;
      const total = data?.length || 0;
      const checkedIn = data?.filter((t) => t.status === "checked_in").length || 0;
      return { total, checkedIn };
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel(`progress-${eventId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "tickets", filter: `event_id=eq.${eventId}` }, () => {
        queryClient.invalidateQueries({ queryKey: ["checkin-progress", eventId] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [eventId, queryClient]);

  const total = data?.total || 0;
  const checkedIn = data?.checkedIn || 0;
  const pct = total > 0 ? Math.round((checkedIn / total) * 100) : 0;

  return (
    <Link
      to={`/dashboard/events/${eventId}/attendees`}
      className="relative overflow-hidden bg-card rounded-2xl border border-border p-4 md:p-5 hover:border-primary/40 transition-all block group shadow-[var(--shadow-card)]"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] to-accent/[0.02] pointer-events-none" />
      <p className="relative text-sm font-semibold text-foreground truncate mb-3 group-hover:text-primary transition-colors">{eventTitle}</p>
      <div className="relative flex items-center gap-3">
        <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">
          {checkedIn}/{total} ({pct}%)
        </span>
      </div>
    </Link>
  );
};

export default DashboardHome;
