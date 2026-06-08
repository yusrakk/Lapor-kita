"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "../../components/SiteHeader";
import { SiteFooter } from "../../components/SiteFooter";
import { setSession } from "../../lib/storage";
import { login } from "../../lib/client/api";
import { validateEmail, validatePhone, required } from "../../lib/validators";

const DEMO_ACCOUNTS = [
  { role: "Masyarakat", email: "user@laporkita.id",              password: "user123",          color: "bg-blue-50 border-blue-200 text-blue-800",   dot: "bg-blue-500" },
  { role: "Admin",       email: "admin@laporkita.id",             password: "admin123",         color: "bg-purple-50 border-purple-200 text-purple-800", dot: "bg-purple-500" },
];

const OFFICER_ACCOUNTS = [
  { dept: "Dinas PU",          email: "officer.dpu@laporkita.id",        password: "dpu123" },
  { dept: "DLH",               email: "officer.dlh@laporkita.id",        password: "dlh123" },
  { dept: "Satpol PP",         email: "officer.satpol@laporkita.id",     password: "satpol123" },
  { dept: "Dinas Perhubungan", email: "officer.dishub@laporkita.id",     password: "dishub123" },
  { dept: "Diskominfo",        email: "officer.diskominfo@laporkita.id", password: "diskominfo123" },
  { dept: "BPBD",              email: "officer.bpbd@laporkita.id",       password: "bpbd123" },
];

export default function LoginPage() {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showOfficers, setShowOfficers] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEmail = validateEmail(identity);
    const isPhone = validatePhone(identity);
    if (!isEmail && !isPhone) { setError("Masukkan email atau nomor HP yang valid."); return; }
    if (!required(password))  { setError("Password wajib diisi."); return; }
    setError(null);
    setLoading(true);
    try {
      const session = await login(identity, password);
      setSession(session);
      if (session.role === "citizen")       window.location.href = "/dashboard";
      else if (session.role === "officer")  window.location.href = "/officer";
      else                                  window.location.href = "/admin";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email: string, pw: string) => {
    setIdentity(email);
    setPassword(pw);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-5">
          {/* Header */}
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-text">Masuk ke LaporKita</h1>
            <p className="text-sm text-slate-500 mt-1">Gunakan email atau nomor HP Anda</p>
          </div>

          {/* Form */}
          <div className="card p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="identity" className="label">Email / Nomor HP</label>
                <input id="identity" value={identity} onChange={(e) => setIdentity(e.target.value)}
                  className="input" placeholder="contoh@email.com atau 0812xxxxxxx" required />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="label">Password</label>
                <div className="relative">
                  <input id="password" type={showPassword ? "text" : "password"} value={password}
                    onChange={(e) => setPassword(e.target.value)} className="input pr-10" placeholder="Masukkan password" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {showPassword
                        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      }
                    </svg>
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="button-primary w-full">
                {loading ? (
                  <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg> Memproses...</>
                ) : "Masuk"}
              </button>
            </form>

            <div className="text-center text-sm text-slate-500">
              Belum punya akun?{" "}
              <Link href="/register" className="font-semibold text-primary hover:underline">Daftar sekarang</Link>
            </div>
          </div>

          {/* Demo accounts */}
          <div className="card p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Akun Demo — Klik untuk isi otomatis</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.role} onClick={() => fillDemo(acc.email, acc.password)}
                  className={`border rounded-xl p-2.5 text-left transition-all hover:scale-[1.02] active:scale-95 ${acc.color}`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${acc.dot}`} />
                    <span className="text-xs font-bold">{acc.role}</span>
                  </div>
                  <p className="text-[10px] font-mono opacity-80 truncate">{acc.email}</p>
                  <p className="text-[10px] font-mono opacity-60">{acc.password}</p>
                </button>
              ))}
            </div>

            {/* Officer accounts - collapsible */}
            <div>
              <button
                type="button"
                onClick={() => setShowOfficers(!showOfficers)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Akun Petugas Dinas (6 dinas)
                </span>
                <svg className={`w-3.5 h-3.5 transition-transform ${showOfficers ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {showOfficers && (
                <div className="mt-2 grid gap-1.5">
                  {OFFICER_ACCOUNTS.map((acc) => (
                    <button key={acc.dept} onClick={() => fillDemo(acc.email, acc.password)}
                      className="border border-amber-200 rounded-xl p-2.5 text-left bg-amber-50 hover:bg-amber-100 transition-colors flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-amber-800">{acc.dept}</span>
                        <p className="text-[10px] font-mono text-amber-700 opacity-80 mt-0.5">{acc.email}</p>
                      </div>
                      <span className="text-[10px] font-mono text-amber-600 bg-amber-100 px-2 py-0.5 rounded-lg">{acc.password}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
