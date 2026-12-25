import { NextResponse, type NextRequest } from "next/server";

/**
 * Quick gate for private pages: with no session cookie, go to the login page.
 * The session itself is verified again inside every private page and action.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/account") {
    return request.cookies.get("br_account")?.value ? NextResponse.next() : NextResponse.redirect(new URL("/account/login", request.url));
  }
  if (pathname === "/admin/login") return NextResponse.next();
  if (!request.cookies.get("br_staff")?.value) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/account", "/admin", "/admin/:path*"],
};
