import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShoppingBag, Award, Sparkles, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ui/ProductCard";

// Ana Sayfa Bileşeni (Server Component)
export default async function HomePage() {
  const [categories, rawProducts] = await Promise.all([
    prisma.category.findMany({ take: 4 }),
    prisma.product.findMany({
      where: { isActive: true },
      take: 8,
      include: {
        category: {
          select: { name: true },
        },
      },
    }),
  ]).catch(() => [[], []]) as [any[], any[]]; // Hata durumunda boş dizi dönsün

  const products = rawProducts.map((p) => {
    let images: string[] = [];
    try {
      images = JSON.parse(p.imagesJson);
    } catch {
      images = [];
    }
    return {
      ...p,
      images,
    };
  });

  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden bg-zinc-950 py-20 text-white lg:py-32">
        {/* Arkaplan Efekti */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent_40%)]"></div>
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl"></div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
            
            {/* Sol - Metin Alanı */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                <span>Yaz İndirimi Başladı! %30'a Varan İndirimler</span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Aradığınız Her Şey
                <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400">
                  Nova Kalitesiyle
                </span>
              </h1>
              <p className="mx-auto max-w-lg text-base text-zinc-400 lg:mx-0 lg:text-lg">
                Küçük işletmeleri destekleyen, modern, şık ve güvenli online alışverişin yeni adresi. Keşfetmeye şimdi başlayın.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <Link
                  href="/urunler"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-100 transition-all shadow-lg shadow-white/5 active:scale-95"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Alışverişe Başla
                </Link>
                <Link
                  href="#kategoriler"
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-6 py-3 text-sm font-semibold text-zinc-300 hover:bg-zinc-900 hover:text-white transition-all active:scale-95"
                >
                  Kategoriler
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Sağ - Hero Görsel / Tasarım */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="aspect-[4/3] rounded-3xl bg-gradient-to-tr from-violet-600 to-indigo-600 p-1 shadow-2xl">
                <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-zinc-900">
                  <Image
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=800&auto=format&fit=crop"
                    alt="Nova Alışveriş"
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Trend Ürün</p>
                    <h3 className="text-lg font-bold mt-1 text-white">Stilinizi ve Teknolojinizi Bir Üst Seviyeye Taşıyın</h3>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Kategoriler */}
      <section id="kategoriler" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-zinc-100 pb-5 sm:flex-row">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Kategorileri Keşfet</h2>
            <p className="text-sm text-zinc-500 mt-1">İhtiyacınıza uygun ürün gruplarını inceleyin</p>
          </div>
          <Link
            href="/urunler"
            className="group flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            Tüm Kategoriler
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mt-8">
          {categories.length > 0 ? (
            categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/urunler?category=${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl bg-zinc-100 aspect-square block shadow-sm border border-zinc-200/50"
              >
                <Image
                  src={cat.image || "https://images.unsplash.com/photo-1479064555552-3ef4979f8908?q=80&w=400&auto=format&fit=crop"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-base font-bold text-white leading-tight">{cat.name}</h3>
                  <p className="text-xs text-zinc-300 mt-1 line-clamp-1 group-hover:text-white transition-colors">
                    {cat.description || "Ürünleri incele"}
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-zinc-500">
              Henüz kategori bulunmuyor.
            </div>
          )}
        </div>
      </section>

      {/* 3. Öne Çıkan / Son Eklenen Ürünler */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-zinc-100 pb-5 sm:flex-row">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900">En Yeniler & Öne Çıkanlar</h2>
            <p className="text-sm text-zinc-500 mt-1">Sizin için seçtiğimiz en yeni ve popüler ürünler</p>
          </div>
          <Link
            href="/urunler"
            className="group flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            Tüm Ürünleri Gör
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 mt-8">
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-zinc-500">
              Henüz ürün bulunmuyor.
            </div>
          )}
        </div>
      </section>

      {/* 4. Tanıtım & Güven Kartları */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-zinc-950 p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.1),transparent_35%)]"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 text-center md:text-left">
            <div className="space-y-3">
              <div className="mx-auto md:mx-0 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">Özgün & Kaliteli Seçki</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Tüm ürünlerimiz butik üreticilerden ve güvenilir markalardan özenle seçilerek kalite kontrolünden geçer.
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="mx-auto md:mx-0 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">Sürdürülebilir Ticaret</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Yerel üretimi ve küçük işletmeleri destekliyoruz. Her alışverişinizle yerel ekonomiye can veriyorsunuz.
              </p>
            </div>

            <div className="space-y-3">
              <div className="mx-auto md:mx-0 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">Sorunsuz Deneyim</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Kullanıcı dostu arayüzümüz, güvenli ödeme sistemimiz ve hızlı müşteri desteğimizle hep yanınızdayız.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
