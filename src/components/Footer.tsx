import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import logoImg from "@/assets/logo-ditiketin.png";
import pseBadge from "@/assets/pse-badge.jpeg";

const Footer = () => {
  return (
    <footer className="bg-navbar text-navbar-foreground">
      <div className="container mx-auto px-4 py-10 md:py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-4">
              <img src={logoImg} alt="Ditiketin" className="h-7" />
            </div>
            <p className="text-sm text-navbar-foreground/60 leading-relaxed max-w-xs">
              PT Zen Multimedia Indonesia — Platform tiket event dan atraksi terpercaya di Indonesia.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Perusahaan</h4>
            <ul className="space-y-2.5 text-sm text-navbar-foreground/60">
              <li><Link to="/about" className="hover:text-primary transition-colors">Tentang Kami</Link></li>
              <li><Link to="/career" className="hover:text-primary transition-colors">Karir</Link></li>
              <li><Link to="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Bantuan</h4>
            <ul className="space-y-2.5 text-sm text-navbar-foreground/60">
              <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Hubungi Kami</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition-colors">Syarat & Ketentuan</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Event Organizer</h4>
            <ul className="space-y-2.5 text-sm text-navbar-foreground/60">
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">Buat Event</Link></li>
              <li><Link to="/pricing" className="hover:text-primary transition-colors">Harga</Link></li>
              <li><Link to="/guide" className="hover:text-primary transition-colors">Panduan EO</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-navbar-foreground/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <img src={pseBadge} alt="Terdaftar PSE Kominfo" className="h-10 rounded-lg" />
              <div className="text-[10px] text-navbar-foreground/50 leading-tight">
                <p className="font-semibold text-navbar-foreground/70">Terdaftar PSE Komdigi</p>
                <p>001294.10/DJAI.PSE/03/2026</p>
              </div>
            </div>
            <div className="flex gap-4 text-xs text-navbar-foreground/40">
              <Link to="/privacy-policy" className="hover:text-navbar-foreground/60 transition-colors">Kebijakan Privasi</Link>
              <Link to="/terms" className="hover:text-navbar-foreground/60 transition-colors">Syarat Penggunaan</Link>
            </div>
          </div>
          <p className="text-xs text-navbar-foreground/40 text-center">&copy; 2026 PT Zen Multimedia Indonesia. Semua hak dilindungi.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
