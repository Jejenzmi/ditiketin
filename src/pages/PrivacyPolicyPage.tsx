import PageTransition from "@/components/PageTransition";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const PrivacyPolicyPage = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2 font-display">Kebijakan Privasi</h1>
          <p className="text-sm text-muted-foreground mb-8">Terakhir diperbarui: 24 Maret 2026</p>

          <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 text-foreground/80">
            <section>
              <h2 className="text-lg font-semibold text-foreground">1. Informasi yang Kami Kumpulkan</h2>
              <p>Kami mengumpulkan informasi yang Anda berikan secara langsung saat menggunakan layanan Ditiketin, termasuk:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Nama lengkap, alamat email, dan nomor telepon saat mendaftar akun</li>
                <li>Informasi pembayaran saat melakukan pembelian tiket</li>
                <li>Data perusahaan dan dokumen identitas untuk pendaftaran merchant</li>
                <li>Informasi yang Anda berikan saat menghubungi tim dukungan kami</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">2. Penggunaan Informasi</h2>
              <p>Informasi yang kami kumpulkan digunakan untuk:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Memproses dan mengelola pembelian tiket Anda</li>
                <li>Mengirimkan konfirmasi pesanan dan tiket elektronik</li>
                <li>Mengirimkan notifikasi terkait event melalui WhatsApp</li>
                <li>Memverifikasi identitas merchant dan penyelenggara event</li>
                <li>Meningkatkan kualitas layanan dan pengalaman pengguna</li>
                <li>Mencegah penipuan dan menjaga keamanan platform</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">3. Penyimpanan dan Keamanan Data</h2>
              <p>Kami menyimpan data Anda di server yang aman dengan enkripsi standar industri. Data pribadi Anda dilindungi dengan langkah-langkah keamanan teknis dan organisasi yang sesuai, termasuk:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Enkripsi data saat transit dan penyimpanan</li>
                <li>Kontrol akses berbasis peran (Role-Based Access Control)</li>
                <li>Pemantauan keamanan secara berkala</li>
                <li>Backup data secara rutin</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">4. Berbagi Informasi</h2>
              <p>Kami tidak menjual data pribadi Anda kepada pihak ketiga. Kami hanya membagikan informasi Anda dalam situasi berikut:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Kepada penyelenggara event untuk tujuan verifikasi tiket dan check-in</li>
                <li>Kepada penyedia layanan pembayaran untuk memproses transaksi</li>
                <li>Jika diwajibkan oleh hukum atau peraturan yang berlaku</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">5. Hak Pengguna</h2>
              <p>Anda memiliki hak untuk:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Mengakses dan memperbarui data pribadi Anda</li>
                <li>Meminta penghapusan akun dan data pribadi Anda</li>
                <li>Menolak penggunaan data untuk keperluan pemasaran</li>
                <li>Meminta salinan data pribadi Anda</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">6. Cookie dan Teknologi Pelacakan</h2>
              <p>Kami menggunakan cookie dan teknologi serupa untuk meningkatkan pengalaman pengguna, menganalisis penggunaan situs, dan menyimpan preferensi Anda. Anda dapat mengelola pengaturan cookie melalui browser Anda.</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">7. Perubahan Kebijakan</h2>
              <p>Kami dapat memperbarui kebijakan privasi ini dari waktu ke waktu. Perubahan akan diumumkan melalui platform kami. Penggunaan berkelanjutan setelah perubahan berarti Anda menyetujui kebijakan yang diperbarui.</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-foreground">8. Hubungi Kami</h2>
              <p>Jika Anda memiliki pertanyaan tentang kebijakan privasi ini, silakan hubungi kami melalui email di <span className="text-primary font-medium">support@ditiketin.com</span> atau melalui fitur bantuan di aplikasi.</p>
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default PrivacyPolicyPage;
