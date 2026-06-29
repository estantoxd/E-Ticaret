// Tekil sipariş API - Detay ve Durum güncelle (SQLite uyumlu)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET - Sipariş detayı
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Giriş yapmanız gerekli" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, imagesJson: true },
            },
          },
        },
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Sipariş bulunamadı" },
        { status: 404 }
      );
    }

    // Kullanıcı sadece kendi siparişini görebilir
    if (session.user.role !== "ADMIN" && order.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Yetkisiz erişim" },
        { status: 403 }
      );
    }

    // SQLite uyumlu dönüş
    const mappedOrder = {
      ...order,
      items: order.items.map((item) => {
        let images: string[] = [];
        try {
          images = JSON.parse(item.product.imagesJson);
        } catch {
          images = [];
        }
        return {
          id: item.id,
          quantity: item.quantity,
          price: item.price,
          product: {
            id: item.product.id,
            name: item.product.name,
            slug: item.product.slug,
            images,
          },
        };
      }),
    };

    return NextResponse.json({ success: true, data: mappedOrder });
  } catch (err) {
    console.error("GET Single Order Error:", err);
    return NextResponse.json(
      { success: false, error: "Sipariş yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// PUT - Sipariş durumu güncelle (sadece admin)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Yetkisiz erişim" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: "Geçersiz sipariş durumu" },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, imagesJson: true },
            },
          },
        },
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    const mappedOrder = {
      ...order,
      items: order.items.map((item) => {
        let images: string[] = [];
        try {
          images = JSON.parse(item.product.imagesJson);
        } catch {
          images = [];
        }
        return {
          id: item.id,
          quantity: item.quantity,
          price: item.price,
          product: {
            id: item.product.id,
            name: item.product.name,
            slug: item.product.slug,
            images,
          },
        };
      }),
    };

    return NextResponse.json({ success: true, data: mappedOrder });
  } catch (err) {
    console.error("PUT Order Error:", err);
    return NextResponse.json(
      { success: false, error: "Sipariş güncellenirken hata oluştu" },
      { status: 500 }
    );
  }
}
