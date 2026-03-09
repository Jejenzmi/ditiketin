import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents, useOrganizerOrders } from "@/lib/organizer";
import { formatPrice } from "@/lib/events";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["hsl(36,90%,50%)", "hsl(228,45%,15%)", "hsl(152,60%,42%)", "hsl(10,85%,52%)", "hsl(260,60%,50%)", "hsl(180,50%,40%)", "hsl(45,90%,55%)"];

const Analytics = () => {
  const { user } = useAuth();
  const { data: events, isLoading: eventsLoading } = useOrganizerEvents(user?.id || "");
  const { data: orders, isLoading: ordersLoading } = useOrganizerOrders(user?.id || "");

  const isLoading = eventsLoading || ordersLoading;

  const totalRevenue = orders?.reduce((sum, o) => sum + (o.status === "paid" ? o.total_amount : 0), 0) || 0;
  const totalOrders = orders?.length || 0;
  const paidOrders = orders?.filter(o => o.status === "paid").length || 0;

  // Revenue by event
  const revenueByEvent = events?.map(event => {
    const eventOrders = orders?.filter(o => o.event_id === event.id && o.status === "paid") || [];
    const revenue = eventOrders.reduce((sum, o) => sum + o.total_amount, 0);
    return { name: event.title.length > 20 ? event.title.slice(0, 20) + "..." : event.title, revenue };
  }).filter(e => e.revenue > 0) || [];

  // Events by category
  const categoryCount: Record<string, number> = {};
  events?.forEach(e => { categoryCount[e.category] = (categoryCount[e.category] || 0) + 1; });
  const categoryData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  // Events by status
  const statusCount: Record<string, number> = {};
  events?.forEach(e => { statusCount[e.status] = (statusCount[e.status] || 0) + 1; });
  const statusData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Analytics Penjualan</h1>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat data...</p>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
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
