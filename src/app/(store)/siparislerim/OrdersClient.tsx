"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { ClipboardList, Calendar, CheckCircle2, MapPin, Phone, Package, ChevronDown, ChevronUp } from "lucide-react";
import { formatPrice, formatDate, getStatusText, getStatusColor } from "@/lib/utils";
import type { OrderWithItems } from "@/types";

export default function OrdersClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();

  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/giris?callbackUrl=/siparislerim");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/orders")
        .then((res) => res.json())
        .then((resData) => {
          if (resData.success && resData.data) {
            setOrders(resData.data);
            const newOrderId = searchParams.get("order");
            if (newOrderId) {
              setExpandedOrder(newOrderId);
              setSuccessToast(true);
              setTimeout(() => setSuccessToast(false), 5000);
            }
          }
        })
        .catch((err) => console.error("Siparisler yuklenemedi:", err))
        .finally(() => setLoading(false));
    }
  }, [status, searchParams]);

  const toggleExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 flex flex-col justify-center items-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-indigo-600" />
        <p className="text-sm text-zinc-500 font-medium">Siparişleriniz yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 relative">
      
      {successToast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-2xl bg-emerald-600 text-white p-4 shadow-xl flex items-center gap-3 border border-emerald-500 animate-bounce">
          <CheckCircle2 className="h-6 w-6 text-white" />
          <div>
            <h4 className="font-bold text-sm">Siparişiniz Başarıyla Alındı!</h4>
            <p className="text-xs text-emerald-100 mt-0.5">Ödemeniz başarıyla doğrulandı ve siparişiniz hazırlandı.</p>
          </div>
        </div>
      )}

      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Siparişlerim</h1>
      <p className="text-sm text-zinc-500 mt-1">Geçmiş siparişlerinizi ve kargo durumlarını takip edin</p>

      {orders.length > 0 ? (
        <div className="space-y-4 mt-8">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-100 bg-white shadow-sm overflow-hidden transition-all duration-300"
              >
                <div
                  onClick={() => toggleExpand(order.id)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4 cursor-pointer hover:bg-zinc-50/50 transition-colors"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                    <div>
                      <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Sipariş No</span>
                      <p className="text-sm font-bold text-zinc-800 mt-0.5">{order.orderNumber}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Sipariş Tarihi</span>
                      <p className="text-sm text-zinc-600 mt-0.5 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Toplam Tutar</span>
                      <p className="text-sm font-bold text-indigo-600 mt-0.5">{formatPrice(order.totalAmount)}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Durum</span>
                      <div className="mt-0.5">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button className="text-zinc-400 self-center sm:self-auto hover:text-zinc-600">
                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t border-zinc-100 bg-zinc-50/20 p-5 space-y-6 animate-fadeIn">
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Package className="h-4 w-4 text-indigo-500" />
                        Sipariş İçeriği
                      </h4>
                      <ul className="divide-y divide-zinc-100 bg-white rounded-xl border border-zinc-100 p-2">
                        {order.items.map((item) => (
                          <li key={item.id} className="flex py-3 px-4 gap-3 items-center">
                            <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-zinc-100 bg-zinc-50">
                              <img
                                src={item.product.images[0] || "/images/placeholder.jpg"}
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="text-xs font-semibold text-zinc-800 truncate">{item.product.name}</h5>
                              <p className="text-2xs text-zinc-400 mt-0.5">{item.quantity} adet x {formatPrice(item.price)}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-bold text-zinc-950">{formatPrice(item.price * item.quantity)}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-zinc-100">
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-indigo-500" />
                          Teslimat Adresi
                        </h4>
                        <p className="text-xs text-zinc-600 bg-white rounded-xl border border-zinc-100 p-4 leading-relaxed shadow-2xs">
                          {order.address}, {order.city}
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Phone className="h-4 w-4 text-indigo-500" />
                          İletişim Bilgileri
                        </h4>
                        <div className="text-xs text-zinc-600 bg-white rounded-xl border border-zinc-100 p-4 space-y-2 shadow-2xs">
                          <p><strong>Alıcı:</strong> {order.user?.name}</p>
                          <p><strong>Telefon:</strong> {order.phone}</p>
                          {order.note && <p><strong>Sipariş Notu:</strong> &quot;{order.note}&quot;</p>}
                        </div>
                      </div>
                    </div>

                  </div>
                )}

              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
            <ClipboardList className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-zinc-900">Siparişiniz Bulunmuyor</h3>
            <p className="text-sm text-zinc-500 mt-1">Geçmişte vermiş olduğunuz bir sipariş bulunmamaktadır.</p>
          </div>
          <Link
            href="/urunler"
            className="rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Alışverişe Başla
          </Link>
        </div>
      )}

    </div>
  );
}
