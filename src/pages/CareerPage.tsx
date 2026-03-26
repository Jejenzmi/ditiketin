import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Briefcase } from "lucide-react";
import { motion } from "framer-motion";

const CareerPage = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <div className="container mx-auto px-4 py-8 md:py-14 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 font-display">Karir</h1>
            <p className="text-muted-foreground mb-8">Bergabunglah dengan tim PT Zen Multimedia Indonesia.</p>

            <div className="bg-card rounded-2xl border border-border p-8 md:p-12 shadow-[var(--shadow-card)] text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Belum Ada Lowongan</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                Saat ini kami belum membuka lowongan kerja. Namun, kamu bisa mengirimkan CV untuk kami simpan jika ada posisi yang cocok di masa depan.
              </p>
              <a href="mailto:career@ditiketin.com" className="inline-flex items-center px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all">
                Kirim CV ke career@ditiketin.com
              </a>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default CareerPage;
