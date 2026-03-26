import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, MessageCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";

const ContactPage = () => {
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
              <h2 className="text-lg font-bold text-foreground mb-4">Kirim Pesan</h2>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); window.location.href = "mailto:support@ditiketin.com"; }}>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Nama</label>
                    <input type="text" placeholder="Nama lengkap" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Email</label>
                    <input type="email" placeholder="email@contoh.com" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Pesan</label>
                  <textarea rows={4} placeholder="Tulis pesan kamu..." className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                </div>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all">
                  Kirim Pesan
                </button>
              </form>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default ContactPage;
