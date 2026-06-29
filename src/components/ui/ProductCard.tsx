"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice: number | null;
    images: string[];
    stock: number;
    category: {
      name: string;
    };
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  // İndirim oranını hesapla
  const discountRate = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  // İlk görseli veya placeholder'ı al
  const displayImage = product.images[0] || "/images/placeholder.jpg";

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: displayImage,
      stock: product.stock,
      slug: product.slug,
    });
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-100 bg-white p-3 shadow-sm hover:shadow-md transition-all duration-300">
      
      {/* Görsel Alanı */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-50 group-hover:scale-[1.02] transition-transform duration-500">
        <Link href={`/urunler/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={displayImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="h-full w-full object-cover object-center group-hover:opacity-90 transition-opacity"
            onError={(e) => {
              // Fallback image in case of error
              const target = e.target as HTMLImageElement;
              target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop";
            }}
          />
        </Link>

        {/* İndirim Rozeti */}
        {discountRate > 0 && (
          <span className="absolute top-2 left-2 z-10 rounded-full bg-red-500 px-2 py-1 text-2xs font-bold text-white shadow-sm">
            %{discountRate} İndirim
          </span>
        )}

        {/* Stok Yok Rozeti */}
        {product.stock <= 0 && (
          <span className="absolute top-2 right-2 z-10 rounded-full bg-zinc-800/90 px-2.5 py-1 text-2xs font-medium text-white backdrop-blur-sm">
            Tükendi
          </span>
        )}

        {/* Hoverda Hızlı Butonlar */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Link
            href={`/urunler/${product.slug}`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-700 shadow-lg hover:bg-zinc-50 hover:text-indigo-600 active:scale-95 transition-all"
            title="Ürünü İncele"
          >
            <Eye className="h-5 w-5" />
          </Link>
          {product.stock > 0 && (
            <button
              onClick={handleAddToCart}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 active:scale-95 transition-all"
              title="Sepete Ekle"
            >
              <ShoppingCart className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* İçerik Alanı */}
      <div className="mt-3 flex flex-1 flex-col px-1">
        {/* Kategori */}
        <p className="text-2xs font-medium tracking-wide text-zinc-400 uppercase">
          {product.category.name}
        </p>

        {/* Ürün Adı */}
        <h3 className="mt-1 text-sm font-semibold text-zinc-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
          <Link href={`/urunler/${product.slug}`}>{product.name}</Link>
        </h3>

        {/* Fiyat Alanı */}
        <div className="mt-auto pt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-zinc-900">
            {formatPrice(product.price)}
          </span>
          {product.comparePrice && (
            <span className="text-xs text-zinc-400 line-through">
              {formatPrice(product.comparePrice)}
            </span>
          )}
        </div>
      </div>

    </div>
  );
}
