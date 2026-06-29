// Kategoriler API - CRUD
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createSlug } from "@/lib/utils";

// GET - Kategori listesi
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { products: true } },
      },
    });

    return NextResponse.json({ success: true, data: categories });
  } catch {
    return NextResponse.json(
      { success: false, error: "Kategoriler yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// POST - Yeni kategori oluştur (sadece admin)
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
    const { name, description, image } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: "Kategori adı zorunlu" },
        { status: 400 }
      );
    }

    const slug = createSlug(name);

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description: description || null,
        image: image || null,
      },
    });

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Kategori oluşturulurken hata oluştu" },
      { status: 500 }
    );
  }
}

// PUT - Kategori güncelle (sadece admin)
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Yetkisiz erişim" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, name, description, image } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Kategori ID zorunlu" },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {};
    if (name) {
      updateData.name = name;
      updateData.slug = createSlug(name);
    }
    if (description !== undefined) updateData.description = description;
    if (image !== undefined) updateData.image = image;

    const category = await prisma.category.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: category });
  } catch {
    return NextResponse.json(
      { success: false, error: "Kategori güncellenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// DELETE - Kategori sil (sadece admin)
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Yetkisiz erişim" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Kategori ID zorunlu" },
        { status: 400 }
      );
    }

    // Kategorideki ürün sayısını kontrol et
    const productCount = await prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      return NextResponse.json(
        { success: false, error: `Bu kategoride ${productCount} ürün var. Önce ürünleri taşıyın.` },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id } });

    return NextResponse.json({ success: true, message: "Kategori silindi" });
  } catch {
    return NextResponse.json(
      { success: false, error: "Kategori silinirken hata oluştu" },
      { status: 500 }
    );
  }
}
