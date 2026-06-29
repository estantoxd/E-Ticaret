"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  FolderTree,
  Store,
  LogOut,
  User,
  ShieldCheck,
} from "lucide-react";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();

  // Yükleniyor durumu
  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500" />
          <p className="text-sm text-zinc-400 font-medium">Yönetim Paneli yükleniyor...</p>
        </div>
      </div>
    );
  }

  // Yetki Kontrolü
  if (status === "unauthenticated" || session?.user?.role !== "ADMIN") {
    // Middleware koruyor ama ekstra koruma
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4 text-center">
        <div className="max-w-md space-y-4 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-8 text-white shadow-2xl backdrop-blur-md">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold">Yetkisiz Erişim</h2>
          <p className="text-sm text-zinc-400">
            Bu alana erişim yetkiniz bulunmamaktadır. Lütfen yönetici hesabı ile giriş yapın.
          </p>
          <button
            onClick={() => router.push("/giris?callbackUrl=/admin")}
            className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-100 transition-colors"
          >
            Giriş Yap
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Ürün Yönetimi", href: "/admin/urunler", icon: ShoppingBag },
    { name: "Sipariş Yönetimi", href: "/admin/siparisler", icon: ClipboardList },
    { name: "Kategori Yönetimi", href: "/admin/kategoriler", icon: FolderTree },
  ];

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      
      {/* Sol Menü: Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-zinc-900 bg-zinc-950 p-5 space-y-6">
        
        {/* Logo */}
        <div className="flex items-center gap-2 border-b border-zinc-900 pb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 font-bold text-white shadow-lg">
            N
          </div>
          <div>
            <h2 className="font-extrabold tracking-tight text-white leading-none">NOVA Admin</h2>
            <span className="text-[10px] text-zinc-500 mt-0.5 block font-medium">Yönetim Kontrol Paneli</span>
          </div>
        </div>

        {/* Menü Linkleri */}
        <nav className="flex flex-col gap-1.5 flex-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Alt Bölüm: Kullanıcı & Çıkış */}
        <div className="border-t border-zinc-900 pt-4 space-y-3">
          
          {/* Mağazaya Dön */}
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all"
          >
            <Store className="h-5 w-5 text-indigo-400" />
            Mağazayı Görüntüle
          </Link>

          {/* Profil Kartı */}
          <div className="flex items-center gap-3 rounded-2xl bg-zinc-900/40 p-3 border border-zinc-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 font-semibold text-zinc-200">
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-zinc-200">{session?.user?.name}</p>
              <p className="truncate text-[10px] text-zinc-500">Yönetici</p>
            </div>
            
            {/* Çıkış Butonu */}
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-zinc-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-zinc-900 transition-colors"
              title="Çıkış Yap"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

        </div>

      </aside>

      {/* Sağ Taraf: Ana İçerik Alanı */}
      <div className="pl-64 flex flex-col flex-1 w-full min-h-screen">
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
