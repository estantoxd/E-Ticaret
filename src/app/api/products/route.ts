// Ürünler API - Liste ve Oluşturma (SQLite uyumlu)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createSlug } from "@/lib/utils";

// GET - Ürün listesi (filtreleme, sıralama, sayfalama)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sortBy = searchParams.get("sortBy") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const featured = searchParams.get("featured");

    // Filtre koşulları
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { isActive: true };

    if (category) {
      where.category = { slug: category };
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }
    if (minPrice) where.price = { ...where.price, gte: parseFloat(minPrice) };
    if (maxPrice) where.price = { ...where.price, lte: parseFloat(maxPrice) };

    // Sıralama
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "price_asc") orderBy = { price: "asc" };
    if (sortBy === "price_desc") orderBy = { price: "desc" };
    if (sortBy === "name") orderBy = { name: "asc" };

    // Öne çıkan ürünler - indirimli ürünleri getir
    if (featured === "true") {
      where.comparePrice = { not: null };
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: { category: { select: { id: true, name: true, slug: true } } },
      }),
      prisma.product.count({ where }),
    ]);

    // Ürünlerin görsel dizilerini map et
    const mappedItems = items.map((item) => {
      let images: string[] = [];
      try {
        images = JSON.parse(item.imagesJson);
      } catch {
        images = [];
      }
      return {
        id: item.id,
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: item.price,
        comparePrice: item.comparePrice,
        images,
        stock: item.stock,
        isActive: item.isActive,
        categoryId: item.categoryId,
        category: item.category,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        items: mappedItems,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("GET Products Error:", err);
    return NextResponse.json(
      { success: false, error: "Ürünler yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// POST - Yeni ürün oluştur (sadece admin)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Yetkisiz erişim" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, description, price, comparePrice, images, stock, categoryId, isActive } = body;

    if (!name || !price || !categoryId) {
      return NextResponse.json(
        { success: false, error: "Ürün adı, fiyat ve kategori zorunlu" },
        { status: 400 }
      );
    }

    const slug = createSlug(name);

    // Aynı slug varsa sonuna random ekle
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    const finalSlug = existingSlug
      ? `${slug}-${Math.random().toString(36).substring(2, 6)}`
      : slug;

    const product = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        description: description || null,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        imagesJson: JSON.stringify(images || []),
        stock: parseInt(stock) || 0,
        categoryId,
        isActive: isActive !== false,
      },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    // Client uyumlu geri dönüş
    const responseData = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      comparePrice: product.comparePrice,
      images: JSON.parse(product.imagesJson),
      stock: product.stock,
      isActive: product.isActive,
      categoryId: product.categoryId,
      category: product.category,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };

    return NextResponse.json({ success: true, data: responseData }, { status: 201 });
  } catch (err) {
    console.error("POST Product Error:", err);
    return NextResponse.json(
      { success: false, error: "Ürün oluşturulurken hata oluştu" },
      { status: 500 }
    );
  }
}
