import { useRef } from "react";
import { X, Printer, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/events";
import type { Attendee } from "@/pages/dashboard/AttendeeList";

interface Props {
  mode: "label" | "badge" | "pdf";
  attendees: Attendee[];
  eventTitle: string;
  eventDate: string;
  venueName: string;
  onClose: () => void;
  getWristbandColor: (index: number) => { bg: string; text: string; label: string };
}

const WristbandModal = ({ mode, attendees, eventTitle, eventDate, venueName, onClose, getWristbandColor }: Props) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Print - ${eventTitle}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', sans-serif; padding: 10mm; }
            @media print { body { padding: 0; } }
            .label-grid { display: flex; flex-wrap: wrap; gap: 4mm; }
            .label-item { 
              width: 70mm; height: 25mm; border: 1px dashed #ccc; border-radius: 4mm;
              padding: 3mm 4mm; display: flex; flex-direction: column; justify-content: center;
              page-break-inside: avoid; position: relative; overflow: hidden;
            }
            .label-item .color-band { position: absolute; left: 0; top: 0; bottom: 0; width: 5mm; }
            .label-item .content { margin-left: 7mm; }
            .label-item .name { font-size: 11pt; font-weight: 700; }
            .label-item .meta { font-size: 7pt; color: #666; }
            .label-item .qr { font-size: 6pt; color: #999; font-family: monospace; }
            
            .badge-grid { display: flex; flex-wrap: wrap; gap: 6mm; }
            .badge-item {
              width: 85mm; height: 55mm; border: 1px solid #ddd; border-radius: 3mm;
              padding: 5mm; display: flex; flex-direction: column; justify-content: space-between;
              page-break-inside: avoid; position: relative; overflow: hidden;
            }
            .badge-item .color-top { position: absolute; top: 0; left: 0; right: 0; height: 8mm; }
            .badge-item .badge-content { margin-top: 10mm; }
            .badge-item .badge-name { font-size: 14pt; font-weight: 700; }
            .badge-item .badge-category { font-size: 9pt; padding: 1mm 3mm; border-radius: 2mm; display: inline-block; margin-top: 2mm; }
            .badge-item .badge-event { font-size: 8pt; color: #666; margin-top: 3mm; }
            .badge-item .badge-qr { font-size: 7pt; color: #999; font-family: monospace; text-align: right; }
            
            .wristband-grid { display: flex; flex-direction: column; gap: 3mm; }
            .wristband-item {
              width: 200mm; height: 25mm; border: 1px dashed #ccc; border-radius: 4mm;
              display: flex; align-items: center; page-break-inside: avoid; position: relative; overflow: hidden;
            }
            .wristband-item .wb-color { width: 25mm; height: 100%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 9pt; }
            .wristband-item .wb-info { flex: 1; padding: 3mm 5mm; }
            .wristband-item .wb-name { font-size: 12pt; font-weight: 700; }
            .wristband-item .wb-meta { font-size: 7pt; color: #666; }
            .wristband-item .wb-qr { width: 35mm; text-align: center; font-size: 6pt; color: #999; font-family: monospace; padding: 3mm; }
          </style>
        </head>
        <body>${content.innerHTML}</body>
      </html>
    `);
    win.document.close();
    setTimeout(() => { win.print(); win.close(); }, 300);
  };

  const colorMap: Record<string, string> = {
    "bg-blue-500": "#3b82f6",
    "bg-green-500": "#22c55e",
    "bg-yellow-400": "#facc15",
    "bg-red-500": "#ef4444",
    "bg-purple-500": "#a855f7",
    "bg-orange-500": "#f97316",
  };

  const getHexColor = (bgClass: string) => colorMap[bgClass] || "#3b82f6";

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-auto pt-8 pb-8">
      <div className="bg-card rounded-xl border border-border w-full max-w-4xl mx-4">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">
            {mode === "label" ? "Print Label Gelang" : mode === "badge" ? "Print ID Card / Badge" : "PDF Gelang"}
          </h2>
          <div className="flex gap-2">
            <Button size="sm" onClick={handlePrint} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {mode === "pdf" ? <Download className="w-4 h-4 mr-1" /> : <Printer className="w-4 h-4 mr-1" />}
              {mode === "pdf" ? "Download / Print" : "Print"}
            </Button>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 max-h-[70vh] overflow-auto">
          <p className="text-sm text-muted-foreground mb-4">
            {attendees.length} pengunjung • {eventTitle}
          </p>

          <div ref={printRef}>
            {mode === "label" && (
              <div className="label-grid" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {attendees.map((a) => {
                  const color = getWristbandColor(a.ticket_category_index);
                  return (
                    <div key={a.id} className="border border-dashed border-border rounded-lg p-3 relative overflow-hidden" style={{ width: "280px", minHeight: "90px" }}>
                      <div className="absolute left-0 top-0 bottom-0 w-5 rounded-l-lg" style={{ backgroundColor: getHexColor(color.bg) }} />
                      <div className="ml-7">
                        <p className="font-bold text-foreground text-sm">{a.holder_name || "Tanpa Nama"}</p>
                        <p className="text-[10px] text-muted-foreground">{a.ticket_category_name} • Gelang {color.label}</p>
                        <p className="text-[9px] text-muted-foreground mt-1">{eventTitle}</p>
                        <p className="text-[8px] text-muted-foreground font-mono mt-0.5">{a.qr_code}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {mode === "badge" && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                {attendees.map((a) => {
                  const color = getWristbandColor(a.ticket_category_index);
                  const hex = getHexColor(color.bg);
                  return (
                    <div key={a.id} className="border border-border rounded-lg relative overflow-hidden" style={{ width: "320px", minHeight: "200px" }}>
                      <div className="h-8" style={{ backgroundColor: hex }} />
                      <div className="p-4">
                        <p className="text-lg font-bold text-foreground">{a.holder_name || "Tanpa Nama"}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium text-white" style={{ backgroundColor: hex }}>
                          {a.ticket_category_name}
                        </span>
                        <div className="mt-3 text-xs text-muted-foreground space-y-0.5">
                          <p>{eventTitle}</p>
                          <p>{formatDateShort(eventDate)} • {venueName}</p>
                        </div>
                        <p className="text-[9px] text-muted-foreground font-mono mt-2 text-right">{a.qr_code}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {mode === "pdf" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {attendees.map((a) => {
                  const color = getWristbandColor(a.ticket_category_index);
                  const hex = getHexColor(color.bg);
                  return (
                    <div key={a.id} className="border border-dashed border-border rounded-lg flex items-center overflow-hidden" style={{ height: "80px" }}>
                      <div className="h-full flex items-center justify-center text-white text-xs font-bold px-4" style={{ backgroundColor: hex, minWidth: "90px" }}>
                        {color.label}
                      </div>
                      <div className="flex-1 px-4">
                        <p className="font-bold text-foreground text-sm">{a.holder_name || "Tanpa Nama"}</p>
                        <p className="text-[10px] text-muted-foreground">{a.ticket_category_name} • {eventTitle}</p>
                        <p className="text-[10px] text-muted-foreground">{formatDateShort(eventDate)} • {venueName}</p>
                      </div>
                      <div className="px-4 text-right">
                        <p className="text-[8px] text-muted-foreground font-mono">{a.qr_code}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WristbandModal;
