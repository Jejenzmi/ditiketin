import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useOrganizerEvents, useDeleteEvent } from "@/lib/organizer";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Eye, Users, CalendarDays, MapPin, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/events";
import { toast } from "sonner";
import { motion } from "framer-motion";
import ConfirmDialog from "@/components/ConfirmDialog";

const EventsList = () => {
  const { user } = useAuth();
  const { data: events, isLoading } = useOrganizerEvents(user?.id || "");
  const deleteEvent = useDeleteEvent();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteEvent.mutateAsync(deleteTarget.id);
      toast.success("Event berhasil dihapus");
    } catch {
      toast.error("Gagal menghapus event");
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Event Saya</h1>
          <p className="text-sm text-muted-foreground mt-1">{events?.length || 0} event terdaftar</p>
        </div>
        <Link
          to="/dashboard/events/create"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
        >
          <Plus className="w-4 h-4" /> Buat Event
        </Link>
      </motion.div>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : events && events.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-card rounded-2xl border border-border overflow-hidden"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Event</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Kota</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Tanggal</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden sm:table-cell">Harga</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3.5 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-foreground">{event.title}</div>
                      <div className="text-xs text-muted-foreground md:hidden flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {event.city}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {event.city}</span>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {new Date(event.event_date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-accent font-semibold hidden sm:table-cell">{formatPrice(event.min_price || 0)}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        event.status === "published"
                          ? "bg-available/10 text-available"
                          : event.status === "draft"
                          ? "bg-accent/10 text-accent"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/event/${event.slug}`} className="p-2 rounded-xl hover:bg-primary/10 transition-colors text-muted-foreground hover:text-primary" title="Lihat">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link to={`/dashboard/events/${event.id}/attendees`} className="p-2 rounded-xl hover:bg-primary/10 transition-colors text-muted-foreground hover:text-primary" title="Daftar Check-in">
                          <Users className="w-4 h-4" />
                        </Link>
                        <Link to={`/dashboard/events/${event.id}/orders`} className="p-2 rounded-xl hover:bg-green-500/10 transition-colors text-muted-foreground hover:text-green-600" title="Pesanan & WhatsApp">
                          <ShoppingBag className="w-4 h-4" />
                        </Link>
                        <Link to={`/dashboard/events/edit/${event.id}`} className="p-2 rounded-xl hover:bg-primary/10 transition-colors text-muted-foreground hover:text-primary" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button onClick={() => setDeleteTarget({ id: event.id, title: event.title })} className="p-2 rounded-xl hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive" title="Hapus">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 bg-card rounded-2xl border border-border"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <CalendarDays className="w-7 h-7 text-primary" />
          </div>
          <p className="text-muted-foreground mb-4">Belum ada event</p>
          <Link to="/dashboard/events/create" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
            <Plus className="w-4 h-4" /> Buat Event Pertama
          </Link>
        </motion.div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Hapus Event?"
        description={`Event "${deleteTarget?.title}" akan dihapus secara permanen. Tindakan ini tidak bisa dibatalkan.`}
        confirmLabel="Ya, Hapus"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default EventsList;
