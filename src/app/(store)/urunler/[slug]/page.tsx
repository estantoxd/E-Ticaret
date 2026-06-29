import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductClient from "./ProductClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// SEO Metadata oluşturma
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
  }).catch(() => null);

  if (!product) return {};

  return {
    title: `${product.name} - NOVA Shop`,
    description: product.description || `${product.name} en uygun fiyatlarla NOVA Shop'ta.`,
  };
}

// Ürün Detay Sayfası (Server Component)
export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  // Ürünü veritabanından getir
  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  }).catch(() => null);

  if (!product) {
    notFound();
  }

  // İlgili diğer ürünleri getir (aynı kategorideki diğer 4 ürün)
  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
    },
    take: 4,
    include: {
      category: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  // Ürünü JSON serileştirilebilir hale getir (Prisma Date nesnelerini string'e çevir)
  let productImages: string[] = [];
  try {
    productImages = JSON.parse(product.imagesJson);
  } catch {
    productImages = [];
  }

  const serializableProduct = {
    ...product,
    images: productImages,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };

  const serializableRelated = relatedProducts.map((p) => {
    let relatedImages: string[] = [];
    try {
      relatedImages = JSON.parse(p.imagesJson);
    } catch {
      relatedImages = [];
    }
    return {
      ...p,
      images: relatedImages,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <ProductClient product={serializableProduct} relatedProducts={serializableRelated} />
    </div>
  );
}
