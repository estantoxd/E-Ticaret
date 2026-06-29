"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, ArrowLeft, ShoppingBag, CreditCard, HelpCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

export default function CartPage() {
  const [isMounted, setIsMounted] = useState(false);
  const { items, updateQuantity, removeItem, getTotalPrice } = useCartStore();

  // Hydration hatasını önlemek için client tarafında mount olmayı bekliyoruz
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 flex justify-center items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-indigo-600" />
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shippingFee = subtotal >= 1000 || subtotal === 0 ? 0 : 79.99;
  const grandTotal = subtotal + shippingFee;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Alışveriş Sepetim</h1>
      
      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 mt-8">
          
          {/* Sol: Sepetteki Ürünler Listesi (8 Sütun) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl border border-zinc-100 bg-white shadow-sm overflow-hidden">
              <ul className="divide-y divide-zinc-100">
                {items.map((item) => (
                  <li key={item.id} className="flex p-4 sm:p-6 gap-4 sm:gap-6 items-center">
                    
                    {/* Ürün Resmi */}
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover object-center"
                      />
                    </div>

                    {/* Bilgiler ve Miktar Kontrolü */}
                    <div className="flex flex-1 flex-col sm:flex-row sm:justify-between gap-2">
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-zinc-900 hover:text-indigo-600 transition-colors">
                          <Link href={`/urunler/${item.slug}`}>{item.name}</Link>
                        </h4>
                        <p className="text-xs text-zinc-400">Adet Fiyatı: {formatPrice(item.price)}</p>
                      </div>

                      {/* Adet Kontrolü */}
                      <div className="flex items-center gap-4 self-start sm:self-center">
                        <div className="flex items-center rounded-lg border border-zinc-200 bg-white p-0.5">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="flex h-7 w-7 items-center justify-center rounded text-zinc-500 hover:bg-zinc-50 text-sm font-bold"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-zinc-800">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="flex h-7 w-7 items-center justify-center rounded text-zinc-500 hover:bg-zinc-50 text-sm font-bold"
                          >
                            +
                          </button>
                        </div>

                        {/* Sil Butonu */}
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-zinc-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                          title="Ürünü Sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Toplam Fiyat */}
                    <div className="text-right pl-2">
                      <span className="text-sm font-bold text-zinc-950">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>

                  </li>
                ))}
              </ul>
            </div>

            {/* Alışverişe Devam Et Linki */}
            <Link
              href="/urunler"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors mt-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Alışverişe Devam Et
            </Link>
          </div>

          {/* Sağ: Sipariş Özeti (4 Sütun) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm space-y-6">
              <h3 className="text-base font-bold text-zinc-950 border-b border-zinc-50 pb-3">Sipariş Özeti</h3>
              
              <div className="space-y-4 text-sm text-zinc-500">
                <div className="flex justify-between">
                  <span>Ara Toplam</span>
                  <span className="font-semibold text-zinc-800">{formatPrice(subtotal)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Kargo Ücreti</span>
                  <span className="font-semibold text-zinc-800">
                    {shippingFee === 0 ? "Ücretsiz" : formatPrice(shippingFee)}
                  </span>
                </div>

                {shippingFee > 0 && (
                  <div className="rounded-xl bg-indigo-50/50 p-3 text-2xs text-indigo-700 border border-indigo-50/50">
                    Sepetine <strong>{formatPrice(1000 - subtotal)}</strong> tutarında ürün daha ekleyerek kargoyu ücretsiz yapabilirsin!
                  </div>
                )}
                
                <div className="flex justify-between border-t border-zinc-100 pt-4 text-base font-bold text-zinc-900">
                  <span>Toplam</span>
                  <span className="text-indigo-600">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              {/* Ödemeye Geç Butonu */}
              <Link
                href="/odeme"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-98 transition-all"
              >
                <CreditCard className="h-4 w-4" />
                Ödemeye Geç
              </Link>
            </div>

            {/* İade ve Destek Bilgisi */}
            <div className="rounded-xl border border-zinc-100 bg-zinc-50/50 p-4 text-xs text-zinc-500 flex items-start gap-3">
              <HelpCircle className="h-5 w-5 text-zinc-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-zinc-800">Yardıma mı ihtiyacınız var?</h4>
                <p className="mt-1 leading-relaxed">
                  İade politikamız, teslimat süreleri ve diğer tüm sorularınız için destek ekibimizle iletişime geçebilirsiniz.
                </p>
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-zinc-900">Sepetiniz Boş</h3>
            <p className="text-sm text-zinc-500 mt-1">Görünüşe göre sepetinize henüz bir ürün eklemediniz.</p>
          </div>
          <Link
            href="/urunler"
            className="rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Ürünleri Keşfet
          </Link>
        </div>
      )}

    </div>
  );
}
