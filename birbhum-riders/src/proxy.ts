import { NextResponse, type NextRequest } from "next/server";

/**
 * Quick gate for staff pages: no session cookie → go to the login page.
 * The signature is fully verified again inside every staff page and action.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!request.cookies.get("br_staff")?.value) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
