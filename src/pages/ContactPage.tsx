import { useState } from "react";
import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, MessageCircle, Clock, Send, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const ContactPage = () => {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast({ title: "Lengkapi semua field", variant: "destructive" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: "Format email tidak valid", variant: "destructive" });
      return;
    }
    if (message.trim().length > 2000) {
      toast({ title: "Pesan maksimal 2000 karakter", variant: "destructive" });
      return;
    }

    setSending(true);
    const { error } = await supabase.from("contact_messages").insert({
      name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 255),
      message: message.trim().slice(0, 2000),
    });
    setSending(false);

    if (error) {
      toast({ title: "Gagal mengirim pesan", description: "Silakan coba lagi.", variant: "destructive" });
    } else {
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
      toast({ title: "Pesan terkirim!", description: "Tim kami akan segera menghubungi kamu." });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <div className="container mx-auto px-4 py-8 md:py-14 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 font-display">Hubungi Kami</h1>
            <p className="text-muted-foreground mb-8">Ada pertanyaan atau butuh bantuan? Tim kami siap membantu.</p>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {[
                { icon: Mail, title: "Email", desc: "support@ditiketin.com", sub: "Respon dalam 1x24 jam" },
                { icon: MessageCircle, title: "Live Chat", desc: "Chat dengan Sitiket", sub: "Tersedia 24/7" },
                { icon: Clock, title: "Jam Operasional", desc: "Senin - Jumat", sub: "09:00 - 18:00 WIB" },
              ].map((item, i) => (
                <div key={i} className="bg-card rounded-2xl border border-border p-5 text-center shadow-[var(--shadow-card)]">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-3">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground text-sm">{item.title}</h3>
                  <p className="text-sm text-foreground mt-1">{item.desc}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.sub}</p>
                </div>
              ))}
            </div>

            <div className="bg-card rounded-2xl border border-border p-6 md:p-8 shadow-[var(--shadow-card)]">
              {sent ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">Pesan Terkirim!</h3>
                  <p className="text-sm text-muted-foreground mb-4">Terima kasih sudah menghubungi kami. Tim kami akan segera merespon.</p>
                  <button onClick={() => setSent(false)} className="text-sm text-primary hover:underline">Kirim pesan lagi</button>
                </motion.div>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-foreground mb-4">Kirim Pesan</h2>
                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-1 block">Nama</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Nama lengkap" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-1 block">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} placeholder="email@contoh.com" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground mb-1 block">Pesan</label>
                      <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} placeholder="Tulis pesan kamu..." className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                      <p className="text-xs text-muted-foreground mt-1 text-right">{message.length}/2000</p>
                    </div>
                    <button type="submit" disabled={sending} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
                      {sending ? <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
                      {sending ? "Mengirim..." : "Kirim Pesan"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default ContactPage;
