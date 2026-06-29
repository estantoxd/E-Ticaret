"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CreditCard, MapPin, Phone, MessageSquare, ShieldCheck, AlertCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

export default function CheckoutClient() {
  const router = useRouter();
  const { status } = useSession();
  const { items, getTotalPrice, clearCart } = useCartStore();

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [iyzicoFormHtml, setIyzicoFormHtml] = useState("");
  const [orderCreated, setOrderCreated] = useState<string | null>(null);

  // Oturum kontrolü
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/giris?callbackUrl=/odeme");
    }
  }, [status, router]);

  // Sepet boşsa sepete yönlendir
  useEffect(() => {
    if (items.length === 0 && !orderCreated) {
      router.push("/sepet");
    }
  }, [items, orderCreated, router]);

  const subtotal = getTotalPrice();
  const shippingFee = subtotal >= 1000 ? 0 : 79.99;
  const grandTotal = subtotal + shippingFee;

  // Siparişi kaydet ve İyzico ödemesini başlat
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!address || !city || !phone) {
      setError("Lütfen tüm zorunlu alanları doldurun.");
      setLoading(false);
      return;
    }

    try {
      // 1. Siparişi oluştur
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
          address,
          city,
          phone,
          note,
        }),
      });

      const orderData = await orderRes.json();

      if (!orderData.success) {
        throw new Error(orderData.error || "Sipariş oluşturulurken bir hata oluştu.");
      }

      const createdOrder = orderData.data;
      setOrderCreated(createdOrder.id);

      // 2. İyzico Ödeme Formunu Başlat
      const paymentRes = await fetch("/api/payment/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: createdOrder.id }),
      });

      const paymentData = await paymentRes.json();

      if (!paymentData.success) {
        throw new Error(paymentData.error || "Ödeme başlatılamadı.");
      }

      // İyzico formu html içeriğini state'e kaydet
      setIyzicoFormHtml(paymentData.data.checkoutFormContent);
      
      // Sepeti temizle (sipariş zaten database'e kaydedildi ve stoktan düşüldü)
      clearCart();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Beklenmedik bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  // İyzico script'lerinin çalışması için HTML eklendikten sonra script'leri değerlendirelim
  useEffect(() => {
    if (iyzicoFormHtml) {
      const container = document.getElementById("iyzico-payment-container");
      if (container) {
        const scripts = container.getElementsByTagName("script");
        Array.from(scripts).forEach((script) => {
          const newScript = document.createElement("script");
          Array.from(script.attributes).forEach((attr) => {
            newScript.setAttribute(attr.name, attr.value);
          });
          newScript.innerHTML = script.innerHTML;
          script.parentNode?.replaceChild(newScript, script);
        });
      }
    }
  }, [iyzicoFormHtml]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Güvenli Ödeme</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 mt-8">
        
        {/* Sol Sütun: Form veya İyzico Formu (7 Sütun) */}
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-800 flex items-start gap-2.5 border border-red-100">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!iyzicoFormHtml ? (
            <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-zinc-950 flex items-center gap-2 border-b border-zinc-50 pb-3">
                <MapPin className="h-5 w-5 text-indigo-500" />
                Teslimat ve İletişim Bilgileri
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4 mt-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                    Telefon Numarası <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-2">
                    <input
                      type="tel"
                      required
                      placeholder="0555 123 45 67"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 pl-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                    <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Açık Adres <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Mahalle, sokak, daire no vb. detaylı adres giriniz"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Şehir <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="İstanbul"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Sipariş Notu (Opsiyonel)
                    </label>
                    <div className="relative mt-2">
                      <input
                        type="text"
                        placeholder="Kargocuya not vb."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 pl-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                      />
                      <MessageSquare className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-indigo-600 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors mt-4"
                >
                  {loading ? "Sipariş Kaydediliyor..." : "Ödeme Aşamasına Geç"}
                </button>
              </form>
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-zinc-950 flex items-center gap-2 border-b border-zinc-50 pb-3">
                <CreditCard className="h-5 w-5 text-indigo-500" />
                Kart ile Öde (İyzico Güvenli Ödeme)
              </h2>

              <div className="rounded-xl bg-zinc-50/50 p-4 border border-zinc-100 text-xs text-zinc-500 flex items-start gap-2.5">
                <ShieldCheck className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-zinc-800">Ödemeniz Güvendedir</h4>
                  <p className="mt-1">
                    Ödemeniz İyzico altyapısı kullanılarak 3D Secure güvencesiyle gerçekleştirilecektir.
                  </p>
                </div>
              </div>

              {/* İyzico Checkout Form Iframe'i */}
              <div id="iyzico-payment-container" dangerouslySetInnerHTML={{ __html: iyzicoFormHtml }} className="mt-4" />
            </div>
          )}
        </div>

        {/* Sağ Sütun: Sipariş Özeti (5 Sütun) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-zinc-950 border-b border-zinc-50 pb-3">Sipariş Edilecek Ürünler</h3>
            
            {/* Ürün Listesi */}
            {items.length > 0 ? (
              <ul className="divide-y divide-zinc-100 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.id} className="flex py-3 gap-3 items-center">
                    <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-zinc-100 bg-zinc-50">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-zinc-800 truncate">{item.name}</h4>
                      <p className="text-2xs text-zinc-400 mt-0.5">{item.quantity} adet x {formatPrice(item.price)}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-zinc-950">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-zinc-400">Sepetinizde ürün bulunmamaktadır.</p>
            )}

            {/* Fiyat Detayları */}
            <div className="space-y-3 text-xs text-zinc-500 border-t border-zinc-100 pt-4">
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
              <div className="flex justify-between border-t border-zinc-100 pt-3 text-sm font-bold text-zinc-900">
                <span>Toplam Tutar</span>
                <span className="text-indigo-600">{formatPrice(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
