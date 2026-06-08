import { NextRequest, NextResponse } from "next/server";

const ROLE_ROUTES: Array<{ prefix: string; allowed: string[] }> = [
  { prefix: "/dashboard", allowed: ["citizen"] },
  { prefix: "/reports",   allowed: ["citizen"] },
  { prefix: "/profile",   allowed: ["citizen"] },
  { prefix: "/admin",     allowed: ["admin", "superadmin"] },
  { prefix: "/officer",   allowed: ["officer", "superadmin"] },
];

const ROLE_HOME: Record<string, string> = {
  citizen:    "/dashboard",
  admin:      "/admin",
  superadmin: "/admin",
  officer:    "/officer",
};

const parseSession = (raw: string): { id: string; role: string } | null => {
  try {
    const parsed = JSON.parse(raw) as { id?: string; role?: string };
    if (parsed?.id && parsed?.role) return { id: parsed.id, role: parsed.role };
    return null;
  } catch {
    return null;
  }
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const route = ROLE_ROUTES.find((r) => pathname.startsWith(r.prefix));
  if (!route) return NextResponse.next();

  const raw = request.cookies.get("laporkita_session")?.value;

  // Tidak ada sesi → paksa login
  if (!raw) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const session = parseSession(raw);

  // Sesi invalid → paksa login
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Role tidak sesuai → redirect ke halaman home role mereka
  if (!route.allowed.includes(session.role)) {
    const home = ROLE_HOME[session.role] ?? "/login";
    return NextResponse.redirect(new URL(home, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/reports/:path*",
    "/profile/:path*",
    "/admin/:path*",
    "/officer/:path*",
  ],
};
