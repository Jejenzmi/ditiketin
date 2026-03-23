import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { formatDateShort, formatTime } from "@/lib/events";
import { exportToExcel } from "@/lib/exportExcel";
import { Search, Download, Users, CheckCircle, Printer, ChevronLeft, FileSpreadsheet, UserCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import WristbandModal from "@/components/dashboard/WristbandModal";
import { motion } from "framer-motion";

const WRISTBAND_COLORS: Record<number, { bg: string; text: string; label: string }> = {
  0: { bg: "bg-blue-500", text: "text-white", label: "Biru" },
  1: { bg: "bg-green-500", text: "text-white", label: "Hijau" },
  2: { bg: "bg-yellow-400", text: "text-black", label: "Kuning" },
  3: { bg: "bg-red-500", text: "text-white", label: "Merah" },
  4: { bg: "bg-purple-500", text: "text-white", label: "Ungu" },
  5: { bg: "bg-orange-500", text: "text-white", label: "Oranye" },
};

function getWristbandColor(index: number) {
  return WRISTBAND_COLORS[index % Object.keys(WRISTBAND_COLORS).length];
}

export type Attendee = {
  id: string;
  holder_name: string | null;
  qr_code: string;
  status: string;
  checked_in_at: string | null;
  ticket_category_name: string;
  ticket_category_index: number;
  event_title: string;
  event_date: string;
  venue_name: string;
};

const AttendeeList = () => {
  const { id: eventId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedAttendee, setSelectedAttendee] = useState<Attendee | null>(null);
  const [printMode, setPrintMode] = useState<"label" | "badge" | "pdf" | null>(null);

  const { data: event } = useQuery({
    queryKey: ["event-detail", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", eventId!)
        .eq("organizer_id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!eventId && !!user,
  });

  const { data: categories } = useQuery({
    queryKey: ["event-categories", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ticket_categories")
        .select("id, name, sort_order")
        .eq("event_id", eventId!)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!eventId,
  });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ["attendees", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("*, ticket_categories(name, sort_order)")
        .eq("event_id", eventId!)
        .eq("status", "checked_in" as any)
        .order("checked_in_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!eventId,
  });

  const attendees: Attendee[] = useMemo(() => {
    if (!tickets || !event) return [];
    return tickets.map((t: any) => ({
      id: t.id,
      holder_name: t.holder_name,
      qr_code: t.qr_code,
      status: t.status,
      checked_in_at: t.checked_in_at,
      ticket_category_name: t.ticket_categories?.name || "-",
      ticket_category_index: t.ticket_categories?.sort_order || 0,
      event_title: event.title,
      event_date: event.event_date,
      venue_name: event.venue_name,
    }));
  }, [tickets, event]);

  const filteredAttendees = useMemo(() => {
    let list = attendees;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.holder_name?.toLowerCase().includes(q) ||
          a.qr_code.toLowerCase().includes(q) ||
          a.ticket_category_name.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((a) => a.ticket_category_name === statusFilter);
    }
    return list;
  }, [attendees, search, statusFilter]);

  const categoryStats = useMemo(() => {
    if (!categories) return [];
    return categories.map((cat, idx) => {
      const count = attendees.filter((a) => a.ticket_category_name === cat.name).length;
      return { name: cat.name, count, color: getWristbandColor(idx) };
    });
  }, [categories, attendees]);

  const handlePrintAll = (mode: "label" | "badge" | "pdf") => {
    setPrintMode(mode);
    setSelectedAttendee(null);
  };

  const handlePrintSingle = (attendee: Attendee, mode: "label" | "badge" | "pdf") => {
    setSelectedAttendee(attendee);
    setPrintMode(mode);
  };

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        to="/dashboard/events"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Kembali ke Event
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
            <UserCheck className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Daftar Check-in</h1>
            {event && <p className="text-sm text-muted-foreground">{event.title}</p>}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportToExcel(filteredAttendees, event?.title || "event")}
            disabled={filteredAttendees.length === 0}
            className="border-border hover:border-primary/40 hover:bg-primary/5 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 mr-1.5 text-primary" /> Export Excel
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePrintAll("label")}
            className="border-border hover:border-primary/40 hover:bg-primary/5 transition-all"
          >
            <Printer className="w-4 h-4 mr-1.5 text-primary" /> Print Label
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePrintAll("badge")}
            className="border-border hover:border-primary/40 hover:bg-primary/5 transition-all"
          >
            <Printer className="w-4 h-4 mr-1.5 text-accent" /> Print Badge
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePrintAll("pdf")}
            className="border-border hover:border-primary/40 hover:bg-primary/5 transition-all"
          >
            <Download className="w-4 h-4 mr-1.5 text-accent" /> PDF Gelang
          </Button>
        </div>
      </motion.div>

      {/* Stats per category */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
      >
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 pointer-events-none" />
          <div className="relative flex items-center gap-2 mb-1.5">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">Total</span>
          </div>
          <p className="relative text-2xl font-bold text-foreground">{attendees.length}</p>
        </div>
        {categoryStats.map((cat) => (
          <div key={cat.name} className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
            <div className="relative flex items-center gap-2 mb-1.5">
              <span className={`w-3 h-3 rounded-full ${cat.color.bg} ring-2 ring-background`} />
              <span className="text-xs font-medium text-muted-foreground truncate">{cat.name}</span>
            </div>
            <p className="relative text-2xl font-bold text-foreground">{cat.count}</p>
            <p className="relative text-[10px] text-muted-foreground mt-0.5">Gelang: {cat.color.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kode..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        >
          <option value="all">Semua Kategori</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-2xl border border-border bg-card overflow-hidden shadow-[var(--shadow-card)]"
      >
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Memuat data...</p>
          </div>
        ) : filteredAttendees.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-7 h-7 text-primary" />
            </div>
            <p className="text-muted-foreground font-medium">Belum ada pengunjung yang check-in</p>
            <p className="text-xs text-muted-foreground mt-1">Data akan muncul setelah pengunjung melakukan check-in</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="w-12 text-xs font-semibold text-muted-foreground">#</TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">Nama</TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">Kategori</TableHead>
                <TableHead className="hidden md:table-cell text-xs font-semibold text-muted-foreground">Gelang</TableHead>
                <TableHead className="hidden md:table-cell text-xs font-semibold text-muted-foreground">Check-in</TableHead>
                <TableHead className="text-right text-xs font-semibold text-muted-foreground">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAttendees.map((attendee, idx) => {
                const color = getWristbandColor(attendee.ticket_category_index);
                return (
                  <TableRow key={attendee.id} className="hover:bg-primary/[0.02] transition-colors">
                    <TableCell className="text-muted-foreground text-xs">{idx + 1}</TableCell>
                    <TableCell className="font-medium text-foreground">{attendee.holder_name || "-"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs bg-primary/10 text-primary border-0 hover:bg-primary/15">
                        {attendee.ticket_category_name}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${color.bg} ${color.text}`}>
                        {color.label}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {attendee.checked_in_at ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {formatDateShort(attendee.checked_in_at)} {formatTime(attendee.checked_in_at)}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePrintSingle(attendee, "label")}
                          title="Print Label"
                          className="hover:bg-primary/10 hover:text-primary"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePrintSingle(attendee, "badge")}
                          title="Print Badge"
                          className="hover:bg-accent/10 hover:text-accent"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </motion.div>

      {printMode && (
        <WristbandModal
          mode={printMode}
          attendees={selectedAttendee ? [selectedAttendee] : filteredAttendees}
          eventTitle={event?.title || ""}
          eventDate={event?.event_date || ""}
          venueName={event?.venue_name || ""}
          onClose={() => setPrintMode(null)}
          getWristbandColor={getWristbandColor}
        />
      )}
    </div>
  );
};

export default AttendeeList;
