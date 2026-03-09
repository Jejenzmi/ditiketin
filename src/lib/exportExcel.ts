import type { Attendee } from "@/pages/dashboard/AttendeeList";
import { formatDateShort, formatTime } from "@/lib/events";

export function exportToExcel(attendees: Attendee[], eventTitle: string) {
  const headers = ["No", "Nama", "Kategori Tiket", "Warna Gelang", "QR Code", "Waktu Check-in"];
  
  const rows = attendees.map((a, idx) => [
    idx + 1,
    a.holder_name || "Tanpa Nama",
    a.ticket_category_name,
    getColorLabel(a.ticket_category_index),
    a.qr_code,
    a.checked_in_at ? `${formatDateShort(a.checked_in_at)} ${formatTime(a.checked_in_at)}` : "-",
  ]);

  // Build CSV with BOM for Excel compatibility
  const BOM = "\uFEFF";
  const csv = BOM + [
    headers.join("\t"),
    ...rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join("\t")),
  ].join("\n");

  const blob = new Blob([csv], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `checkin-${eventTitle.replace(/\s+/g, "-").toLowerCase()}-${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const COLOR_LABELS: Record<number, string> = {
  0: "Biru", 1: "Hijau", 2: "Kuning", 3: "Merah", 4: "Ungu", 5: "Oranye",
};

function getColorLabel(index: number) {
  return COLOR_LABELS[index % Object.keys(COLOR_LABELS).length];
}
