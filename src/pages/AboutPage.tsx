import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Building2, Users, Target, Heart } from "lucide-react";
import { motion } from "framer-motion";

const AboutPage = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <div className="container mx-auto px-4 py-8 md:py-14 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 font-display">Tentang Kami</h1>
            <p className="text-muted-foreground mb-8">PT Zen Multimedia Indonesia</p>

            <div className="grid md:grid-cols-2 gap-6 mb-10">
              {[
                { icon: Building2, title: "Siapa Kami", desc: "PT Zen Multimedia Indonesia adalah perusahaan teknologi yang mengembangkan Ditiketin — platform tiket event dan atraksi terpercaya di Indonesia. Kami berkomitmen menghadirkan pengalaman pembelian tiket yang mudah, aman, dan cepat." },
                { icon: Target, title: "Misi Kami", desc: "Mempermudah akses masyarakat Indonesia terhadap berbagai event dan atraksi wisata melalui teknologi digital, sekaligus membantu para penyelenggara event mengelola penjualan tiket secara efisien." },
                { icon: Users, title: "Tim Kami", desc: "Ditiketin dikembangkan oleh tim profesional yang berpengalaman di bidang teknologi, event management, dan digital marketing. Kami terus berinovasi untuk memberikan layanan terbaik." },
                { icon: Heart, title: "Nilai Kami", desc: "Kepercayaan, inovasi, dan kepuasan pengguna adalah inti dari setiap keputusan yang kami ambil. Kami percaya bahwa setiap orang berhak menikmati event impian mereka dengan mudah." },
              ].map((item, i) => (
                <div key={i} className="bg-card rounded-2xl border border-border p-6 shadow-[var(--shadow-card)]">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-3">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-card rounded-2xl border border-border p-6 md:p-8 shadow-[var(--shadow-card)]">
              <h2 className="text-lg font-bold text-foreground mb-3">Hubungi Kami</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p><strong className="text-foreground">PT Zen Multimedia Indonesia</strong></p>
                <p>Email: support@ditiketin.com</p>
                <p>Website: ditiketin.com</p>
              </div>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default AboutPage;
