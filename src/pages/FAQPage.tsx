import PageTransition from "@/components/PageTransition";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const faqData = [
  {
    category: "Umum",
    items: [
      { q: "Apa itu Ditiketin?", a: "Ditiketin adalah platform penjualan tiket event dan atraksi terpercaya di Indonesia. Kami menghubungkan penyelenggara event (merchant) dengan pembeli tiket secara mudah, aman, dan cepat." },
      { q: "Apakah Ditiketin gratis?", a: "Mendaftar sebagai pengguna dan merchant sepenuhnya gratis. Platform fee hanya dikenakan pada setiap transaksi pembelian tiket yang berhasil." },
      { q: "Bagaimana cara menghubungi tim Ditiketin?", a: "Anda bisa menghubungi kami melalui email di support@ditiketin.com atau melalui WhatsApp yang tertera di halaman Hubungi Kami." },
    ],
  },
  {
    category: "Pembelian Tiket",
    items: [
      { q: "Bagaimana cara membeli tiket?", a: "Pilih event yang ingin Anda hadiri, pilih kategori tiket, isi data pembeli, dan lakukan pembayaran. E-ticket akan dikirimkan setelah pembayaran berhasil dikonfirmasi." },
      { q: "Metode pembayaran apa saja yang tersedia?", a: "Kami mendukung berbagai metode pembayaran melalui Flip, termasuk transfer bank, e-wallet, dan QRIS." },
      { q: "Berapa lama batas waktu pembayaran?", a: "Batas waktu pembayaran adalah sesuai yang ditentukan oleh sistem. Jika melewati batas waktu, pesanan akan otomatis dibatalkan." },
      { q: "Apakah tiket bisa di-refund?", a: "Refund hanya bisa dilakukan jika event dibatalkan oleh penyelenggara atau terjadi kesalahan teknis. Biaya platform fee tidak dapat dikembalikan. Proses refund memakan waktu 7-14 hari kerja." },
      { q: "Bagaimana cara check-in di event?", a: "Tunjukkan QR code pada e-ticket Anda kepada petugas (Gate Keeper) di lokasi event. Petugas akan scan QR code untuk verifikasi tiket Anda." },
    ],
  },
  {
    category: "Merchant / Penyelenggara",
    items: [
      { q: "Bagaimana cara mendaftar sebagai merchant?", a: "Klik 'Daftar Merchant' di halaman utama, isi data PIC dan perusahaan, upload dokumen KTP (wajib) dan NPWP (opsional), lalu buat password. Tim kami akan mereview pendaftaran dalam 1-3 hari kerja." },
      { q: "Dokumen apa saja yang diperlukan?", a: "Dokumen wajib: KTP penanggung jawab (PIC). Dokumen opsional: NPWP perusahaan/perorangan. Format yang diterima: JPG, PNG, atau PDF dengan ukuran maksimal 5MB." },
      { q: "Bagaimana cara mengecek status pendaftaran?", a: "Anda bisa mengecek status pendaftaran di halaman Cek Status Merchant (/merchant/status) menggunakan email yang didaftarkan, atau login ke dashboard jika sudah disetujui." },
      { q: "Apa yang terjadi jika pendaftaran ditolak?", a: "Anda akan menerima notifikasi WhatsApp beserta alasan penolakan. Anda bisa mengajukan ulang pendaftaran dengan memperbaiki data yang diminta melalui halaman Status Pendaftaran di dashboard." },
      { q: "Berapa platform fee yang dikenakan?", a: "Platform fee default adalah 3% dari harga tiket. Fee ini bisa disesuaikan berdasarkan kesepakatan dengan tim Ditiketin dan memerlukan persetujuan superadmin." },
      { q: "Bagaimana cara membuat event?", a: "Setelah login ke dashboard merchant, klik 'Buat Event', isi informasi event (nama, tanggal, lokasi, deskripsi), tambahkan kategori tiket beserta harga dan kuota, lalu publish event Anda." },
      { q: "Apa itu Gate Keeper?", a: "Gate Keeper adalah staf yang Anda tunjuk untuk melakukan scan tiket (check-in) di lokasi event. Anda bisa menambahkan Gate Keeper melalui menu Gate Keeper di dashboard." },
    ],
  },
  {
    category: "Keamanan & Privasi",
    items: [
      { q: "Apakah data saya aman?", a: "Ya, kami menggunakan enkripsi standar industri untuk melindungi data Anda. Kami tidak pernah menjual data pribadi ke pihak ketiga." },
      { q: "Bagaimana cara mengubah password?", a: "Klik 'Lupa Password' di halaman login, masukkan email Anda, dan ikuti instruksi yang dikirimkan untuk mereset password." },
      { q: "Apakah tiket saya bisa digunakan orang lain?", a: "Tiket terikat pada data pembeli. Penggunaan oleh pihak lain tergantung kebijakan masing-masing penyelenggara event." },
    ],
  },
];

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  const toggle = (key: string) => {
    setOpenIndex(openIndex === key ? null : key);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2 font-display">Pertanyaan yang Sering Diajukan</h1>
          <p className="text-sm text-muted-foreground mb-8">Temukan jawaban untuk pertanyaan umum tentang Ditiketin</p>

          <div className="space-y-8">
            {faqData.map((section) => (
              <div key={section.category}>
                <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-gradient-to-b from-primary to-accent" />
                  {section.category}
                </h2>
                <div className="space-y-2">
                  {section.items.map((item, i) => {
                    const key = `${section.category}-${i}`;
                    const isOpen = openIndex === key;
                    return (
                      <div key={key} className="bg-card rounded-xl border border-border overflow-hidden shadow-[var(--shadow-card)]">
                        <button
                          onClick={() => toggle(key)}
                          className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-muted/30 transition-colors"
                        >
                          <span className="text-sm font-medium text-foreground pr-4">{item.q}</span>
                          <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
                                {item.a}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 p-6 bg-card rounded-2xl border border-border text-center shadow-[var(--shadow-card)]">
            <p className="text-foreground font-semibold mb-1">Masih punya pertanyaan?</p>
            <p className="text-sm text-muted-foreground mb-4">Tim kami siap membantu Anda</p>
            <a href="mailto:support@ditiketin.com" className="inline-flex items-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-md shadow-primary/20">
              Hubungi Kami
            </a>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default FAQPage;
