import { Ticket } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Ticket className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold font-display text-foreground">Tiketku</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Platform tiket acara terpercaya di Indonesia. Temukan dan pesan tiket dengan mudah.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold font-display text-foreground mb-4">Perusahaan</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Tentang Kami</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Karir</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold font-display text-foreground mb-4">Bantuan</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Hubungi Kami</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Kebijakan Refund</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold font-display text-foreground mb-4">Event Organizer</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Buat Acara</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Harga</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Panduan EO</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>&copy; 2026 Tiketku. Semua hak dilindungi.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
