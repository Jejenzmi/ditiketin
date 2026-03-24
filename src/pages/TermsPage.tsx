import PageTransition from "@/components/PageTransition";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const TermsPage = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2 font-display">Syarat & Ketentuan</h1>
          <p className="text-sm text-muted-foreground mb-8">Terakhir diperbarui: 24 Maret 2026</p>

          <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 text-foreground/80">
            <section>
              <h2 className="text-lg font-semibold text-foreground">1. Ketentuan Umum</h2>
              <p>Dengan mengakses dan menggunakan platform Ditiketin, Anda menyetujui untuk terikat oleh syarat dan ketentuan ini. Jika Anda tidak setuju dengan ketentuan ini, mohon untuk tidak menggunakan layanan kami.</p>
              <p>Ditiketin adalah platform penjualan tiket event dan atraksi yang menghubungkan penyelenggara event (merchant) dengan pembeli tiket di Indonesia.</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">2. Akun Pengguna</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Anda wajib memberikan informasi yang akurat dan terkini saat mendaftar</li>
                <li>Anda bertanggung jawab atas keamanan akun dan kata sandi Anda</li>
                <li>Satu akun hanya boleh digunakan oleh satu individu</li>
                <li>Kami berhak menangguhkan atau menutup akun yang melanggar ketentuan</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">3. Pembelian Tiket</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Semua harga tiket ditampilkan dalam Rupiah (IDR) dan sudah termasuk pajak yang berlaku</li>
                <li>Platform fee akan ditambahkan pada setiap transaksi sesuai ketentuan yang berlaku</li>
                <li>Pembayaran harus diselesaikan sebelum batas waktu yang ditentukan atau pesanan akan otomatis dibatalkan</li>
                <li>Tiket yang sudah dibeli tidak dapat dipindahtangankan kecuali diizinkan oleh penyelenggara</li>
                <li>E-ticket akan dikirimkan setelah pembayaran berhasil dikonfirmasi</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">4. Kebijakan Pengembalian Dana</h2>
              <p>Pengembalian dana (refund) hanya dapat dilakukan dalam kondisi berikut:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Event dibatalkan oleh penyelenggara</li>
                <li>Perubahan signifikan pada jadwal atau lokasi event yang tidak dapat diterima oleh pembeli</li>
                <li>Kesalahan teknis dari platform yang menyebabkan duplikasi pembayaran</li>
              </ul>
              <p>Proses refund akan memakan waktu 7-14 hari kerja setelah persetujuan. Biaya platform fee tidak dapat dikembalikan.</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">5. Ketentuan Merchant</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Merchant wajib menyediakan informasi event yang akurat dan tidak menyesatkan</li>
                <li>Merchant bertanggung jawab penuh atas pelaksanaan event yang diselenggarakan</li>
                <li>Merchant wajib memiliki dokumen identitas dan legalitas usaha yang valid</li>
                <li>Platform fee akan dikenakan pada setiap transaksi sesuai kesepakatan</li>
                <li>Pencairan dana dilakukan sesuai jadwal yang telah ditentukan</li>
                <li>Ditiketin berhak menolak atau menangguhkan akun merchant yang melanggar ketentuan</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">6. Larangan</h2>
              <p>Pengguna dilarang untuk:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Menjual kembali tiket (scalping) tanpa izin dari penyelenggara</li>
                <li>Menggunakan bot atau alat otomatis untuk membeli tiket</li>
                <li>Membuat akun palsu atau menggunakan identitas orang lain</li>
                <li>Mengunggah konten yang melanggar hukum, menyinggung, atau mengandung SARA</li>
                <li>Melakukan tindakan yang dapat merusak atau mengganggu layanan platform</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">7. Hak Kekayaan Intelektual</h2>
              <p>Seluruh konten platform Ditiketin, termasuk logo, desain, teks, dan perangkat lunak, dilindungi oleh hak cipta dan hak kekayaan intelektual lainnya. Pengguna tidak diperkenankan menyalin, memodifikasi, atau mendistribusikan konten platform tanpa izin tertulis.</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">8. Batasan Tanggung Jawab</h2>
              <p>Ditiketin bertindak sebagai platform perantara dan tidak bertanggung jawab atas:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Pembatalan atau perubahan event oleh penyelenggara</li>
                <li>Kualitas atau keamanan event yang diselenggarakan</li>
                <li>Kerugian tidak langsung yang timbul dari penggunaan platform</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">9. Penyelesaian Sengketa</h2>
              <p>Setiap sengketa yang timbul sehubungan dengan penggunaan platform akan diselesaikan secara musyawarah. Jika tidak tercapai kesepakatan, sengketa akan diselesaikan melalui jalur hukum yang berlaku di Indonesia.</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">10. Perubahan Ketentuan</h2>
              <p>Ditiketin berhak mengubah syarat dan ketentuan ini kapan saja. Perubahan akan berlaku efektif setelah dipublikasikan di platform. Pengguna disarankan untuk memeriksa halaman ini secara berkala.</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">11. Hubungi Kami</h2>
              <p>Untuk pertanyaan terkait syarat dan ketentuan ini, hubungi kami di <span className="text-primary font-medium">support@ditiketin.com</span>.</p>
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default TermsPage;
