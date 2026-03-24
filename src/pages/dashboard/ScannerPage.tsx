import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Html5Qrcode } from "html5-qrcode";
import { CheckCircle, XCircle, ScanLine, Camera, StopCircle, Loader2, Ticket, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/events";
import { motion } from "framer-motion";

interface ScanResult {
  status: "success" | "error" | "already" | "not_found";
  message: string;
  ticket?: any;
}

const ScannerPage = () => {
  const { user } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<string>("qr-reader-" + Date.now());

  const startScanning = async () => {
    setResult(null);
    try {
      const scanner = new Html5Qrcode(containerRef.current);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onScanSuccess,
        () => {}
      );
      setScanning(true);
    } catch (err: any) {
      toast.error("Gagal mengakses kamera: " + (err?.message || err));
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try { await scannerRef.current.stop(); scannerRef.current.clear(); } catch {}
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const onScanSuccess = async (decodedText: string) => {
    if (processing) return;
    setProcessing(true);
    await stopScanning();
    await handleCheckIn(decodedText);
    setProcessing(false);
  };

  const handleCheckIn = async (qrCode: string) => {
    if (!user) return;
    const { data: ticket, error } = await supabase
      .from("tickets")
      .select("*, ticket_categories(name), events(title, organizer_id)")
      .eq("qr_code", qrCode)
      .single();

    if (error || !ticket) {
      setResult({ status: "not_found", message: "Tiket tidak ditemukan. QR code tidak valid." });
      return;
    }

    // Check role from auth context
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .limit(1)
      .single();
    const isSuperadmin = roleData?.role === "superadmin";

    if ((ticket as any).events?.organizer_id !== user.id && !isSuperadmin) {
      setResult({ status: "error", message: "Anda bukan penyelenggara event ini." });
      return;
    }
    if (ticket.status === "checked_in") {
      setResult({ status: "already", message: `Tiket sudah di-check-in pada ${ticket.checked_in_at ? formatDateShort(ticket.checked_in_at) : "sebelumnya"}.`, ticket });
      return;
    }
    if (ticket.status === "cancelled" || ticket.status === "expired") {
      setResult({ status: "error", message: `Tiket berstatus ${ticket.status}. Tidak bisa check-in.`, ticket });
      return;
    }

    const { error: updateError } = await supabase
      .from("tickets")
      .update({ status: "checked_in" as any, checked_in_at: new Date().toISOString(), checked_in_by: user.id } as any)
      .eq("id", ticket.id);

    if (updateError) {
      setResult({ status: "error", message: "Gagal melakukan check-in: " + updateError.message });
      return;
    }
    setResult({ status: "success", message: "Check-in berhasil!", ticket: { ...ticket, status: "checked_in" } });
  };

  const [manualQr, setManualQr] = useState("");
  const handleManualCheckIn = async () => {
    if (!manualQr.trim()) return;
    setProcessing(true);
    await handleCheckIn(manualQr.trim());
    setProcessing(false);
  };

  useEffect(() => { return () => { stopScanning(); }; }, []);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-1">QR Code Scanner</h1>
        <p className="text-sm text-muted-foreground mb-8">Scan tiket pengunjung untuk check-in</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-card rounded-2xl border border-border overflow-hidden"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="p-4 md:p-5 bg-gradient-to-r from-secondary to-secondary/90">
            <h3 className="text-sm font-bold text-secondary-foreground flex items-center gap-2">
              <ScanLine className="w-4 h-4" /> Scan Tiket
            </h3>
          </div>
          <div className="p-5">
            <div
              id={containerRef.current}
              className="w-full rounded-xl overflow-hidden bg-muted mb-4"
              style={{ minHeight: scanning ? 300 : 0 }}
            />

            {!scanning ? (
              <Button onClick={startScanning} className="w-full h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-md shadow-primary/20">
                <Camera className="w-4 h-4 mr-2" /> Mulai Scan
              </Button>
            ) : (
              <Button onClick={stopScanning} variant="outline" className="w-full h-12 rounded-xl">
                <StopCircle className="w-4 h-4 mr-2" /> Berhenti Scan
              </Button>
            )}

            {/* Manual input */}
            <div className="mt-5 pt-5 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Atau masukkan kode QR manual:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualQr}
                  onChange={(e) => setManualQr(e.target.value)}
                  placeholder="Kode QR tiket..."
                  className="flex-1 px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary transition-all"
                />
                <Button onClick={handleManualCheckIn} disabled={processing || !manualQr.trim()} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-5">
                  {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check-in"}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Result */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-card rounded-2xl border border-border overflow-hidden"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="p-4 md:p-5 bg-gradient-to-r from-secondary to-secondary/90">
            <h3 className="text-sm font-bold text-secondary-foreground flex items-center gap-2">
              <Ticket className="w-4 h-4" /> Hasil Scan
            </h3>
          </div>
          <div className="p-6 md:p-8">
            {processing ? (
              <div className="flex flex-col items-center py-10">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-3" />
                <p className="text-sm text-muted-foreground">Memproses...</p>
              </div>
            ) : result ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                {result.status === "success" ? (
                  <div className="w-20 h-20 rounded-full bg-available/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-10 h-10 text-available" />
                  </div>
                ) : result.status === "already" ? (
                  <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="w-10 h-10 text-accent" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                    <XCircle className="w-10 h-10 text-destructive" />
                  </div>
                )}

                <p className={`text-lg font-bold mb-1 ${result.status === "success" ? "text-available" : result.status === "already" ? "text-accent" : "text-destructive"}`}>
                  {result.status === "success" ? "Check-in Berhasil!" : result.status === "already" ? "Sudah Check-in" : "Gagal"}
                </p>
                <p className="text-sm text-muted-foreground mb-5">{result.message}</p>

                {result.ticket && (
                  <div className="bg-muted/50 rounded-xl p-5 text-left space-y-3 text-sm mb-5">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Event</span>
                      <span className="font-semibold text-foreground">{(result.ticket as any).events?.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kategori</span>
                      <span className="font-semibold text-foreground">{(result.ticket as any).ticket_categories?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pemegang</span>
                      <span className="font-semibold text-foreground">{result.ticket.holder_name || "-"}</span>
                    </div>
                  </div>
                )}

                <Button onClick={() => { setResult(null); startScanning(); }} className="rounded-xl h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/20">
                  Scan Lagi
                </Button>
              </motion.div>
            ) : (
              <div className="text-center py-10">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <ScanLine className="w-8 h-8 text-primary" />
                </div>
                <p className="text-muted-foreground font-medium">Arahkan kamera ke QR code tiket</p>
                <p className="text-xs text-muted-foreground mt-1">Atau masukkan kode secara manual</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ScannerPage;
