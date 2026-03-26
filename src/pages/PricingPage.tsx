import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Sparkles, Handshake, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  "Dashboard manajemen event lengkap",
  "QR code check-in & gate keeper",
  "Analytics penjualan real-time",
  "Email notifikasi otomatis",
  "Manajemen tiket multi-kategori",
  "Laporan keuangan detail",
  "Integrasi payment gateway",
  "Support prioritas",
];

const PricingPage = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <div className="container mx-auto px-4 py-8 md:py-14 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
            <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 font-display">Harga</h1>
            <p className="text-muted-foreground max-w-lg mx-auto">Harga fleksibel sesuai kebutuhan event kamu. Hubungi tim kami untuk mendapatkan penawaran terbaik.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative bg-card rounded-2xl border border-primary/20 ring-1 ring-primary/10 p-6 md:p-10 shadow-[var(--shadow-card)] max-w-2xl mx-auto"
          >
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 text-[10px] font-semibold text-primary-foreground bg-primary px-3 py-1 rounded-full">
              <Sparkles className="w-3 h-3" /> Fleksibel
            </span>

            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4">
                <Handshake className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-1">Harga Sesuai Kesepakatan</h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Biaya platform ditentukan berdasarkan jenis event, volume tiket, dan kebutuhan fitur. Kami menawarkan harga yang transparan dan kompetitif.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5 mb-8">
              {features.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-foreground">
                  <Check className="w-4 h-4 text-primary shrink-0" /> {f}
                </div>
              ))}
            </div>

            <div className="bg-muted/50 rounded-xl p-5 text-center">
              <p className="text-sm text-muted-foreground mb-3">Hubungi tim kami untuk diskusi harga dan kebutuhan event kamu</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all">
                  <MessageCircle className="w-4 h-4" /> Hubungi Kami
                </Link>
                <a href="mailto:partnership@ditiketin.com" className="inline-flex items-center px-6 py-2.5 rounded-xl bg-card border border-border text-foreground text-sm font-semibold hover:bg-muted transition-all">
                  partnership@ditiketin.com
                </a>
              </div>
            </div>
          </motion.div>

          <div className="mt-8 text-center">
            <p className="text-xs text-muted-foreground">Gratis untuk event dengan tiket gratis. Untuk event berbayar, hubungi tim kami.</p>
          </div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default PricingPage;
