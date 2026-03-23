import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { JWT } from "next-auth/jwt";

export default withAuth(
  function middleware(request: NextRequest & { nextauth: { token: JWT | null } }) {
    const { token } = request.nextauth;
    const { pathname } = request.nextUrl;

    // ADMIN-only route
    if (pathname.startsWith("/settings/gym") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/workouts/:path*",
    "/nutrition/:path*",
    "/ai-coach/:path*",
    "/analytics/:path*",
    "/settings/:path*",
    "/onboarding",
    "/api/workouts/:path*",
    "/api/nutrition/:path*",
    "/api/ai/:path*",
    "/api/analytics/:path*",
    "/api/billing/:path*",
    "/api/gym/:path*",
    "/api/user/:path*",
    "/api/dashboard/:path*",
  ],
};
