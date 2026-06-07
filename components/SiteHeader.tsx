"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSession, clearSession } from "../lib/storage";
import { Session } from "../lib/types";

export const SiteHeader = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setSession(getSession());
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dashboardHref = session?.role === "citizen" || session?.role === "officer"
    ? "/dashboard"
    : session?.role === "admin" || session?.role === "superadmin"
    ? "/admin"
    : "/dashboard";

  return (
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur transition-shadow duration-200 ${scrolled ? "shadow-soft" : "border-b border-slate-100"}`}>
      <div className="container-page flex items-center justify-between py-3.5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-primary">LaporKita</span>
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          <Link href="/" className="hidden sm:block px-3 py-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-50 font-medium transition-colors">
            Beranda
          </Link>
          {session ? (
            <>
              <Link href={dashboardHref} className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-50 font-medium transition-colors">
                Dashboard
              </Link>
              <button onClick={() => { clearSession(); window.location.href = "/"; }}
                className="button-secondary button-sm">
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-50 font-medium transition-colors">
                Masuk
              </Link>
              <Link href="/register" className="button-primary button-sm">
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
