import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((req: NextRequest) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  // Auth-required user routes
  const protectedUserRoutes = ["/cart", "/checkout", "/orders"];

  // Admin-only routes
  const adminRoutes = ["/admin"];

  // 🔒 Protect user routes
  if (protectedUserRoutes.some((route) => pathname.startsWith(route))) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // 🛡️ Protect admin routes
  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (user.role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/cart", "/checkout", "/orders/:path*", "/admin/:path*"],
};
