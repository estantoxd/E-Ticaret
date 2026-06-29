// İyzico Ödeme API - Ödeme formu başlatma (Start)
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import iyzipay, { createPaymentRequest } from "@/lib/iyzico";
import { prisma } from "@/lib/prisma";

// POST - İyzico checkout form oluştur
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
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "Sipariş ID zorunlu" },
        { status: 400 }
      );
    }

    // Siparişi getir
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        items: { include: { product: { include: { category: true } } } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Sipariş bulunamadı" },
        { status: 404 }
      );
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Yetkisiz erişim" },
        { status: 403 }
      );
    }

    if (order.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "Sadece beklemedeki siparişler için ödeme başlatılabilir" },
        { status: 400 }
      );
    }

    // İyzico ödeme isteği oluştur
    const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
    const nameParts = order.user.name.split(" ");

    const paymentRequest = createPaymentRequest({
      price: order.totalAmount,
      paidPrice: order.totalAmount,
      basketId: order.id,
      buyer: {
        id: order.user.id,
        name: nameParts[0] || "Ad",
        surname: nameParts.slice(1).join(" ") || "Soyad",
        email: order.user.email,
        identityNumber: "11111111111",
        registrationAddress: order.address,
        ip,
        city: order.city,
        country: "Turkey",
      },
      shippingAddress: {
        contactName: order.user.name,
        city: order.city,
        address: order.address,
      },
      billingAddress: {
        contactName: order.user.name,
        city: order.city,
        address: order.address,
      },
      basketItems: order.items.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        category1: item.product.category.name,
        itemType: "PHYSICAL",
        price: item.price * item.quantity,
      })),
    });

    // İyzico Checkout Form oluştur
    return new Promise<NextResponse>((resolve) => {
      iyzipay.checkoutFormInitialize.create(
        {
          ...paymentRequest,
          callbackUrl: `${process.env.NEXTAUTH_URL}/api/payment/callback`,
        } as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (err: any, result: any) => {
          if (err) {
            resolve(
              NextResponse.json(
                { success: false, error: "Ödeme formu oluşturulamadı" },
                { status: 500 }
              )
            );
            return;
          }

          if (result.status === "success") {
            resolve(
              NextResponse.json({
                success: true,
                data: {
                  checkoutFormContent: result.checkoutFormContent,
                  token: result.token,
                },
              })
            );
          } else {
            resolve(
              NextResponse.json(
                { success: false, error: result.errorMessage || "Ödeme başlatılamadı" },
                { status: 400 }
              )
            );
          }
        }
      );
    });
  } catch (err: unknown) {
    console.error("Payment Start Error:", err);
    return NextResponse.json(
      { success: false, error: "Ödeme işlemi sırasında hata oluştu" },
      { status: 500 }
    );
  }
}
