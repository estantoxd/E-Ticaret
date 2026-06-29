// İyzico Callback API - Ödeme sonucu
import { NextResponse } from "next/server";
import iyzipay from "@/lib/iyzico";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const token = formData.get("token") as string;

    if (!token) {
      return NextResponse.redirect(new URL("/odeme?error=token_missing", request.url));
    }

    // İyzico'dan ödeme sonucunu al
    return new Promise<NextResponse>((resolve) => {
      iyzipay.checkoutForm.retrieve(
        { locale: "TR", token },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async (err: any, result: any) => {
          if (err) {
            resolve(NextResponse.redirect(new URL("/odeme?error=payment_failed", request.url)));
            return;
          }

          if (result.status === "success" && result.paymentStatus === "SUCCESS") {
            // Ödeme başarılı - siparişi güncelle
            const basketId = result.basketId;

            await prisma.order.update({
              where: { id: basketId },
              data: {
                status: "PAID",
                paymentId: result.paymentId,
              },
            });

            resolve(
              NextResponse.redirect(
                new URL(`/siparislerim?success=true&order=${basketId}`, request.url)
              )
            );
          } else {
            resolve(
              NextResponse.redirect(
                new URL("/odeme?error=payment_declined", request.url)
              )
            );
          }
        }
      );
    });
  } catch {
    return NextResponse.redirect(new URL("/odeme?error=unknown", request.url));
  }
}
