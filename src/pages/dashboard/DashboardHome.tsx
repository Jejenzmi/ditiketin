import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents, useOrganizerOrders } from "@/lib/organizer";
import { CalendarDays, Ticket, DollarSign, TrendingUp, Users, CheckCircle } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

const DashboardHome = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: events, isLoading } = useOrganizerEvents(user?.id || "");
  const { data: orders } = useOrganizerOrders(user?.id || "");

  const eventIds = events?.map((e) => e.id) || [];

  // Fetch ticket stats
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

  // Real-time subscription for ticket changes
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
    { label: "Total Event", value: totalEvents.toString(), icon: CalendarDays, color: "text-primary" },
    { label: "Event Aktif", value: publishedEvents.toString(), icon: Ticket, color: "text-available" },
    { label: "Total Pendapatan", value: formatPrice(totalRevenue), icon: DollarSign, color: "text-price" },
    { label: "Tiket Terjual", value: totalTickets.toString(), icon: TrendingUp, color: "text-secondary" },
    { label: "Sudah Check-in", value: totalCheckedIn.toString(), icon: CheckCircle, color: "text-available" },
    { label: "Belum Check-in", value: (totalTickets - totalCheckedIn).toString(), icon: Users, color: "text-muted-foreground" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Dashboard Promotor</h1>
      <p className="text-sm text-muted-foreground mb-6">Selamat datang, {user?.user_metadata?.full_name || user?.email?.split("@")[0]}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Check-in progress per event */}
      {events && events.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Progress Check-in</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {events.slice(0, 4).map((event) => (
              <CheckInProgressCard key={event.id} eventId={event.id} eventTitle={event.title} />
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">Event Terbaru</h2>
        <Link to="/dashboard/events" className="text-sm text-primary font-medium hover:underline">Lihat Semua</Link>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Memuat...</p>
      ) : events && events.length > 0 ? (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Event</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Tanggal</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {events.slice(0, 5).map((event) => (
                  <tr key={event.id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3 font-medium text-foreground">{event.title}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                      {new Date(event.event_date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${event.status === "published" ? "bg-green-100 text-green-700" : event.status === "draft" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>
                        {event.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground mb-3">Belum ada event yang dibuat</p>
          <Link to="/dashboard/events/create" className="inline-block px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
            Buat Event Pertama
          </Link>
        </div>
      )}
    </div>
  );
};

// Sub-component for per-event check-in progress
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
    <Link to={`/dashboard/events/${eventId}/attendees`} className="bg-card rounded-xl border border-border p-4 hover:border-primary/50 transition-colors block">
      <p className="text-sm font-medium text-foreground truncate mb-2">{eventTitle}</p>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
          {checkedIn}/{total} ({pct}%)
        </span>
      </div>
    </Link>
  );
};

export default DashboardHome;
