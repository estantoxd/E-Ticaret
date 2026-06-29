// Cron Job - 30 dakikadır beklemede (PENDING) olan ve ödenmemiş siparişleri iptal etme
// ve stoklarını veritabanına iade etme (ACID Transaction uyumlu)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  return handleCleanup(request);
}

export async function POST(request: Request) {
  return handleCleanup(request);
}

async function handleCleanup(request: Request) {
  try {
    // 1. Cron Yetkilendirmesi (Geliştirme modunda atlanabilir)
    const authHeader = request.headers.get("authorization");
    const isDevelopment = process.env.NODE_ENV === "development";

    if (!isDevelopment) {
      if (!authHeader || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return new Response("Unauthorized", { status: 401 });
      }
    }

    // 2. 30 dakika öncesini hesapla
    const thirtyMinutesAgo = new Date();
    thirtyMinutesAgo.setMinutes(thirtyMinutesAgo.getMinutes() - 30);

    // 3. İptal edilecek beklemedeki siparişleri getir
    const pendingOrders = await prisma.order.findMany({
      where: {
        status: "PENDING",
        createdAt: {
          lt: thirtyMinutesAgo,
        },
      },
      include: {
        items: true,
      },
    });

    if (pendingOrders.length === 0) {
      return NextResponse.json({
        success: true,
        message: "İptal edilecek süresi dolmuş beklemede sipariş bulunamadı.",
        cancelledCount: 0,
      });
    }

    // 4. Siparişleri iptal et ve stokları iade et (Transaction ile)
    const result = await prisma.$transaction(async (tx) => {
      const cancelledOrderIds: string[] = [];
      let totalRestoredItems = 0;

      for (const order of pendingOrders) {
        // Sipariş statüsünü CANCELLED olarak güncelle
        await tx.order.update({
          where: { id: order.id },
          data: { status: "CANCELLED" },
        });

        // Siparişteki ürünlerin stoklarını iade et
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
          totalRestoredItems += item.quantity;
        }

        cancelledOrderIds.push(order.id);
      }

      return {
        cancelledOrderIds,
        totalRestoredItems,
      };
    });

    return NextResponse.json({
      success: true,
      message: `${result.cancelledOrderIds.length} adet süresi dolan sipariş başarıyla iptal edildi ve stokları iade edildi.`,
      cancelledCount: result.cancelledOrderIds.length,
      cancelledOrders: result.cancelledOrderIds,
      totalRestoredItems: result.totalRestoredItems,
    });
  } catch (err: unknown) {
    console.error("Cleanup Cron Job Error:", err);
    return NextResponse.json(
      { success: false, error: "Sipariş temizleme işlemi esnasında hata oluştu" },
      { status: 500 }
    );
  }
}
