import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents, useOrganizerOrders } from "@/lib/organizer";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "@/lib/events";
import { useState, useMemo } from "react";
import { DollarSign, ShoppingBag, CreditCard, CheckCircle, TrendingUp, BarChart3, Percent } from "lucide-react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid,
} from "recharts";

const COLORS = [
  "hsl(265,65%,52%)", "hsl(25,90%,55%)", "hsl(155,65%,40%)",
  "hsl(0,84%,60%)", "hsl(200,70%,50%)", "hsl(45,90%,50%)", "hsl(310,60%,50%)",
];

const Analytics = () => {
  const { user } = useAuth();
  const { data: events, isLoading: eventsLoading } = useOrganizerEvents(user?.id || "");
  const { data: orders, isLoading: ordersLoading } = useOrganizerOrders(user?.id || "");
  const [selectedEventId, setSelectedEventId] = useState<string>("all");

  const eventIds = events?.map((e) => e.id) || [];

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

  const cumulativeData = useMemo(() => {
    if (hourlyTrend.length === 0) return [];
    let cumulative = 0;
    return hourlyTrend.map((h) => {
      cumulative += h.count;
      return { ...h, cumulative };
    });
  }, [hourlyTrend]);

  const isLoading = eventsLoading || ordersLoading;
  const paidOrders = orders?.filter((o) => o.status === "paid") || [];
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total_amount, 0);
  const totalPlatformFee = paidOrders.reduce((sum, o) => sum + o.platform_fee, 0);
  const totalMerchantRevenue = totalRevenue - totalPlatformFee;
  const totalOrders = orders?.length || 0;
  const paidOrdersCount = paidOrders.length;
  const totalCheckedIn = checkedInTickets?.length || 0;

  const revenueByEvent = events?.map((event) => {
    const eventOrders = paidOrders.filter((o) => o.event_id === event.id);
    const revenue = eventOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const platformFee = eventOrders.reduce((sum, o) => sum + o.platform_fee, 0);
    const merchantRevenue = revenue - platformFee;
    const feePercent = (event as any).platform_fee_percent ?? 3;
    return {
      name: event.title.length > 20 ? event.title.slice(0, 20) + "..." : event.title,
      fullName: event.title,
      revenue,
      platformFee,
      merchantRevenue,
      feePercent,
    };
  }).filter((e) => e.revenue > 0) || [];

  const revenueSplitPie = [
    { name: "Merchant", value: totalMerchantRevenue },
    { name: "Platform Fee", value: totalPlatformFee },
  ].filter((d) => d.value > 0);

  const categoryCount: Record<string, number> = {};
  events?.forEach((e) => { categoryCount[e.category] = (categoryCount[e.category] || 0) + 1; });
  const categoryData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  const statusCount: Record<string, number> = {};
  events?.forEach((e) => { statusCount[e.status] = (statusCount[e.status] || 0) + 1; });
  const statusData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));

  const summaryStats = [
    { label: "Total Pendapatan", value: formatPrice(totalRevenue), icon: DollarSign, gradient: "from-accent/20 to-accent/5", iconColor: "text-accent" },
    { label: "Pendapatan Merchant", value: formatPrice(totalMerchantRevenue), icon: TrendingUp, gradient: "from-available/20 to-available/5", iconColor: "text-available" },
    { label: "Fee Platform", value: formatPrice(totalPlatformFee), icon: Percent, gradient: "from-primary/20 to-primary/5", iconColor: "text-primary" },
    { label: "Total Pesanan", value: totalOrders.toString(), icon: ShoppingBag, gradient: "from-primary/20 to-primary/5", iconColor: "text-primary" },
    { label: "Pesanan Terbayar", value: paidOrdersCount.toString(), icon: CreditCard, gradient: "from-available/20 to-available/5", iconColor: "text-available" },
    { label: "Total Check-in", value: totalCheckedIn.toString(), icon: CheckCircle, gradient: "from-primary/20 to-primary/5", iconColor: "text-primary" },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-1">Analytics</h1>
        <p className="text-sm text-muted-foreground mb-8">Pantau performa event kamu secara real-time</p>
      </motion.div>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat data...</p>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-8">
            {summaryStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="bg-card rounded-2xl border border-border p-4 md:p-5 hover:border-primary/30 transition-all"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs md:text-sm text-muted-foreground">{stat.label}</span>
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                    <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
                  </div>
                </div>
                <p className="text-xl md:text-2xl font-bold text-foreground tracking-tight">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Check-in trend chart */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="bg-card rounded-2xl border border-border p-5 md:p-6 mb-6"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Tren Check-in per Jam</h3>
              </div>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary transition-all"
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
                      <stop offset="5%" stopColor="hsl(265,65%,52%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(265,65%,52%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(265,12%,91%)" />
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid hsl(265,12%,91%)", fontSize: 12, background: "hsl(0,0%,100%)" }}
                    formatter={(value: number, name: string) => [value, name === "cumulative" ? "Kumulatif" : "Per Jam"]}
                  />
                  <Area type="monotone" dataKey="cumulative" stroke="hsl(265,65%,52%)" fill="url(#checkinGradient)" strokeWidth={2} />
                  <Bar dataKey="count" fill="hsl(25,90%,55%)" radius={[4, 4, 0, 0]} barSize={16} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground text-sm">
                <TrendingUp className="w-8 h-8 text-muted-foreground/30 mb-2" />
                Belum ada data check-in
              </div>
            )}
          </motion.div>

          {/* Revenue Split Section */}
          {revenueByEvent.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.25 }}
              className="bg-card rounded-2xl border border-border p-5 md:p-6 mb-6"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent/15 to-accent/5 flex items-center justify-center">
                  <Percent className="w-4 h-4 text-accent" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Revenue Split: Platform vs Merchant</h3>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Stacked bar chart */}
                <div className="lg:col-span-2">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={revenueByEvent}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(265,12%,91%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip
                        formatter={(value: number, name: string) => [formatPrice(value), name === "merchantRevenue" ? "Merchant" : "Platform Fee"]}
                        contentStyle={{ borderRadius: 12, border: "1px solid hsl(265,12%,91%)", fontSize: 12 }}
                      />
                      <Bar dataKey="merchantRevenue" stackId="a" fill="hsl(155,65%,40%)" radius={[0, 0, 0, 0]} name="merchantRevenue" />
                      <Bar dataKey="platformFee" stackId="a" fill="hsl(265,65%,52%)" radius={[4, 4, 0, 0]} name="platformFee" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {/* Pie chart */}
                <div>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={revenueSplitPie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${formatPrice(value)}`}>
                        <Cell fill="hsl(155,65%,40%)" />
                        <Cell fill="hsl(265,65%,52%)" />
                      </Pie>
                      <Tooltip formatter={(value: number) => formatPrice(value)} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 text-xs mt-2">
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm" style={{ background: "hsl(155,65%,40%)" }} /> Merchant</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm" style={{ background: "hsl(265,65%,52%)" }} /> Platform</span>
                  </div>
                </div>
              </div>
              {/* Per-event table */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground text-xs">
                      <th className="text-left py-2 font-medium">Event</th>
                      <th className="text-right py-2 font-medium">Fee %</th>
                      <th className="text-right py-2 font-medium">Total</th>
                      <th className="text-right py-2 font-medium">Platform</th>
                      <th className="text-right py-2 font-medium">Merchant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueByEvent.map((e) => (
                      <tr key={e.name} className="border-b border-border/50">
                        <td className="py-2.5 text-foreground font-medium max-w-[180px] truncate" title={e.fullName}>{e.name}</td>
                        <td className="py-2.5 text-right text-primary font-semibold">{e.feePercent}%</td>
                        <td className="py-2.5 text-right text-foreground">{formatPrice(e.revenue)}</td>
                        <td className="py-2.5 text-right" style={{ color: "hsl(265,65%,52%)" }}>{formatPrice(e.platformFee)}</td>
                        <td className="py-2.5 text-right font-semibold" style={{ color: "hsl(155,65%,40%)" }}>{formatPrice(e.merchantRevenue)}</td>
                      </tr>
                    ))}
                    <tr className="font-bold">
                      <td className="py-2.5 text-foreground">Total</td>
                      <td className="py-2.5"></td>
                      <td className="py-2.5 text-right text-foreground">{formatPrice(totalRevenue)}</td>
                      <td className="py-2.5 text-right" style={{ color: "hsl(265,65%,52%)" }}>{formatPrice(totalPlatformFee)}</td>
                      <td className="py-2.5 text-right" style={{ color: "hsl(155,65%,40%)" }}>{formatPrice(totalMerchantRevenue)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Category pie */}
            {categoryData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.35 }}
                className="bg-card rounded-2xl border border-border p-5 md:p-6"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <h3 className="text-sm font-bold text-foreground mb-5">Event per Kategori</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            )}

            {/* Status breakdown */}
            {statusData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
                className="bg-card rounded-2xl border border-border p-5 md:p-6"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <h3 className="text-sm font-bold text-foreground mb-5">Event per Status</h3>
                <div className="space-y-4">
                  {statusData.map((s) => {
                    const total = statusData.reduce((a, b) => a + b.value, 0);
                    const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
                    return (
                      <div key={s.name}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm text-muted-foreground capitalize">{s.name}</span>
                          <span className="text-sm font-bold text-foreground">{s.value} ({pct}%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>

          {!events?.length && (
            <div className="text-center py-16 bg-card rounded-2xl border border-border mt-6" style={{ boxShadow: "var(--shadow-card)" }}>
              <BarChart3 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">Belum ada data analytics. Buat event terlebih dahulu.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Analytics;
