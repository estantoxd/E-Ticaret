"use client";

import React, { useEffect, useState } from "react";
import { ClipboardList, Search, Eye, X, Mail, Phone, MapPin, CreditCard, ShieldAlert } from "lucide-react";
import { formatPrice, formatDate, getStatusText, getStatusColor } from "@/lib/utils";
import type { OrderWithItems } from "@/types";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Detay Modal Durumu
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      const resData = await res.json();
      if (resData.success) {
        setOrders(resData.data || []);
      }
    } catch (err) {
      console.error("Siparisler yuklenemedi:", err);
    } finally {
      setLoading(false);
    }
  };

  // Sipariş durumu güncelleme
  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const resData = await res.json();

      if (resData.success) {
        // Listeyi güncelle
        setOrders(orders.map((o) => (o.id === orderId ? resData.data : o)));
        
        // Eğer detay modali açıksa onu da güncelle
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(resData.data);
        }
      } else {
        alert(resData.error || "Durum güncellenemedi.");
      }
    } catch {
      alert("Bağlantı hatası oluştu.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Arama filtresi (Sipariş Numarası veya Müşteri Adı)
  const filteredOrders = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.user?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 text-zinc-300">
      
      {/* Üst Kısım */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Sipariş Yönetimi</h1>
        <p className="text-sm text-zinc-500 mt-1">Müşteri siparişlerini izleyin ve teslimat durumlarını güncelleyin</p>
      </div>

      {/* Filtreleme ve Arama */}
      <div className="flex items-center gap-4 bg-zinc-900/40 border border-zinc-900 p-4 rounded-2xl">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Sipariş no veya müşteri adı..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 pl-10 text-sm placeholder-zinc-500 text-white focus:border-indigo-500 focus:outline-none"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
        </div>
        <div className="text-xs text-zinc-500">
          Toplam: <strong>{filteredOrders.length}</strong> sipariş
        </div>
      </div>

      {/* Siparişler Tablosu */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500 mx-auto" />
            <p className="text-sm text-zinc-500 mt-2">Siparişler yükleniyor...</p>
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-semibold bg-zinc-950/20">
                  <th className="p-4">Sipariş No</th>
                  <th className="p-4">Müşteri</th>
                  <th className="p-4">Tarih</th>
                  <th className="p-4">Tutar</th>
                  <th className="p-4">Durum</th>
                  <th className="p-4">Durum Güncelle</th>
                  <th className="p-4 text-right">Detaylar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-900/20 transition-colors">
                    <td className="p-4 font-semibold text-zinc-200">{order.orderNumber}</td>
                    <td className="p-4">
                      <div>
                        <p className="font-semibold text-zinc-300">{order.user?.name || "Bilinmiyor"}</p>
                        <p className="text-3xs text-zinc-500 mt-0.5">{order.user?.email}</p>
                      </div>
                    </td>
                    <td className="p-4 text-zinc-500">{formatDate(order.createdAt)}</td>
                    <td className="p-4 font-bold text-white">{formatPrice(order.totalAmount)}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-2xs font-semibold ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-2xs font-medium text-zinc-200 focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="PENDING">Ödeme Bekleniyor</option>
                        <option value="PAID">Ödeme Yapıldı</option>
                        <option value="SHIPPED">Kargoya Verildi</option>
                        <option value="DELIVERED">Teslim Edildi</option>
                        <option value="CANCELLED">İptal Edildi</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsModalOpen(true);
                        }}
                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                        title="Detayları İncele"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-zinc-500">
            Sipariş bulunamadı.
          </div>
        )}
      </div>

      {/* Sipariş Detay Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-3xl rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Sipariş Detayı</h3>
                <p className="text-2xs text-zinc-500 mt-0.5">No: {selectedOrder.orderNumber}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* İçerik */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Sol: Ürün Listesi */}
              <div className="space-y-4">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Sipariş Edilen Ürünler</h4>
                <ul className="divide-y divide-zinc-900 border border-zinc-900 rounded-xl bg-zinc-900/10 p-2 space-y-2">
                  {selectedOrder.items.map((item) => (
                    <li key={item.id} className="flex py-3 px-3 gap-3 items-center">
                      <div className="relative h-11 w-11 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                        <img src={item.product.images[0] || "/images/placeholder.jpg"} alt={item.product.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="text-xs font-semibold text-zinc-200 truncate">{item.product.name}</h5>
                        <p className="text-3xs text-zinc-500 mt-0.5">{item.quantity} adet x {formatPrice(item.price)}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-white">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Toplam */}
                <div className="rounded-xl border border-zinc-900 bg-zinc-900/20 p-4 space-y-2">
                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>Toplam Sipariş Tutarı:</span>
                    <span className="font-bold text-white text-sm">{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Sağ: Teslimat ve Müşteri Bilgileri */}
              <div className="space-y-6">
                
                {/* Müşteri */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-indigo-400" />
                    Müşteri Bilgileri
                  </h4>
                  <div className="text-xs text-zinc-400 bg-zinc-900/20 rounded-xl border border-zinc-900 p-4 space-y-1.5 shadow-2xs">
                    <p><strong>Ad Soyad:</strong> {selectedOrder.user?.name}</p>
                    <p><strong>E-Posta:</strong> {selectedOrder.user?.email}</p>
                  </div>
                </div>

                {/* Teslimat */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-indigo-400" />
                    Teslimat Adresi
                  </h4>
                  <p className="text-xs text-zinc-400 bg-zinc-900/20 rounded-xl border border-zinc-900 p-4 leading-relaxed shadow-2xs">
                    {selectedOrder.address}, {selectedOrder.city}
                  </p>
                </div>

                {/* İletişim & Notlar */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-indigo-400" />
                    İletişim & Ödeme
                  </h4>
                  <div className="text-xs text-zinc-400 bg-zinc-900/20 rounded-xl border border-zinc-900 p-4 space-y-2 shadow-2xs">
                    <p><strong>Telefon:</strong> {selectedOrder.phone}</p>
                    {selectedOrder.paymentId && (
                      <p className="flex items-center gap-1 text-emerald-400">
                        <CreditCard className="h-3.5 w-3.5" />
                        <strong>İyzico Ödeme ID:</strong> {selectedOrder.paymentId}
                      </p>
                    )}
                    {selectedOrder.note && <p><strong>Müşteri Notu:</strong> "{selectedOrder.note}"</p>}
                  </div>
                </div>

              </div>

            </div>

            {/* Modal Butonlar */}
            <div className="flex justify-end border-t border-zinc-900 pt-4 mt-6">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl bg-zinc-800 px-6 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition-colors"
              >
                Kapat
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
