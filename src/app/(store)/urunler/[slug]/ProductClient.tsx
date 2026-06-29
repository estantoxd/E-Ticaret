"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Heart, Shield, RotateCcw, Truck, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import ProductCard from "@/components/ui/ProductCard";

interface ProductClientProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  product: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  relatedProducts: any[];
}

export default function ProductClient({ product, relatedProducts }: ProductClientProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [activeImage, setActiveImage] = useState(product.images[0] || "/images/placeholder.jpg");
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  // İndirim hesaplama
  const discountRate = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  // Sepete ekleme işleyicisi
  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    
    // Zustand store'a ekle (quantity adedi kadar)
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "/images/placeholder.jpg",
        stock: product.stock,
        slug: product.slug,
      });
    }

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="space-y-16">
      
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
        <Link href="/" className="hover:text-zinc-950 transition-colors">Ana Sayfa</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/urunler" className="hover:text-zinc-950 transition-colors">Ürünler</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/urunler?category=${product.category.slug}`} className="hover:text-zinc-950 transition-colors">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-700 truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Ürün Detay Grid */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        
        {/* Sol Alan: Görsel Galerisi (5 Sütun) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-zinc-100 bg-white">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-center"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop";
              }}
            />
            {discountRate > 0 && (
              <span className="absolute top-4 left-4 rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                %{discountRate} İndirim
              </span>
            )}
          </div>

          {/* Küçük Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border transition-all ${
                    activeImage === img ? "border-indigo-600 ring-2 ring-indigo-50" : "border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} - ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sağ Alan: Ürün Bilgisi (7 Sütun) */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {product.category.name}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
              {product.name}
            </h1>
          </div>

          {/* Fiyat Kartı */}
          <div className="rounded-2xl bg-zinc-50 p-5 border border-zinc-100 flex items-center justify-between">
            <div>
              <p className="text-2xs text-zinc-400 font-semibold uppercase tracking-wider">Satış Fiyatı</p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-3xl font-black text-zinc-950">{formatPrice(product.price)}</span>
                {product.comparePrice && (
                  <span className="text-sm text-zinc-400 line-through">{formatPrice(product.comparePrice)}</span>
                )}
              </div>
            </div>

            {/* Stok Durumu */}
            <div className="text-right">
              <p className="text-2xs text-zinc-400 font-semibold uppercase tracking-wider">Stok Durumu</p>
              <div className="mt-1">
                {product.stock > 10 ? (
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    Stokta Var
                  </span>
                ) : product.stock > 0 ? (
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    Son {product.stock} Ürün!
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-zinc-200 px-2.5 py-1 text-xs font-semibold text-zinc-700">
                    Tükendi
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Satın Alma Alanı */}
          {product.stock > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                {/* Adet Kontrolü */}
                <div className="flex items-center rounded-xl border border-zinc-200 bg-white p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-50 active:scale-95 transition-all text-lg font-bold"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-zinc-800">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-50 active:scale-95 transition-all text-lg font-bold"
                  >
                    +
                  </button>
                </div>

                {/* Sepete Ekle Butonu */}
                <button
                  onClick={handleAddToCart}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3.5 px-6 text-sm font-bold text-white shadow-lg active:scale-98 transition-all ${
                    isAdded
                      ? "bg-emerald-600 shadow-emerald-100"
                      : "bg-indigo-600 shadow-indigo-100 hover:bg-indigo-700"
                  }`}
                >
                  <ShoppingCart className="h-5 w-5" />
                  {isAdded ? "Sepete Eklendi!" : "Sepete Ekle"}
                </button>
              </div>
            </div>
          )}

          {/* Açıklama */}
          <div className="border-t border-zinc-100 pt-6">
            <h3 className="text-sm font-bold text-zinc-950">Ürün Açıklaması</h3>
            <p className="mt-3 text-sm text-zinc-500 leading-relaxed whitespace-pre-line">
              {product.description || "Bu ürün için henüz açıklama girilmemiştir."}
            </p>
          </div>

          {/* Güven ve Garanti Detayları */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-zinc-100 pt-6 text-xs text-zinc-500">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-indigo-500" />
              <span>Hızlı Kargo</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-indigo-500" />
              <span>14 Gün Kolay İade</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-indigo-500" />
              <span>2 Yıl Garanti</span>
            </div>
          </div>

        </div>
      </div>

      {/* İlgili Ürünler */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-zinc-100 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">Benzer Ürünler</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
