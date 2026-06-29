"use client";

import React, { useEffect, useState } from "react";
import { CircleDollarSign, ClipboardList, Package, Users, Eye, TrendingUp } from "lucide-react";
import { formatPrice, formatDate, getStatusText, getStatusColor } from "@/lib/utils";
import type { DashboardStats } from "@/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success && resData.data) {
          setStats(resData.data);
        }
      })
      .catch((err) => console.error("Stats yuklenemedi:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500" />
          <p className="text-sm text-zinc-400 font-medium">Dashboard verileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  // Grafik verilerindeki en yüksek geliri bulalım (bar yüksekliği oranlamak için)
  const maxDailyRevenue = Math.max(...stats.dailyRevenue.map((d) => d.revenue), 1);

  const cardItems = [
    {
      title: "Toplam Gelir",
      value: formatPrice(stats.totalRevenue),
      icon: CircleDollarSign,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      title: "Toplam Sipariş",
      value: stats.totalOrders.toString(),
      icon: ClipboardList,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Toplam Ürün",
      value: stats.totalProducts.toString(),
      icon: Package,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Toplam Müşteri",
      value: stats.totalCustomers.toString(),
      icon: Users,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
  ];

  return (
    <div className="space-y-8 text-zinc-300">
      
      {/* Üst Kısım */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Genel Durum</h1>
        <p className="text-sm text-zinc-500 mt-1">Mağazanızın güncel satış ve sipariş analizi</p>
      </div>

      {/* İstatistik Kartları Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cardItems.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className={`rounded-2xl border bg-zinc-900/40 p-6 flex items-center justify-between shadow-sm ${card.color}`}
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{card.title}</p>
                <p className="text-2xl font-black text-white">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl border ${card.color.split(" ").slice(1).join(" ")}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Orta Alan: Grafik ve Son Siparişler Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Sol: Son 7 Gün Gelir Grafiği (5 Sütun) */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-900 bg-zinc-900/40 p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-4">
            <TrendingUp className="h-5 w-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Son 7 Günlük Gelir Analizi</h3>
          </div>

          <div className="flex h-60 items-end gap-3 justify-between pt-4">
            {stats.dailyRevenue.map((d, i) => {
              const heightPercent = `${(d.revenue / maxDailyRevenue) * 100}%`;
              // Tarihi daha kısa formatlayalım (Gün/Ay)
              const formattedDate = new Date(d.date).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "short",
              });
              return (
                <div key={i} className="flex flex-col items-center flex-1 h-full justify-end group relative">
                  
                  {/* Tooltip */}
                  <span className="absolute bottom-full mb-2 scale-0 rounded bg-zinc-800 px-2 py-1 text-3xs font-semibold text-white group-hover:scale-100 transition-all z-10 whitespace-nowrap shadow-md">
                    {formatPrice(d.revenue)}
                  </span>
                  
                  {/* Bar */}
                  <div
                    style={{ height: heightPercent }}
                    className="w-full bg-gradient-to-t from-violet-600 to-indigo-500 rounded-t-lg group-hover:opacity-80 transition-opacity min-h-[4px]"
                  />
                  
                  {/* Label */}
                  <span className="text-[10px] text-zinc-500 mt-2 font-medium truncate max-w-full text-center">
                    {formattedDate}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sağ: Son 10 Sipariş Tablosu (7 Sütun) */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-900 bg-zinc-900/40 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-indigo-400" />
              <h3 className="text-base font-bold text-white">Son Siparişler</h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-semibold">
                  <th className="pb-3">Sipariş No</th>
                  <th className="pb-3">Müşteri</th>
                  <th className="pb-3">Tarih</th>
                  <th className="pb-3">Toplam</th>
                  <th className="pb-3">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {stats.recentOrders.length > 0 ? (
                  stats.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-zinc-900/20 transition-colors">
                      <td className="py-3 font-semibold text-zinc-200">{order.orderNumber}</td>
                      <td className="py-3 text-zinc-400">{order.user?.name || "Bilinmiyor"}</td>
                      <td className="py-3 text-zinc-500">{new Date(order.createdAt).toLocaleDateString("tr-TR")}</td>
                      <td className="py-3 font-bold text-white">{formatPrice(order.totalAmount)}</td>
                      <td className="py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-zinc-600">
                      Henüz sipariş bulunmuyor.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
