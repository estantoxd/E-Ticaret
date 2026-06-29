// Siparişler API - Liste ve Oluşturma (SQLite uyumlu)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateOrderNumber } from "@/lib/utils";
import type { Prisma } from "@prisma/client";

// Sipariş kalemi tipi
interface OrderItemInput {
  productId: string;
  quantity: number;
}

// GET - Sipariş listesi
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Giriş yapmanız gerekli" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: Prisma.OrderWhereInput = {};
    if (session.user.role !== "ADMIN") {
      where.userId = session.user.id;
    }
    if (status) where.status = status;

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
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

    const mappedOrders = orders.map((order) => ({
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
    }));

    return NextResponse.json({ success: true, data: mappedOrders });
  } catch (err) {
    console.error("GET Orders Error:", err);
    return NextResponse.json(
      { success: false, error: "Siparişler yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// POST - Yeni sipariş oluştur
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Giriş yapmanız gerekli" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { items, address, city, phone, note } = body as {
      items: OrderItemInput[];
      address: string;
      city: string;
      phone: string;
      note?: string;
    };

    // Validasyon
    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Sepet boş" },
        { status: 400 }
      );
    }
    if (!address || !city || !phone) {
      return NextResponse.json(
        { success: false, error: "Adres, şehir ve telefon zorunlu" },
        { status: 400 }
      );
    }

    // Ürünleri veritabanından doğrula ve stok kontrolü yap
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { success: false, error: "Bazı ürünler bulunamadı veya aktif değil" },
        { status: 400 }
      );
    }

    // Stok kontrolü ve toplam hesaplama (sunucu tarafında)
    let totalAmount = 0;
    const orderItems: { productId: string; quantity: number; price: number }[] = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { success: false, error: `${product.name} için yeterli stok yok (Stok: ${product.stock})` },
          { status: 400 }
        );
      }

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      });

      totalAmount += product.price * item.quantity;
    }

    // Sipariş oluştur (transaction ile)
    const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: session.user.id,
          totalAmount,
          address,
          city,
          phone,
          note: note || null,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, imagesJson: true },
              },
            },
          },
        },
      });

      // Stokları güncelle
      for (const oi of orderItems) {
        await tx.product.update({
          where: { id: oi.productId },
          data: { stock: { decrement: oi.quantity } },
        });
      }

      return newOrder;
    });

    // Mapped response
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

    return NextResponse.json({ success: true, data: mappedOrder }, { status: 201 });
  } catch (err) {
    console.error("POST Order Error:", err);
    return NextResponse.json(
      { success: false, error: "Sipariş oluşturulurken hata oluştu" },
      { status: 500 }
    );
  }
}
