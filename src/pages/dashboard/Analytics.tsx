import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents, useOrganizerOrders } from "@/lib/organizer";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/events";
import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid,
} from "recharts";

const COLORS = ["hsl(36,90%,50%)", "hsl(228,45%,15%)", "hsl(152,60%,42%)", "hsl(10,85%,52%)", "hsl(260,60%,50%)", "hsl(180,50%,40%)", "hsl(45,90%,55%)"];

const Analytics = () => {
  const { user } = useAuth();
  const { data: events, isLoading: eventsLoading } = useOrganizerEvents(user?.id || "");
  const { data: orders, isLoading: ordersLoading } = useOrganizerOrders(user?.id || "");
  const [selectedEventId, setSelectedEventId] = useState<string>("all");

  const eventIds = events?.map((e) => e.id) || [];

  // Fetch all checked-in tickets for trend chart
  const { data: checkedInTickets } = useQuery({
    queryKey: ["checkin-trend", eventIds, selectedEventId],
    queryFn: async () => {
      let query = supabase
        .from("tickets")
        .select("checked_in_at, event_id, ticket_categories(name)")
        .eq("status", "checked_in" as any)
        .not("checked_in_at", "is", null);

      if (selectedEventId !== "all") {
        query = query.eq("event_id", selectedEventId);
      } else {
        query = query.in("event_id", eventIds);
      }

      const { data, error } = await query.order("checked_in_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: eventIds.length > 0,
  });

  // Build hourly trend data
  const hourlyTrend = useMemo(() => {
    if (!checkedInTickets || checkedInTickets.length === 0) return [];
    const hourMap: Record<string, number> = {};
    
    checkedInTickets.forEach((t: any) => {
      if (!t.checked_in_at) return;
      const d = new Date(t.checked_in_at);
      const key = `${d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" })} ${d.getHours().toString().padStart(2, "0")}:00`;
      hourMap[key] = (hourMap[key] || 0) + 1;
    });

    return Object.entries(hourMap).map(([time, count]) => ({ time, count }));
  }, [checkedInTickets]);

  // Cumulative check-in data
  const cumulativeData = useMemo(() => {
    if (hourlyTrend.length === 0) return [];
    let cumulative = 0;
    return hourlyTrend.map((h) => {
      cumulative += h.count;
      return { ...h, cumulative };
    });
  }, [hourlyTrend]);

  const isLoading = eventsLoading || ordersLoading;
  const totalRevenue = orders?.reduce((sum, o) => sum + (o.status === "paid" ? o.total_amount : 0), 0) || 0;
  const totalOrders = orders?.length || 0;
  const paidOrders = orders?.filter((o) => o.status === "paid").length || 0;
  const totalCheckedIn = checkedInTickets?.length || 0;

  // Revenue by event
  const revenueByEvent = events?.map((event) => {
    const eventOrders = orders?.filter((o) => o.event_id === event.id && o.status === "paid") || [];
    const revenue = eventOrders.reduce((sum, o) => sum + o.total_amount, 0);
    return { name: event.title.length > 20 ? event.title.slice(0, 20) + "..." : event.title, revenue };
  }).filter((e) => e.revenue > 0) || [];

  // Events by category
  const categoryCount: Record<string, number> = {};
  events?.forEach((e) => { categoryCount[e.category] = (categoryCount[e.category] || 0) + 1; });
  const categoryData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  // Events by status
  const statusCount: Record<string, number> = {};
  events?.forEach((e) => { statusCount[e.status] = (statusCount[e.status] || 0) + 1; });
  const statusData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Analytics</h1>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat data...</p>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-card rounded-xl border border-border p-5">
              <p className="text-sm text-muted-foreground mb-1">Total Pendapatan</p>
              <p className="text-2xl font-bold text-price">{formatPrice(totalRevenue)}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5">
              <p className="text-sm text-muted-foreground mb-1">Total Pesanan</p>
              <p className="text-2xl font-bold text-foreground">{totalOrders}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5">
              <p className="text-sm text-muted-foreground mb-1">Pesanan Terbayar</p>
              <p className="text-2xl font-bold text-foreground">{paidOrders}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5">
              <p className="text-sm text-muted-foreground mb-1">Total Check-in</p>
              <p className="text-2xl font-bold text-available">{totalCheckedIn}</p>
            </div>
          </div>

          {/* Check-in trend chart */}
          <div className="bg-card rounded-xl border border-border p-5 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 className="text-sm font-semibold text-foreground">Tren Check-in per Jam</h3>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Semua Event</option>
                {events?.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.title}</option>
                ))}
              </select>
            </div>
            {cumulativeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={cumulativeData}>
                  <defs>
                    <linearGradient id="checkinGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(36,90%,50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(36,90%,50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" />
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid hsl(220,13%,91%)", fontSize: 12 }}
                    formatter={(value: number, name: string) => [
                      value,
                      name === "cumulative" ? "Kumulatif" : "Per Jam",
                    ]}
                  />
                  <Area type="monotone" dataKey="cumulative" stroke="hsl(36,90%,50%)" fill="url(#checkinGradient)" strokeWidth={2} />
                  <Bar dataKey="count" fill="hsl(152,60%,42%)" radius={[3, 3, 0, 0]} barSize={16} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
                Belum ada data check-in
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue chart */}
            {revenueByEvent.length > 0 && (
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4">Pendapatan per Event</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={revenueByEvent}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value: number) => formatPrice(value)} />
                    <Bar dataKey="revenue" fill="hsl(36,90%,50%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Category pie */}
            {categoryData.length > 0 && (
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4">Event per Kategori</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Status breakdown */}
            {statusData.length > 0 && (
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4">Event per Status</h3>
                <div className="space-y-3">
                  {statusData.map((s) => (
                    <div key={s.name} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground capitalize">{s.name}</span>
                      <span className="text-sm font-semibold text-foreground">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {!events?.length && (
            <div className="text-center py-16 bg-card rounded-xl border border-border mt-6">
              <p className="text-muted-foreground">Belum ada data analytics. Buat event terlebih dahulu.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Analytics;
