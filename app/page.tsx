import Link from "next/link";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

const features = [
  {
    icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    title: "Verifikasi Cepat",
    desc: "Laporan diverifikasi admin maksimal 1x24 jam setelah diterima sistem.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
    title: "Status Transparan",
    desc: "Pantau progres laporan secara real-time mulai dari diterima hingga selesai.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    title: "Koordinasi Dinas",
    desc: "Distribusi otomatis ke dinas terkait berdasarkan kategori laporan.",
    color: "bg-purple-50 text-purple-600",
  },
];

const steps = [
  { num: "01", title: "Daftar & Verifikasi", desc: "Buat akun dengan email atau nomor HP." },
  { num: "02", title: "Isi Formulir Laporan", desc: "Pilih kategori, lokasi, dan lampirkan foto bukti." },
  { num: "03", title: "Pantau Status", desc: "Lihat progres laporan di dashboard secara real-time." },
  { num: "04", title: "Laporan Selesai", desc: "Terima notifikasi saat masalah telah ditangani." },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-primary via-secondary to-blue-600 text-white">
          <div className="container-page py-20 lg:py-28">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-semibold backdrop-blur">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Platform Pengaduan Masyarakat Digital
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
                Laporkan Masalah, <span className="text-blue-200">Wujudkan Perubahan</span>
              </h1>
              <p className="text-lg text-blue-100 max-w-xl mx-auto">
                Kanal pengaduan transparan, cepat, dan terverifikasi. Laporkan masalah di lingkungan Anda dan pantau tindak lanjutnya secara nyata.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link href="/register" className="button bg-white text-primary font-bold hover:bg-blue-50 shadow-lg shadow-black/10 px-6 py-3">
                  Mulai Lapor Sekarang
                </Link>
                <Link href="/login" className="button border border-white/30 text-white hover:bg-white/10 px-6 py-3">
                  Masuk
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="container-page -mt-8">
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
            {[
              { label: "Waktu Respon", value: "< 3 Hari", sub: "Target 95% laporan" },
              { label: "Laporan Selesai", value: "85%", sub: "Dalam 14 hari kerja" },
              { label: "Pengguna Aktif", value: "1.200+", sub: "Per bulan" },
            ].map((s) => (
              <div key={s.label} className="card p-4 text-center shadow-md">
                <p className="text-xl font-extrabold text-primary">{s.value}</p>
                <p className="text-xs font-semibold text-text mt-0.5">{s.label}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="container-page py-20">
          <div className="text-center mb-12">
            <p className="text-sm font-bold uppercase tracking-widest text-secondary mb-2">Keunggulan</p>
            <h2 className="text-3xl font-bold text-text">Mengapa LaporKita?</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card p-6 space-y-3 hover:shadow-md transition-shadow">
                <div className={`w-11 h-11 rounded-2xl ${f.color} flex items-center justify-center`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={f.icon} />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-text">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="bg-slate-50 py-20">
          <div className="container-page">
            <div className="text-center mb-12">
              <p className="text-sm font-bold uppercase tracking-widest text-secondary mb-2">Cara Kerja</p>
              <h2 className="text-3xl font-bold text-text">4 Langkah Mudah</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {steps.map((s, i) => (
                <div key={s.num} className="relative">
                  {i < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-5 left-full w-full h-px bg-slate-200 z-0" />
                  )}
                  <div className="card p-5 relative z-10 space-y-2">
                    <span className="text-3xl font-extrabold text-slate-100">{s.num}</span>
                    <h3 className="text-sm font-bold text-text">{s.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="container-page py-20">
          <div className="card bg-gradient-to-br from-primary to-secondary text-white p-10 text-center space-y-5 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
            <h2 className="text-2xl font-extrabold relative z-10">Siap melaporkan masalah di sekitar Anda?</h2>
            <p className="text-blue-100 text-sm max-w-md mx-auto relative z-10">Bergabung bersama ribuan warga yang aktif berkontribusi untuk lingkungan yang lebih baik.</p>
            <div className="flex justify-center gap-3 relative z-10">
              <Link href="/register" className="button bg-white text-primary font-bold hover:bg-blue-50">Daftar Gratis</Link>
              <Link href="/login" className="button border border-white/30 text-white hover:bg-white/10">Sudah punya akun</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
