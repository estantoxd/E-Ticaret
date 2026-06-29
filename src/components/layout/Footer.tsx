import React from "react";
import Link from "next/link";
import { ShieldCheck, Truck, RefreshCw, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full border-t border-zinc-100 bg-zinc-50/50 mt-auto">
      {/* Güvenlik ve Teslimat Avantajları Barı */}
      <div className="border-b border-zinc-100 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="flex items-center gap-4 rounded-xl border border-zinc-100 p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-zinc-900">Hızlı & Ücretsiz Kargo</h4>
                <p className="text-xs text-zinc-500">1000 TL üzeri alışverişlerinizde kargo bedava</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-zinc-100 p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-zinc-900">%100 Güvenli Ödeme</h4>
                <p className="text-xs text-zinc-500">İyzico 256-bit SSL korumalı ödeme altyapısı</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-zinc-100 p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <RefreshCw className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-zinc-900">Kolay İade Garantisi</h4>
                <p className="text-xs text-zinc-500">14 gün içinde koşulsuz şartsız kolay iade</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ana Footer Alanı */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Hakkımızda / Logo */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center">
              <span className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
                NOVA
              </span>
              <span className="text-xl font-light tracking-tight text-zinc-900 ml-1">
                Shop
              </span>
            </Link>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Küçük işletmelerin dijitalleşmesine ve büyümesine katkıda bulunan, modern alışveriş deneyimi sunan yeni nesil e-ticaret platformu.
            </p>
          </div>

          {/* Hızlı Linkler */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 tracking-wider uppercase mb-4">Hızlı Menü</h3>
            <ul className="space-y-2 text-sm text-zinc-500">
              <li>
                <Link href="/urunler" className="hover:text-indigo-600 transition-colors">
                  Tüm Ürünler
                </Link>
              </li>
              <li>
                <Link href="/sepet" className="hover:text-indigo-600 transition-colors">
                  Sepetim
                </Link>
              </li>
              <li>
                <Link href="/siparislerim" className="hover:text-indigo-600 transition-colors">
                  Siparişlerim
                </Link>
              </li>
            </ul>
          </div>

          {/* Kategoriler */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 tracking-wider uppercase mb-4">Popüler Kategoriler</h3>
            <ul className="space-y-2 text-sm text-zinc-500">
              <li>
                <Link href="/urunler?category=elektronik" className="hover:text-indigo-600 transition-colors">
                  Elektronik
                </Link>
              </li>
              <li>
                <Link href="/urunler?category=giyim" className="hover:text-indigo-600 transition-colors">
                  Giyim
                </Link>
              </li>
              <li>
                <Link href="/urunler?category=ev-yasam" className="hover:text-indigo-600 transition-colors">
                  Ev & Yaşam
                </Link>
              </li>
              <li>
                <Link href="/urunler?category=spor" className="hover:text-indigo-600 transition-colors">
                  Spor & Outdoor
                </Link>
              </li>
            </ul>
          </div>

          {/* İletişim */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 tracking-wider uppercase mb-4">İletişim Bilgileri</h3>
            <ul className="space-y-3 text-sm text-zinc-500">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
                <span>Atatürk Bulvarı No: 123 Kadıköy, İstanbul</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                <span>+90 (216) 123 45 67</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                <span>destek@novashop.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Alt Bilgi */}
        <div className="border-t border-zinc-100 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-400">&copy; {new Date().getFullYear()} NOVA Shop. Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-zinc-400">Powered by İyzico</span>
            <div className="h-5 w-24 bg-[url('/images/iyzico_logo.svg')] bg-contain bg-no-repeat bg-center opacity-60"></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
