import { NextRequest, NextResponse } from "next/server";

// Route access rules per role
const ROLE_ACCESS: Record<string, string[]> = {
  superadmin: ["/admin", "/admin/reports", "/admin/analytics", "/admin/users", "/dashboard", "/reports"],
  admin:      ["/admin", "/admin/reports", "/admin/analytics", "/dashboard", "/reports"],
  officer:    ["/officer", "/officer/reports", "/dashboard", "/reports"],
  citizen:    ["/dashboard", "/reports"],
};

// Which top-level paths require auth
const PROTECTED_PREFIXES = ["/dashboard", "/reports", "/admin", "/officer"];
const ADMIN_PREFIXES     = ["/admin"];
const OFFICER_PREFIXES   = ["/officer"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip non-protected routes
  const needsAuth = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  // Read session cookie
  const sessionCookie = request.cookies.get("laporkita_session")?.value;
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  let session: { id: string; name: string; role: string; email: string } | null = null;
  try {
    session = JSON.parse(decodeURIComponent(sessionCookie));
  } catch {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const role = session.role as string;
  const allowed = ROLE_ACCESS[role] ?? [];

  // Admin-only area
  if (ADMIN_PREFIXES.some((p) => pathname.startsWith(p))) {
    if (role !== "admin" && role !== "superadmin") {
      return NextResponse.redirect(new URL("/403", request.url));
    }
  }

  // Officer-only area
  if (OFFICER_PREFIXES.some((p) => pathname.startsWith(p))) {
    if (role !== "officer" && role !== "superadmin") {
      return NextResponse.redirect(new URL("/403", request.url));
    }
  }

  // General check
  const hasAccess = allowed.some((p) => pathname.startsWith(p));
  if (!hasAccess) {
    return NextResponse.redirect(new URL("/403", request.url));
  }

  // Inject role header for server components
  const headers = new Headers(request.headers);
  headers.set("x-user-role", role);
  headers.set("x-user-id", session.id);
  headers.set("x-user-name", session.name);

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/dashboard/:path*", "/reports/:path*", "/admin/:path*", "/officer/:path*"],
};
