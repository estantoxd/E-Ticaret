// Next.js Middleware - Admin route koruması
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // Admin sayfalarına sadece ADMIN rolü erişebilir
    if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/giris", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Token varsa middleware'i çalıştır
      authorized: ({ token }) => !!token,
    },
  }
);

// Korunan route'lar
export const config = {
  matcher: ["/admin/:path*", "/siparislerim/:path*", "/odeme/:path*"],
};
