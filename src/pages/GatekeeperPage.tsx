import { useAuth } from "@/hooks/useAuth";
import { LogOut, ScanLine } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Html5Qrcode } from "html5-qrcode";
import { CheckCircle, XCircle, Camera, StopCircle, Loader2, Ticket, AlertCircle, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/events";
import logoImg from "@/assets/logo-ditiketin.png";

interface ScanResult {
  status: "success" | "error" | "already" | "not_found";
  message: string;
  ticket?: any;
}

interface AssignedEvent {
  event_id: string;
  event_title: string;
}

interface EventStats {
  event_id: string;
  total: number;
  checked_in: number;
}

// Feedback helpers
const playFeedback = (type: "success" | "error" | "warning") => {
  // Vibration
  if (navigator.vibrate) {
    if (type === "success") navigator.vibrate([100, 50, 100]);
    else if (type === "error") navigator.vibrate([300]);
    else navigator.vibrate([200, 100, 200]);
  }

  // Sound via Web Audio API
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.value = 0.3;

    if (type === "success") {
      osc.frequency.value = 880;
      osc.type = "sine";
      osc.start();
      setTimeout(() => { osc.frequency.value = 1100; }, 100);
      setTimeout(() => { osc.stop(); ctx.close(); }, 250);
    } else if (type === "error") {
      osc.frequency.value = 300;
      osc.type = "square";
      osc.start();
      setTimeout(() => { osc.stop(); ctx.close(); }, 400);
    } else {
      osc.frequency.value = 600;
      osc.type = "triangle";
      osc.start();
      setTimeout(() => { osc.frequency.value = 400; }, 150);
      setTimeout(() => { osc.stop(); ctx.close(); }, 350);
    }
  } catch {}
};

const GatekeeperPage = () => {
  const { user, signOut } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [manualQr, setManualQr] = useState("");
  const [assignedEvents, setAssignedEvents] = useState<AssignedEvent[]>([]);
  const [eventStats, setEventStats] = useState<EventStats[]>([]);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<string>("gk-qr-reader-" + Date.now());

  // Load assigned events for this gatekeeper
  useEffect(() => {
    if (!user) return;
    const loadEvents = async () => {
      const { data } = await supabase
        .from("gate_keepers")
        .select("event_id, events(title)")
        .eq("user_id", user.id);
      setAssignedEvents(
        (data || []).map((d: any) => ({
          event_id: d.event_id,
          event_title: d.events?.title || "Event",
        }))
      );
    };
    loadEvents();
  }, [user]);

  // Load and subscribe to ticket stats
  const loadStats = useCallback(async () => {
    if (assignedEvents.length === 0) return;
    const eventIds = assignedEvents.map((e) => e.event_id);
    const { data } = await supabase
      .from("tickets")
      .select("event_id, status")
      .in("event_id", eventIds);

    if (!data) return;
    const statsMap = new Map<string, { total: number; checked_in: number }>();
    eventIds.forEach((id) => statsMap.set(id, { total: 0, checked_in: 0 }));
    data.forEach((t: any) => {
      const s = statsMap.get(t.event_id);
      if (s) {
        s.total++;
        if (t.status === "checked_in") s.checked_in++;
      }
    });
    setEventStats(
      Array.from(statsMap.entries()).map(([event_id, s]) => ({
        event_id,
        ...s,
      }))
    );
  }, [assignedEvents]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Realtime subscription for ticket changes
  useEffect(() => {
    if (assignedEvents.length === 0) return;
    const channel = supabase
      .channel("gk-ticket-stats")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tickets" },
        () => { loadStats(); }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [assignedEvents, loadStats]);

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
      playFeedback("error");
      setResult({ status: "not_found", message: "Tiket tidak ditemukan. QR code tidak valid." });
      return;
    }

    const eventIds = assignedEvents.map((e) => e.event_id);
    if (!eventIds.includes(ticket.event_id)) {
      playFeedback("error");
      setResult({ status: "error", message: "Anda tidak ditugaskan untuk event ini." });
      return;
    }

    if (ticket.status === "checked_in") {
      playFeedback("warning");
      setResult({ status: "already", message: `Tiket sudah di-check-in pada ${ticket.checked_in_at ? formatDateShort(ticket.checked_in_at) : "sebelumnya"}.`, ticket });
      return;
    }
    if (ticket.status === "cancelled" || ticket.status === "expired") {
      playFeedback("error");
      setResult({ status: "error", message: `Tiket berstatus ${ticket.status}. Tidak bisa check-in.`, ticket });
      return;
    }

    const { error: updateError } = await supabase
      .from("tickets")
      .update({ status: "checked_in" as any, checked_in_at: new Date().toISOString(), checked_in_by: user.id } as any)
      .eq("id", ticket.id);

    if (updateError) {
      playFeedback("error");
      setResult({ status: "error", message: "Gagal melakukan check-in: " + updateError.message });
      return;
    }
    playFeedback("success");
    setResult({ status: "success", message: "Check-in berhasil!", ticket: { ...ticket, status: "checked_in" } });
  };

  const handleManualCheckIn = async () => {
    if (!manualQr.trim()) return;
    setProcessing(true);
    await handleCheckIn(manualQr.trim());
    setProcessing(false);
  };

  useEffect(() => { return () => { stopScanning(); }; }, []);

  if (!user) return null;

  const initials = (user.user_metadata?.full_name || user.email || "U").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-xl border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <img src={logoImg} alt="Ditiketin" className="h-6" />
          <div className="h-5 w-px bg-border" />
          <span className="text-xs font-bold text-primary uppercase tracking-wider">Gate Keeper</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/30 to-accent/20 text-primary flex items-center justify-center text-xs font-bold">
              {initials}
            </div>
            <span className="text-sm text-foreground font-medium hidden sm:block">
              {user.user_metadata?.full_name || user.email?.split("@")[0]}
            </span>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors px-2 py-1.5 rounded-lg hover:bg-destructive/10"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-5xl mx-auto w-full">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-1">QR Code Scanner</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Scan tiket pengunjung untuk check-in
            {assignedEvents.length > 0 && (
              <span className="ml-2 text-xs text-primary font-medium">
                ({assignedEvents.length} event ditugaskan)
              </span>
            )}
          </p>
        </motion.div>

        {/* Realtime Stats */}
        {eventStats.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6"
          >
            {eventStats.map((stat) => {
              const event = assignedEvents.find((e) => e.event_id === stat.event_id);
              const pct = stat.total > 0 ? Math.round((stat.checked_in / stat.total) * 100) : 0;
              return (
                <div
                  key={stat.event_id}
                  className="relative overflow-hidden bg-card rounded-2xl border border-border p-4"
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold text-foreground truncate">{event?.event_title}</span>
                  </div>
                  <div className="flex items-end justify-between mb-2">
                    <div>
                      <span className="text-2xl font-bold text-foreground">{stat.checked_in}</span>
                      <span className="text-sm text-muted-foreground">/{stat.total}</span>
                    </div>
                    <span className={`text-sm font-bold ${pct >= 75 ? "text-available" : pct >= 50 ? "text-accent" : "text-primary"}`}>
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                    />
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}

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
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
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
      </main>
    </div>
  );
};

export default GatekeeperPage;
