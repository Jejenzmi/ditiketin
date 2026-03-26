import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { motion } from "framer-motion";

const posts = [
  { title: "Tips Membeli Tiket Event Online dengan Aman", date: "20 Maret 2026", excerpt: "Pelajari cara membeli tiket secara online tanpa khawatir penipuan. Dari verifikasi platform hingga metode pembayaran yang aman.", category: "Tips" },
  { title: "5 Festival Musik Terbaik di Indonesia 2026", date: "15 Maret 2026", excerpt: "Indonesia dikenal dengan festival musiknya yang meriah. Berikut daftar 5 festival yang wajib kamu hadiri tahun ini.", category: "Event" },
  { title: "Panduan Lengkap Menjadi Event Organizer Sukses", date: "10 Maret 2026", excerpt: "Dari perencanaan hingga eksekusi, pelajari langkah-langkah penting untuk menyelenggarakan event yang sukses.", category: "Merchant" },
  { title: "Keuntungan Menggunakan Platform Tiket Digital", date: "5 Maret 2026", excerpt: "Mengapa tiket digital lebih praktis dan aman dibandingkan tiket fisik? Simak penjelasan lengkapnya.", category: "Edukasi" },
];

const BlogPage = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <div className="container mx-auto px-4 py-8 md:py-14 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 font-display">Blog</h1>
            <p className="text-muted-foreground mb-8">Artikel, tips, dan berita terbaru seputar event dan ticketing.</p>

            <div className="grid md:grid-cols-2 gap-4">
              {posts.map((post, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-2xl border border-border p-5 md:p-6 shadow-[var(--shadow-card)] hover:border-primary/30 transition-colors"
                >
                  <span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{post.category}</span>
                  <h3 className="font-semibold text-foreground mt-2 mb-1.5">{post.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">{post.excerpt}</p>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" /> {post.date}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">Artikel baru akan terus diperbarui. Nantikan!</p>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default BlogPage;
