import { NextResponse } from "next/server";

export function middleware(req) {
  const isLogin = req.cookies.get("isLogin"); // ambil cookie isLogin
  const { pathname } = req.nextUrl;

  // proteksi semua route dashboard
  if (pathname.startsWith("/dashboard") && !isLogin) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

// Terapkan middleware hanya untuk route tertentu
export const config = {
  matcher: ["/dashboard/:path*"], // semua route di dashboard
};
