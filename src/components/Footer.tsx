import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import logoImg from "@/assets/logo-ditiketin.png";

const Footer = () => {
  return (
    <footer className="bg-navbar text-navbar-foreground">
      <div className="container mx-auto px-4 py-10 md:py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center mb-4">
              <span className="text-navbar-foreground text-xl font-bold tracking-tight">Di</span>
              <span className="bg-primary text-primary-foreground text-xl font-bold px-2 py-0.5 rounded-lg ml-0.5">tiketin</span>
            </div>
            <p className="text-sm text-navbar-foreground/60 leading-relaxed max-w-xs">
              Platform tiket event dan atraksi terpercaya di Indonesia. Beli tiket mudah, aman, dan cepat.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Perusahaan</h4>
            <ul className="space-y-2.5 text-sm text-navbar-foreground/60">
              <li><Link to="/" className="hover:text-primary transition-colors">Tentang Kami</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Karir</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Bantuan</h4>
            <ul className="space-y-2.5 text-sm text-navbar-foreground/60">
              <li><Link to="/" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Hubungi Kami</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Syarat & Ketentuan</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm">Event Organizer</h4>
            <ul className="space-y-2.5 text-sm text-navbar-foreground/60">
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">Buat Event</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Harga</Link></li>
              <li><Link to="/" className="hover:text-primary transition-colors">Panduan EO</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navbar-foreground/10 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-navbar-foreground/40">&copy; 2026 Ditiketin. Semua hak dilindungi.</p>
          <div className="flex gap-4 text-xs text-navbar-foreground/40">
            <Link to="/" className="hover:text-navbar-foreground/60 transition-colors">Kebijakan Privasi</Link>
            <Link to="/" className="hover:text-navbar-foreground/60 transition-colors">Syarat Penggunaan</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
