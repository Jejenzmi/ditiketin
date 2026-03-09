import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents } from "@/lib/organizer";
import { CalendarDays, Ticket, DollarSign, TrendingUp } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { Link } from "react-router-dom";

const DashboardHome = () => {
  const { user } = useAuth();
  const { data: events, isLoading } = useOrganizerEvents(user?.id || "");

  const totalEvents = events?.length || 0;
  const publishedEvents = events?.filter(e => e.status === "published").length || 0;
  const totalRevenue = events?.reduce((sum, e) => sum + (e.min_price || 0), 0) || 0;

  const stats = [
    { label: "Total Event", value: totalEvents.toString(), icon: CalendarDays, color: "text-primary" },
    { label: "Event Aktif", value: publishedEvents.toString(), icon: Ticket, color: "text-available" },
    { label: "Estimasi Pendapatan", value: formatPrice(totalRevenue), icon: DollarSign, color: "text-price" },
    { label: "Tiket Terjual", value: "0", icon: TrendingUp, color: "text-secondary" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Dashboard Promotor</h1>
      <p className="text-sm text-muted-foreground mb-6">Selamat datang, {user?.user_metadata?.full_name || user?.email?.split("@")[0]}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

export default DashboardHome;
