import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const plans = [
  {
    name: "Gratis",
    price: "Rp 0",
    desc: "Untuk event kecil dan personal",
    features: ["Buat hingga 3 event", "Tiket gratis (tanpa biaya)", "Dashboard dasar", "Laporan penjualan", "QR check-in"],
    cta: "Mulai Gratis",
    highlight: false,
  },
  {
    name: "Pro",
    price: "3%",
    desc: "Per tiket terjual — tanpa biaya bulanan",
    features: ["Event unlimited", "Tiket berbayar", "Dashboard lengkap", "Analytics lanjutan", "QR check-in", "Gate keeper management", "Email notifikasi", "Prioritas support"],
    cta: "Daftar Sekarang",
    highlight: true,
  },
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
            <p className="text-muted-foreground max-w-md mx-auto">Transparan dan sederhana. Tidak ada biaya tersembunyi.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {plans.map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`relative bg-card rounded-2xl border p-6 md:p-8 shadow-[var(--shadow-card)] ${plan.highlight ? "border-primary ring-1 ring-primary/20" : "border-border"}`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 text-[10px] font-semibold text-primary-foreground bg-primary px-3 py-1 rounded-full">
                    <Sparkles className="w-3 h-3" /> Populer
                  </span>
                )}
                <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                <div className="mt-2 mb-1">
                  <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                  {plan.highlight && <span className="text-sm text-muted-foreground ml-1">/ tiket terjual</span>}
                </div>
                <p className="text-sm text-muted-foreground mb-5">{plan.desc}</p>
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-foreground">
                      <Check className="w-4 h-4 text-primary shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/merchant/register"
                  className={`block text-center px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${plan.highlight ? "bg-primary text-primary-foreground hover:opacity-90" : "bg-muted text-foreground hover:bg-muted/80"}`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground">Punya pertanyaan? <Link to="/contact" className="text-primary hover:underline">Hubungi kami</Link></p>
          </div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default PricingPage;
