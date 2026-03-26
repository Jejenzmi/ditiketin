import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  { step: "1", title: "Daftar sebagai Merchant", desc: "Buat akun merchant gratis dengan melengkapi data perusahaan dan dokumen yang diperlukan (KTP, NPWP)." },
  { step: "2", title: "Tunggu Verifikasi", desc: "Tim kami akan memverifikasi data kamu dalam 1-3 hari kerja. Kamu akan mendapat notifikasi via email." },
  { step: "3", title: "Buat Event", desc: "Setelah disetujui, masuk ke Dashboard dan buat event pertamamu. Isi detail event, kategori tiket, harga, dan kuota." },
  { step: "4", title: "Publish & Promosikan", desc: "Setelah event dipublikasikan, bagikan link event ke calon pembeli melalui media sosial dan channel marketing kamu." },
  { step: "5", title: "Kelola & Pantau", desc: "Gunakan dashboard untuk memantau penjualan, cek-in peserta dengan QR scanner, dan lihat analytics real-time." },
  { step: "6", title: "Terima Pembayaran", desc: "Dana dari penjualan tiket akan ditransfer ke rekening kamu sesuai jadwal settlement yang ditentukan." },
];

const GuidePage = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <div className="container mx-auto px-4 py-8 md:py-14 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 font-display">Panduan Event Organizer</h1>
            <p className="text-muted-foreground mb-8">Langkah-langkah mudah untuk mulai menjual tiket di Ditiketin.</p>

            <div className="space-y-4">
              {steps.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="flex gap-4 bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-card)]"
                >
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 bg-secondary rounded-2xl p-6 md:p-8 text-center">
              <h2 className="text-lg font-bold text-white mb-2">Siap Memulai?</h2>
              <p className="text-white/60 text-sm mb-4">Daftar sekarang dan mulai jual tiket event kamu.</p>
              <Link to="/merchant/register" className="inline-flex items-center px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all">
                Daftar Merchant — Gratis
              </Link>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default GuidePage;
