"use client";

import React, { useEffect, useState } from "react";
import { Plus, Search, Edit2, Trash2, X, Upload, AlertCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { ProductWithCategory } from "@/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod ile Ürün Formu Validasyon Şeması
const productFormSchema = z.object({
  name: z.string().min(3, "Ürün adı en az 3 karakter olmalıdır"),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01, "Fiyat 0.01 TL'den az olamaz"),
  comparePrice: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? null : val),
    z.coerce.number().min(0.01, "Karşılaştırma fiyatı 0.01 TL'den az olamaz").nullable().optional()
  ),
  stock: z.coerce.number().int("Stok tam sayı olmalıdır").min(0, "Stok 0'dan az olamaz"),
  categoryId: z.string().min(1, "Lütfen bir kategori seçin"),
  isActive: z.boolean().default(true),
  images: z.array(z.string()).min(1, "En az bir ürün görseli yüklemelisiniz"),
});

type ProductFormData = z.infer<typeof productFormSchema>;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal durumları
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductWithCategory | null>(null);
  
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // React Hook Form Kurulumu
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: undefined,
      comparePrice: null,
      stock: 0,
      categoryId: "",
      isActive: true,
      images: [],
    },
  });

  // images listesini React Hook Form'dan izlemek için watch kullanıyoruz
  const watchImages = (watch("images") as string[]) || [];

  // Verileri yükle
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/products?limit=100"),
        fetch("/api/categories"),
      ]);

      const prodData = await prodRes.json();
      const catData = await catRes.json();

      if (prodData.success) setProducts(prodData.data.items || []);
      if (catData.success) {
        setCategories(catData.data || []);
      }
    } catch (err) {
      console.error("Veriler yüklenirken hata:", err);
    } finally {
      setLoading(false);
    }
  };

  // Düzenleme modalini aç
  const handleOpenEdit = (product: ProductWithCategory) => {
    setEditingProduct(product);
    setFormError("");
    
    // React Hook Form değerlerini ayarla
    reset({
      name: product.name,
      description: product.description || "",
      price: product.price,
      comparePrice: product.comparePrice || null,
      stock: product.stock,
      categoryId: product.categoryId,
      isActive: product.isActive,
      images: product.images || [],
    });
    
    setIsModalOpen(true);
  };

  // Yeni ekleme modalini aç
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormError("");
    
    // Formu varsayılan değerlerle sıfırla
    reset({
      name: "",
      description: "",
      price: undefined,
      comparePrice: null,
      stock: 0,
      categoryId: categories[0]?.id || "",
      isActive: true,
      images: [],
    });
    
    setIsModalOpen(true);
  };

  // Görsel yükle
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFormError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const resData = await res.json();

      if (resData.success) {
        // Formdaki mevcut görsellere ekle
        setValue("images", [...watchImages, resData.data.url], {
          shouldValidate: true,
          shouldDirty: true,
        });
      } else {
        setFormError(resData.error || "Görsel yüklenemedi.");
      }
    } catch {
      setFormError("Görsel yüklenirken bağlantı hatası oluştu.");
    } finally {
      setUploading(false);
    }
  };

  // Görseli kaldır
  const handleRemoveImage = (imgUrl: string) => {
    setValue(
      "images",
      watchImages.filter((img) => img !== imgUrl),
      { shouldValidate: true, shouldDirty: true }
    );
  };

  // Form kaydetme (React Hook Form onSubmit tetikleyicisi)
  const onSubmit = async (data: ProductFormData) => {
    setFormError("");
    setFormLoading(true);

    try {
      let url = "/api/products";
      let method = "POST";

      if (editingProduct) {
        url = `/api/products/${editingProduct.id}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const resData = await res.json();

      if (resData.success) {
        setIsModalOpen(false);
        loadData();
      } else {
        setFormError(resData.error || "Kayıt işlemi başarısız.");
      }
    } catch {
      setFormError("Kaydedilirken bağlantı hatası oluştu.");
    } finally {
      setFormLoading(false);
    }
  };

  // Ürün sil
  const handleDelete = async (productId: string) => {
    if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });

      const resData = await res.json();
      if (resData.success) {
        loadData();
      } else {
        alert(resData.error || "Ürün silinemedi.");
      }
    } catch {
      alert("Silinirken bağlantı hatası oluştu.");
    }
  };

  // Arama filtresi
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 text-zinc-300">
      
      {/* Üst Kısım: Başlık ve Ekle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Ürün Yönetimi</h1>
          <p className="text-sm text-zinc-500 mt-1">Ürünlerinizi ekleyin, güncelleyin ve stok durumunu yönetin (Cloudinary & Validasyon Destekli)</p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/10 hover:bg-indigo-700 transition-colors self-start sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          Yeni Ürün Ekle
        </button>
      </div>

      {/* Arama ve İstatistik */}
      <div className="flex items-center gap-4 bg-zinc-900/40 border border-zinc-900 p-4 rounded-2xl">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Ürün adı ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 pl-10 text-sm placeholder-zinc-500 text-white focus:border-indigo-500 focus:outline-none"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
        </div>
        <div className="text-xs text-zinc-500">
          Bulunan: <strong>{filteredProducts.length}</strong> / Toplam: {products.length}
        </div>
      </div>

      {/* Ürünler Tablosu */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500 mx-auto" />
            <p className="text-sm text-zinc-500 mt-2">Ürünler yükleniyor...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-semibold bg-zinc-950/20">
                  <th className="p-4">Görsel</th>
                  <th className="p-4">Ürün Adı</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Fiyat</th>
                  <th className="p-4">Stok</th>
                  <th className="p-4">Durum</th>
                  <th className="p-4 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-zinc-900/20 transition-colors">
                    <td className="p-4">
                      <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                        <img
                          src={product.images[0] || "/images/placeholder.jpg"}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-zinc-200">{product.name}</td>
                    <td className="p-4 text-zinc-400">{product.category.name}</td>
                    <td className="p-4 font-bold text-white">{formatPrice(product.price)}</td>
                    <td className="p-4 text-zinc-400">{product.stock}</td>
                    <td className="p-4">
                      {product.isActive ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-2xs font-semibold text-emerald-400">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-2xs font-semibold text-zinc-500">
                          Pasif
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                        title="Düzenle"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 rounded-lg bg-red-950/20 hover:bg-red-950/40 text-red-400 hover:text-red-300 transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-zinc-500">
            Kriterlere uygun ürün bulunamadı.
          </div>
        )}
      </div>

      {/* Ürün Ekle/Düzenle Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto animate-fadeIn">
            
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingProduct ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-950/20 p-4 text-xs font-semibold text-red-400 flex items-start gap-2.5 border border-red-900/30">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                
                {/* Ürün Adı */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Ürün Adı *</label>
                  <input
                    type="text"
                    {...register("name")}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                  />
                  {errors.name && (
                    <p className="text-2xs text-red-400 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Kategori Seçimi */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Kategori *</label>
                  <select
                    {...register("categoryId")}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                  >
                    <option value="" disabled>Kategori Seçin</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="text-2xs text-red-400 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {errors.categoryId.message}
                    </p>
                  )}
                </div>

                {/* Stok Sayısı */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Stok Adedi</label>
                  <input
                    type="number"
                    {...register("stock")}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                  />
                  {errors.stock && (
                    <p className="text-2xs text-red-400 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {errors.stock.message}
                    </p>
                  )}
                </div>

                {/* Fiyat */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Fiyat (TL) *</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register("price")}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                  />
                  {errors.price && (
                    <p className="text-2xs text-red-400 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {errors.price.message}
                    </p>
                  )}
                </div>

                {/* İndirim Karşılaştırma Fiyatı */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Eski Fiyat (TL) (Opsiyonel)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register("comparePrice")}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                  />
                  {errors.comparePrice && (
                    <p className="text-2xs text-red-400 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {errors.comparePrice.message}
                    </p>
                  )}
                </div>

                {/* Ürün Açıklaması */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Açıklama</label>
                  <textarea
                    rows={4}
                    {...register("description")}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                  />
                </div>

                {/* Görsel Yükleme Altyapısı */}
                <div className="sm:col-span-2 space-y-3">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Ürün Görselleri *</label>
                  
                  <div className="flex flex-wrap gap-3">
                    {/* Yüklenen Görseller */}
                    {watchImages.map((url, idx) => (
                      <div key={idx} className="relative h-20 w-20 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 group">
                        <img src={url} alt="Ürün" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(url)}
                          className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    ))}

                    {/* Yükleme Butonu */}
                    <label className="flex h-20 w-20 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 hover:bg-zinc-900/60 cursor-pointer transition-all">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                      {uploading ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500" />
                      ) : (
                        <>
                          <Upload className="h-5 w-5 text-zinc-500" />
                          <span className="text-3xs text-zinc-500 mt-1 font-semibold">Yükle</span>
                        </>
                      )}
                    </label>
                  </div>
                  {errors.images && (
                    <p className="text-2xs text-red-400 font-semibold mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {errors.images.message}
                    </p>
                  )}
                </div>

                {/* Aktif Durumu */}
                <div className="sm:col-span-2 flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    {...register("isActive")}
                    className="h-4 w-4 rounded border-zinc-800 bg-zinc-900 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isActive" className="text-xs font-semibold text-zinc-400 select-none cursor-pointer">
                    Ürün Listelensin (Aktif)
                  </label>
                </div>

              </div>

              {/* Form Butonları */}
              <div className="flex justify-end gap-3 border-t border-zinc-900 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-zinc-800 bg-transparent px-4 py-2 text-xs font-semibold text-zinc-400 hover:bg-zinc-900 hover:text-white transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="rounded-xl bg-indigo-600 px-6 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/10 hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                >
                  {formLoading ? "Kaydediliyor..." : "Kaydet"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
