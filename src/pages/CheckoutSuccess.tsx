import { Link, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckCircle } from "lucide-react";
import { formatPrice } from "@/lib/events";

interface SuccessState {
  orderNumber: string;
  eventTitle: string;
  grandTotal: number;
  items: { categoryName: string; quantity: number; price: number }[];
}

const CheckoutSuccess = () => {
  const location = useLocation();
  const state = location.state as SuccessState | null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12 flex items-center justify-center">
        <div className="max-w-md w-full text-center">
          <div className="bg-card rounded-xl border border-border p-8">
            <CheckCircle className="w-16 h-16 text-available mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Pembayaran Berhasil!</h1>
            <p className="text-sm text-muted-foreground mb-6">Tiket kamu sudah siap</p>

            {state && (
              <div className="bg-muted/50 rounded-lg p-4 text-left mb-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">No. Pesanan</span>
                  <span className="font-mono font-semibold text-foreground">{state.orderNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Event</span>
                  <span className="font-medium text-foreground text-right max-w-[180px] truncate">{state.eventTitle}</span>
                </div>
                {state.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.categoryName} x{item.quantity}</span>
                    <span className="text-foreground">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-2 flex justify-between font-bold text-sm">
                  <span className="text-foreground">Total</span>
                  <span className="text-price">{formatPrice(state.grandTotal)}</span>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Link to="/profile" className="block w-full px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                Lihat Tiket Saya
              </Link>
              <Link to="/" className="block w-full px-5 py-2.5 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-muted transition-colors">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CheckoutSuccess;
