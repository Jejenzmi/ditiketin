import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-navbar text-navbar-foreground">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-1 mb-4">
              <span className="text-navbar-foreground text-xl font-bold">kios</span>
              <span className="bg-primary text-primary-foreground text-xl font-bold px-1.5 py-0.5 rounded">Tix</span>
            </div>
            <p className="text-sm text-navbar-foreground/70">
              Platform tiket event dan atraksi terpercaya di Indonesia.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Perusahaan</h4>
            <ul className="space-y-2 text-sm text-navbar-foreground/70">
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Tentang Kami</Link></li>
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Karir</Link></li>
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Bantuan</h4>
            <ul className="space-y-2 text-sm text-navbar-foreground/70">
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">FAQ</Link></li>
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Hubungi Kami</Link></li>
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Syarat & Ketentuan</Link></li>
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Kebijakan Privasi</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Event Organizer</h4>
            <ul className="space-y-2 text-sm text-navbar-foreground/70">
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Buat Event</Link></li>
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Harga</Link></li>
              <li><Link to="/" className="hover:text-navbar-foreground transition-colors">Panduan EO</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-navbar-foreground/10 text-center text-sm text-navbar-foreground/50">
          <p>&copy; 2026 KiosTix. Semua hak dilindungi.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
