import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ui/ProductCard";
import { SlidersHorizontal, RefreshCw } from "lucide-react";
import { ProductSearchAndSort, PriceFilterForm } from "./ProductFiltersClient";

interface PageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    minPrice?: string;
    maxPrice?: string;
    sortBy?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  // searchParams'ı çöz
  const params = await searchParams;
  const currentCategory = params.category || "";
  const currentSearch = params.search || "";
  const minPrice = params.minPrice ? parseFloat(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? parseFloat(params.maxPrice) : undefined;
  const sortBy = params.sortBy || "newest";
  const currentPage = parseInt(params.page || "1");
  const limit = 12;

  // Kategorileri çek
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  }).catch(() => []);

  // Prisma sorgusu oluştur
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = { isActive: true };

  if (currentCategory) {
    where.category = { slug: currentCategory };
  }

  if (currentSearch) {
    where.OR = [
      { name: { contains: currentSearch } },
      { description: { contains: currentSearch } },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  // Sıralama koşulu
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let orderBy: any = { createdAt: "desc" };
  if (sortBy === "price_asc") orderBy = { price: "asc" };
  if (sortBy === "price_desc") orderBy = { price: "desc" };
  if (sortBy === "name") orderBy = { name: "asc" };

  // Toplam sayı ve ürünler
  const [rawProducts, totalCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (currentPage - 1) * limit,
      take: limit,
      include: {
        category: {
          select: { name: true },
        },
      },
    }),
    prisma.product.count({ where }),
  ]).catch(() => [[], 0]) as [any[], number];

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

  const totalPages = Math.ceil(totalCount / limit);

  // Filtreleme linki oluşturma yardımcısı
  const getFilterUrl = (newParams: Record<string, string | number | undefined | null>) => {
    const updated = {
      category: currentCategory,
      search: currentSearch,
      minPrice: params.minPrice,
      maxPrice: params.maxPrice,
      sortBy: sortBy,
      page: "1", // Her yeni filtrede 1. sayfaya dön
      ...newParams,
    };

    const queryStr = Object.entries(updated)
      .filter(([_, val]) => val !== undefined && val !== null && val !== "")
      .map(([key, val]) => `${key}=${encodeURIComponent(String(val))}`)
      .join("&");

    return `/urunler?${queryStr}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Üst Alan: Başlık ve Sıralama */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-zinc-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            {currentCategory
              ? categories.find((c) => c.slug === currentCategory)?.name || "Ürünler"
              : "Tüm Ürünler"}
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Toplam {totalCount} ürün listeleniyor
          </p>
        </div>

        {/* Sıralama ve Arama Client Component */}
        <ProductSearchAndSort
          currentCategory={currentCategory}
          currentSearch={currentSearch}
          sortBy={sortBy}
          allSearchParams={params}
        />
      </div>

      {/* Ana Grid Alanı */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 mt-8">
        
        {/* Sol Sütun: Filtreler (Sidebar) */}
        <aside className="space-y-6">
          
          {/* Kategoriler Filtresi */}
          <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-zinc-950 flex items-center gap-2 border-b border-zinc-50 pb-3">
              <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
              Kategoriler
            </h3>
            <div className="flex flex-col gap-1 mt-4">
              <Link
                href={getFilterUrl({ category: "" })}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  !currentCategory
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
              >
                Tümü
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={getFilterUrl({ category: cat.slug })}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    currentCategory === cat.slug
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Fiyat Aralığı Filtresi Client Component */}
          <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-zinc-950 border-b border-zinc-50 pb-3">
              Fiyat Aralığı (TL)
            </h3>
            <PriceFilterForm
              minPrice={params.minPrice || ""}
              maxPrice={params.maxPrice || ""}
              allSearchParams={params}
            />
          </div>

          {/* Filtreleri Temizle */}
          {(currentCategory || currentSearch || params.minPrice || params.maxPrice) && (
            <Link
              href="/urunler"
              className="flex items-center justify-center gap-2 w-full rounded-xl border border-zinc-200 bg-white py-2.5 text-center text-xs font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Filtreleri Temizle
            </Link>
          )}

        </aside>

        {/* Sağ Sütun: Ürün Kartları Listesi */}
        <main className="lg:col-span-3 space-y-8">
          {products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Sayfalama Kontrolleri (Pagination) */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 border-t border-zinc-100 pt-6">
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <Link
                        key={pageNum}
                        href={getFilterUrl({ page: pageNum })}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                          currentPage === pageNum
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                        }`}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-200 py-16 text-center text-zinc-500">
              Aradığınız kriterlere uygun ürün bulunamadı.
            </div>
          )}
        </main>

      </div>
    </div>
  );
}

