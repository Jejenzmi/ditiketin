import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents, useDeleteEvent } from "@/lib/organizer";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Eye, Users } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { toast } from "sonner";

const EventsList = () => {
  const { user } = useAuth();
  const { data: events, isLoading } = useOrganizerEvents(user?.id || "");
  const deleteEvent = useDeleteEvent();

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus event "${title}"?`)) return;
    try {
      await deleteEvent.mutateAsync(id);
      toast.success("Event berhasil dihapus");
    } catch {
      toast.error("Gagal menghapus event");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Event Saya</h1>
        <Link to="/dashboard/events/create" className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Buat Event
        </Link>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : events && events.length > 0 ? (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Event</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Kota</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Tanggal</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Harga</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">{event.title}</div>
                      <div className="text-xs text-muted-foreground md:hidden">{event.city}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{event.city}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                      {new Date(event.event_date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-price font-medium hidden sm:table-cell">{formatPrice(event.min_price || 0)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${event.status === "published" ? "bg-green-100 text-green-700" : event.status === "draft" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/event/${event.slug}`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" title="Lihat">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link to={`/dashboard/events/${event.id}/attendees`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" title="Daftar Check-in">
                          <Users className="w-4 h-4" />
                        </Link>
                        <Link to={`/dashboard/events/edit/${event.id}`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(event.id, event.title)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive" title="Hapus">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground mb-3">Belum ada event</p>
          <Link to="/dashboard/events/create" className="inline-block px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
            Buat Event Pertama
          </Link>
        </div>
      )}
    </div>
  );
};

export default EventsList;
