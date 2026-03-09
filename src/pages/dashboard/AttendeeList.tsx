import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { formatDateShort, formatTime } from "@/lib/events";
import { exportToExcel } from "@/lib/exportExcel";
import { Search, Download, Users, CheckCircle, Printer, ChevronLeft, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import WristbandModal from "@/components/dashboard/WristbandModal";

// Color mapping for ticket categories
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
    <div>
      <Link to="/dashboard/events" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4">
        <ChevronLeft className="w-4 h-4" /> Kembali ke Event
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Daftar Check-in</h1>
          {event && <p className="text-sm text-muted-foreground">{event.title}</p>}
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => exportToExcel(filteredAttendees, event?.title || "event")} disabled={filteredAttendees.length === 0}>
            <FileSpreadsheet className="w-4 h-4 mr-1" /> Export Excel
          </Button>
          <Button variant="outline" size="sm" onClick={() => handlePrintAll("label")}>
            <Printer className="w-4 h-4 mr-1" /> Print Label
          </Button>
          <Button variant="outline" size="sm" onClick={() => handlePrintAll("badge")}>
            <Printer className="w-4 h-4 mr-1" /> Print Badge
          </Button>
          <Button variant="outline" size="sm" onClick={() => handlePrintAll("pdf")}>
            <Download className="w-4 h-4 mr-1" /> PDF Gelang
          </Button>
        </div>
      </div>

      {/* Stats per category with wristband color */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Total</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{attendees.length}</p>
        </div>
        {categoryStats.map((cat) => (
          <div key={cat.name} className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className={`w-3 h-3 rounded-full ${cat.color.bg}`} />
              <span className="text-xs text-muted-foreground truncate">{cat.name}</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{cat.count}</p>
            <p className="text-[10px] text-muted-foreground">Gelang: {cat.color.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kode..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">Semua Kategori</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Memuat...</div>
        ) : filteredAttendees.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">Belum ada pengunjung yang check-in</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="hidden md:table-cell">Gelang</TableHead>
                <TableHead className="hidden md:table-cell">Check-in</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAttendees.map((attendee, idx) => {
                const color = getWristbandColor(attendee.ticket_category_index);
                return (
                  <TableRow key={attendee.id}>
                    <TableCell className="text-muted-foreground">{idx + 1}</TableCell>
                    <TableCell className="font-medium text-foreground">{attendee.holder_name || "-"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{attendee.ticket_category_name}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${color.bg} ${color.text}`}>
                        {color.label}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-xs">
                      {attendee.checked_in_at ? `${formatDateShort(attendee.checked_in_at)} ${formatTime(attendee.checked_in_at)}` : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="sm" onClick={() => handlePrintSingle(attendee, "label")} title="Print Label">
                          <Printer className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handlePrintSingle(attendee, "badge")} title="Print Badge">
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
      </div>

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
