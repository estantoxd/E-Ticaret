"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function ProductSearchAndSort({
  currentCategory,
  currentSearch,
  sortBy,
  allSearchParams,
}: {
  currentCategory: string;
  currentSearch: string;
  sortBy: string;
  allSearchParams: Record<string, string | string[] | undefined>;
}) {
  const router = useRouter();
  const [searchVal, setSearchVal] = useState(currentSearch);

  const getFilterUrl = (newParams: Record<string, string | undefined | null>) => {
    const params = new URLSearchParams();
    
    // Mevcut parametreleri aktar
    Object.entries(allSearchParams).forEach(([key, val]) => {
      if (val !== undefined && !Array.isArray(val)) {
        params.set(key, val);
      }
    });

    // Değerleri güncelle veya kaldır
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === undefined || val === null || val === "") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    
    // Her filtre değişiminde ilk sayfaya dön
    params.set("page", "1");
    
    return `/urunler?${params.toString()}`;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(getFilterUrl({ search: searchVal }));
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(getFilterUrl({ sortBy: e.target.value }));
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Arama Formu */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <input
          type="text"
          placeholder="Filtrelenmiş ara..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          className="w-48 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 pl-8 text-xs focus:border-indigo-500 focus:outline-none"
        />
        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
      </form>

      {/* Sıralama Dropdown */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-zinc-400">Sırala:</span>
        <select
          value={sortBy}
          onChange={handleSortChange}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="newest">En Yeniler</option>
          <option value="price_asc">Fiyat: Düşükten Yükseğe</option>
          <option value="price_desc">Fiyat: Yüksekten Düşüğe</option>
          <option value="name">İsim (A-Z)</option>
        </select>
      </div>
    </div>
  );
}

export function PriceFilterForm({
  minPrice,
  maxPrice,
  allSearchParams,
}: {
  minPrice: string;
  maxPrice: string;
  allSearchParams: Record<string, string | string[] | undefined>;
}) {
  const router = useRouter();
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);

  const handlePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    
    // Mevcut parametreleri aktar
    Object.entries(allSearchParams).forEach(([key, val]) => {
      if (val !== undefined && !Array.isArray(val)) {
        params.set(key, val);
      }
    });

    if (min) params.set("minPrice", min);
    else params.delete("minPrice");

    if (max) params.set("maxPrice", max);
    else params.delete("maxPrice");

    params.set("page", "1");
    router.push(`/urunler?${params.toString()}`);
  };

  return (
    <form onSubmit={handlePriceSubmit} className="space-y-3 mt-4">
      <div className="flex items-center gap-2">
        <input
          type="number"
          placeholder="Min"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
        <span className="text-zinc-400 text-xs">-</span>
        <input
          type="number"
          placeholder="Max"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-xl bg-zinc-950 py-2 text-center text-xs font-bold text-white hover:bg-zinc-800 transition-colors"
      >
        Uygula
      </button>
    </form>
  );
}
