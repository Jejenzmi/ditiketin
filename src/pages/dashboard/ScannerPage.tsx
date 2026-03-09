import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Html5Qrcode } from "html5-qrcode";
import { CheckCircle, XCircle, ScanLine, Camera, StopCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/events";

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
        () => {} // ignore errors during scanning
      );
      setScanning(true);
    } catch (err: any) {
      toast.error("Gagal mengakses kamera: " + (err?.message || err));
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {}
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

    // Find the ticket by QR code
    const { data: ticket, error } = await supabase
      .from("tickets")
      .select("*, ticket_categories(name), events(title, organizer_id)")
      .eq("qr_code", qrCode)
      .single();

    if (error || !ticket) {
      setResult({ status: "not_found", message: "Tiket tidak ditemukan. QR code tidak valid." });
      return;
    }

    // Verify organizer owns this event
    if ((ticket as any).events?.organizer_id !== user.id) {
      setResult({ status: "error", message: "Anda bukan penyelenggara event ini." });
      return;
    }

    if (ticket.status === "checked_in") {
      setResult({
        status: "already",
        message: `Tiket sudah di-check-in pada ${ticket.checked_in_at ? formatDateShort(ticket.checked_in_at) : "sebelumnya"}.`,
        ticket,
      });
      return;
    }

    if (ticket.status === "cancelled" || ticket.status === "expired") {
      setResult({ status: "error", message: `Tiket berstatus ${ticket.status}. Tidak bisa check-in.`, ticket });
      return;
    }

    // Perform check-in
    const { error: updateError } = await supabase
      .from("tickets")
      .update({
        status: "checked_in" as any,
        checked_in_at: new Date().toISOString(),
        checked_in_by: user.id,
      } as any)
      .eq("id", ticket.id);

    if (updateError) {
      setResult({ status: "error", message: "Gagal melakukan check-in: " + updateError.message });
      return;
    }

    setResult({
      status: "success",
      message: "Check-in berhasil!",
      ticket: { ...ticket, status: "checked_in" },
    });
  };

  // Manual QR input
  const [manualQr, setManualQr] = useState("");
  const handleManualCheckIn = async () => {
    if (!manualQr.trim()) return;
    setProcessing(true);
    await handleCheckIn(manualQr.trim());
    setProcessing(false);
  };

  useEffect(() => {
    return () => { stopScanning(); };
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">QR Code Scanner</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 bg-navbar">
            <h3 className="text-sm font-bold text-navbar-foreground flex items-center gap-2">
              <ScanLine className="w-4 h-4" /> Scan Tiket
            </h3>
          </div>
          <div className="p-4">
            <div
              id={containerRef.current}
              className="w-full rounded-lg overflow-hidden bg-muted mb-4"
              style={{ minHeight: scanning ? 300 : 0 }}
            />

            {!scanning ? (
              <Button onClick={startScanning} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
                <Camera className="w-4 h-4 mr-2" /> Mulai Scan
              </Button>
            ) : (
              <Button onClick={stopScanning} variant="outline" className="w-full">
                <StopCircle className="w-4 h-4 mr-2" /> Berhenti Scan
              </Button>
            )}

            {/* Manual input */}
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">Atau masukkan kode QR manual:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualQr}
                  onChange={(e) => setManualQr(e.target.value)}
                  placeholder="Kode QR tiket..."
                  className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary"
                />
                <Button onClick={handleManualCheckIn} disabled={processing || !manualQr.trim()} size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check-in"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 bg-navbar">
            <h3 className="text-sm font-bold text-navbar-foreground">Hasil Scan</h3>
          </div>
          <div className="p-6">
            {processing ? (
              <div className="flex flex-col items-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                <p className="text-sm text-muted-foreground">Memproses...</p>
              </div>
            ) : result ? (
              <div className="text-center">
                {result.status === "success" ? (
                  <CheckCircle className="w-16 h-16 text-available mx-auto mb-3" />
                ) : result.status === "already" ? (
                  <XCircle className="w-16 h-16 text-primary mx-auto mb-3" />
                ) : (
                  <XCircle className="w-16 h-16 text-destructive mx-auto mb-3" />
                )}

                <p className={`text-lg font-bold mb-2 ${result.status === "success" ? "text-available" : result.status === "already" ? "text-primary" : "text-destructive"}`}>
                  {result.status === "success" ? "Check-in Berhasil!" : result.status === "already" ? "Sudah Check-in" : "Gagal"}
                </p>
                <p className="text-sm text-muted-foreground mb-4">{result.message}</p>

                {result.ticket && (
                  <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Event</span>
                      <span className="font-medium text-foreground">{(result.ticket as any).events?.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kategori</span>
                      <span className="font-medium text-foreground">{(result.ticket as any).ticket_categories?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pemegang</span>
                      <span className="font-medium text-foreground">{result.ticket.holder_name || "-"}</span>
                    </div>
                  </div>
                )}

                <Button onClick={() => { setResult(null); startScanning(); }} className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90">
                  Scan Lagi
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <ScanLine className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Arahkan kamera ke QR code tiket</p>
                <p className="text-xs text-muted-foreground mt-1">Atau masukkan kode secara manual</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScannerPage;
