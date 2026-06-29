// Dashboard API - Admin istatistikleri (SQLite uyumlu)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Yetkisiz erişim" },
        { status: 403 }
      );
    }

    // Paralel sorgular
    const [
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      recentOrders,
    ] = await Promise.all([
      // Toplam gelir (sadece ödenen + kargolanan + teslim edilen)
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      }),
      // Toplam sipariş sayısı
      prisma.order.count(),
      // Toplam ürün sayısı
      prisma.product.count(),
      // Toplam müşteri sayısı
      prisma.user.count({ where: { role: "USER" } }),
      // Son 10 sipariş
      prisma.order.findMany({
        take: 10,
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
      }),
    ]);

    // Son 7 günlük gelir verisi
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        status: { in: ["PAID", "SHIPPED", "DELIVERED"] },
      },
      select: { createdAt: true, totalAmount: true },
    });

    // Günlük geliri hesapla
    const dailyRevenue: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split("T")[0];
      dailyRevenue[key] = 0;
    }
    for (const order of dailyOrders) {
      const key = order.createdAt.toISOString().split("T")[0];
      if (dailyRevenue[key] !== undefined) {
        dailyRevenue[key] += order.totalAmount;
      }
    }

    // SQLite uyumlu map işlemi
    const mappedRecentOrders = recentOrders.map((order) => ({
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

    return NextResponse.json({
      success: true,
      data: {
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        totalOrders,
        totalProducts,
        totalCustomers,
        recentOrders: mappedRecentOrders,
        dailyRevenue: Object.entries(dailyRevenue).map(([date, revenue]) => ({
          date,
          revenue,
        })),
      },
    });
  } catch (err) {
    console.error("GET Dashboard Stats Error:", err);
    return NextResponse.json(
      { success: false, error: "Dashboard verileri yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}
