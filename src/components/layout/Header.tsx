"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { ShoppingBag, User, Search, Menu, X, LogOut, Settings, ClipboardList } from "lucide-react";
import { useCartStore } from "@/store/cart";

// Header Bileşeni - Modern & Premium Navigasyon
export default function Header() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const cartItemsCount = useCartStore((state) => state.getTotalItems());

  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);

  // Kategorileri yükle
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success && resData.data) {
          setCategories(resData.data);
        }
      })
      .catch((err) => console.error("Kategoriler yuklenemedi:", err));
  }, []);

  // URL'deki aramayı input'a yansıt
  useEffect(() => {
    const q = searchParams.get("search");
    if (q) setSearchQuery(q);
  }, [searchParams]);

  // Arama formunu gönder
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/urunler?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/urunler");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          
          {/* Mobil Menü Butonu */}
          <div className="flex lg:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center">
              <span className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
                NOVA
              </span>
              <span className="text-xl font-light tracking-tight text-zinc-900 ml-1">
                Shop
              </span>
            </Link>
          </div>

          {/* Arama Barı (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder="Ürün, kategori veya marka ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-2 pl-4 pr-10 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 hover:text-indigo-600 transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Sağ Alan - Sepet & Kullanıcı & Admin */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Kategoriler (Kısa Linkler - Desktop) */}
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-600 mr-2">
              <Link href="/urunler" className="hover:text-indigo-600 transition-colors">
                Tüm Ürünler
              </Link>
              {categories.slice(0, 3).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/urunler?category=${cat.slug}`}
                  className="hover:text-indigo-600 transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </nav>

            {/* Sepet Butonu */}
            <Link
              href="/sepet"
              className="relative inline-flex items-center justify-center rounded-full p-2 text-zinc-600 hover:bg-zinc-50 hover:text-indigo-600 transition-all"
            >
              <ShoppingBag className="h-6 w-6" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-white">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* Kullanıcı Giriş & Profil Butonu */}
            <div className="relative">
              {status === "authenticated" ? (
                <>
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="inline-flex items-center gap-2 rounded-full p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-indigo-600 transition-all focus:outline-none"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700 text-sm border border-indigo-100">
                      {session.user.name ? session.user.name[0].toUpperCase() : <User className="h-4 w-4" />}
                    </div>
                    <span className="hidden sm:inline text-sm font-medium text-zinc-700">
                      {session.user.name.split(" ")[0]}
                    </span>
                  </button>

                  {/* Kullanıcı Dropdown Menüsü */}
                  {isUserDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-zinc-100 bg-white p-2 shadow-lg ring-1 ring-black/5 focus:outline-none z-50">
                      <div className="px-3 py-2 border-b border-zinc-50">
                        <p className="text-xs text-zinc-400">Giriş yapıldı</p>
                        <p className="truncate text-sm font-semibold text-zinc-800">{session.user.email}</p>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/siparislerim"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-indigo-600 transition-colors"
                        >
                          <ClipboardList className="h-4 w-4" />
                          Siparişlerim
                        </Link>

                        {session.user.role === "ADMIN" && (
                          <Link
                            href="/admin"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-amber-700 hover:bg-amber-50 transition-colors"
                          >
                            <Settings className="h-4 w-4" />
                            Yönetici Paneli
                          </Link>
                        )}

                        <button
                          onClick={() => {
                            setIsUserDropdownOpen(false);
                            signOut({ callbackUrl: "/" });
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          Çıkış Yap
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/giris"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 transition-all active:scale-95"
                >
                  <User className="h-4 w-4" />
                  <span>Giriş Yap</span>
                </Link>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Mobil Menü Paneli */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-100 bg-white px-4 py-4 space-y-4 shadow-inner">
          {/* Mobil Arama Barı */}
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Ürün veya kategori ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-2.5 pl-4 pr-10 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all"
            />
            <button
              type="submit"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 hover:text-indigo-600"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Menü Linkleri */}
          <nav className="flex flex-col gap-3 font-medium text-zinc-700">
            <Link
              href="/urunler"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-zinc-50 hover:text-indigo-600 transition-colors"
            >
              Tüm Ürünler
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/urunler?category=${cat.slug}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-zinc-50 hover:text-indigo-600 transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
