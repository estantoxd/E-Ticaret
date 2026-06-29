"use client";

import React, { useEffect, useState } from "react";
import { Plus, Search, Edit2, Trash2, X, Upload, AlertCircle } from "lucide-react";
import type { ApiResponse } from "@/types";

interface CategoryWithCount {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  _count: {
    products: number;
  };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal durumları
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryWithCount | null>(null);

  // Form alanları
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/categories");
      const resData = await res.json();
      if (resData.success) {
        setCategories(resData.data || []);
      }
    } catch (err) {
      console.error("Kategoriler yuklenemedi:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (category: CategoryWithCount) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || "");
    setImage(category.image || "");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setName("");
    setDescription("");
    setImage("");
    setFormError("");
    setIsModalOpen(true);
  };

  // Kategori resmi yükleme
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
        setImage(resData.data.url);
      } else {
        setFormError(resData.error || "Görsel yüklenemedi.");
      }
    } catch {
      setFormError("Görsel yüklenirken bağlantı hatası oluştu.");
    } finally {
      setUploading(false);
    }
  };

  // Form kaydetme
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    if (!name) {
      setFormError("Kategori adı zorunludur.");
      setFormLoading(false);
      return;
    }

    const payload = {
      id: editingCategory?.id,
      name,
      description,
      image,
    };

    try {
      const method = editingCategory ? "PUT" : "POST";

      const res = await fetch("/api/categories", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();

      if (resData.success) {
        setIsModalOpen(false);
        loadCategories();
      } else {
        setFormError(resData.error || "İşlem başarısız.");
      }
    } catch {
      setFormError("Kaydedilirken bağlantı hatası oluştu.");
    } finally {
      setFormLoading(false);
    }
  };

  // Kategori sil
  const handleDelete = async (categoryId: string, productCount: number) => {
    if (productCount > 0) {
      alert(`Bu kategoride ${productCount} ürün bulunmaktadır. Kategoriyi silmeden önce ürünleri başka bir kategoriye taşıyın.`);
      return;
    }

    if (!confirm("Bu kategoriyi silmek istediğinize emin misiniz?")) return;

    try {
      const res = await fetch(`/api/categories?id=${categoryId}`, {
        method: "DELETE",
      });

      const resData: ApiResponse = await res.json();
      if (resData.success) {
        loadCategories();
      } else {
        alert(resData.error || "Kategori silinemedi.");
      }
    } catch {
      alert("Silinirken bağlantı hatası oluştu.");
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 text-zinc-300">
      
      {/* Üst Kısım */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Kategori Yönetimi</h1>
          <p className="text-sm text-zinc-500 mt-1">Ürünlerinizi düzenlemek için yeni kategoriler ekleyin veya güncelleyin</p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/10 hover:bg-indigo-700 transition-colors self-start sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          Yeni Kategori Ekle
        </button>
      </div>

      {/* Arama Barı */}
      <div className="flex items-center gap-4 bg-zinc-900/40 border border-zinc-900 p-4 rounded-2xl">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Kategori adı ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 pl-10 text-sm placeholder-zinc-500 text-white focus:border-indigo-500 focus:outline-none"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
        </div>
        <div className="text-xs text-zinc-500">
          Toplam: <strong>{filteredCategories.length}</strong> kategori
        </div>
      </div>

      {/* Kategoriler Tablosu */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500 mx-auto" />
            <p className="text-sm text-zinc-500 mt-2">Kategoriler yükleniyor...</p>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-semibold bg-zinc-950/20">
                  <th className="p-4">Görsel</th>
                  <th className="p-4">Kategori Adı</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Ürün Sayısı</th>
                  <th className="p-4 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {filteredCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-zinc-900/20 transition-colors">
                    <td className="p-4">
                      <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                        <img
                          src={cat.image || "/images/placeholder.jpg"}
                          alt={cat.name}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "https://images.unsplash.com/photo-1479064555552-3ef4979f8908?q=80&w=100&auto=format&fit=crop";
                          }}
                        />
                      </div>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-semibold text-zinc-200">{cat.name}</p>
                        {cat.description && <p className="text-3xs text-zinc-500 mt-0.5 max-w-[250px] truncate">{cat.description}</p>}
                      </div>
                    </td>
                    <td className="p-4 text-zinc-400 font-mono">{cat.slug}</td>
                    <td className="p-4 text-zinc-400 font-bold">{cat._count.products} adet</td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                        title="Düzenle"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id, cat._count.products)}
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
            Kategori bulunmuyor.
          </div>
        )}
      </div>

      {/* Kategori Ekle/Düzenle Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl space-y-6">
            
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingCategory ? "Kategoriyi Düzenle" : "Yeni Kategori Ekle"}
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

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Kategori Adı *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Açıklama</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-sm mt-2 focus:border-indigo-500 focus:outline-none text-white"
                />
              </div>

              {/* Görsel Yükleme */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">Kategori Görseli</label>
                <div className="flex items-center gap-4">
                  {image && (
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                      <img src={image} alt="Kategori" className="h-full w-full object-cover" />
                    </div>
                  )}
                  <label className="flex h-16 flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 hover:bg-zinc-900/60 cursor-pointer transition-all">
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
                      <div className="flex items-center gap-2 text-xs text-zinc-500 font-semibold">
                        <Upload className="h-4 w-4" />
                        Görsel Seç & Yükle
                      </div>
                    )}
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
