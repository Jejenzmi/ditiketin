import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Briefcase, MapPin } from "lucide-react";
import { motion } from "framer-motion";

const openings = [
  { title: "Frontend Developer", type: "Full-time", location: "Remote / Jakarta", desc: "Membangun UI/UX yang responsif dan modern menggunakan React & TypeScript." },
  { title: "Backend Developer", type: "Full-time", location: "Remote / Jakarta", desc: "Mengembangkan API dan infrastruktur backend yang scalable dan aman." },
  { title: "UI/UX Designer", type: "Full-time", location: "Remote", desc: "Merancang pengalaman pengguna yang intuitif dan menarik untuk platform Ditiketin." },
  { title: "Digital Marketing Specialist", type: "Full-time", location: "Jakarta", desc: "Mengelola strategi pemasaran digital dan pertumbuhan pengguna." },
];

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
            <p className="text-muted-foreground mb-8">Bergabunglah dengan tim PT Zen Multimedia Indonesia dan bangun masa depan ticketing di Indonesia.</p>

            <div className="space-y-4">
              {openings.map((job, i) => (
                <div key={i} className="bg-card rounded-2xl border border-border p-5 md:p-6 shadow-[var(--shadow-card)] hover:border-primary/30 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg">{job.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{job.desc}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {job.type}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
                      </div>
                    </div>
                    <a href="mailto:career@ditiketin.com?subject=Lamaran: {job.title}" className="shrink-0 inline-flex items-center px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all">
                      Lamar
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-card rounded-2xl border border-border p-6 shadow-[var(--shadow-card)] text-center">
              <p className="text-muted-foreground text-sm">Tidak menemukan posisi yang cocok? Kirim CV ke <a href="mailto:career@ditiketin.com" className="text-primary hover:underline">career@ditiketin.com</a></p>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default CareerPage;
