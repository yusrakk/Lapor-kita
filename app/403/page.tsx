import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center space-y-5 max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-text">403</h1>
          <p className="text-lg font-semibold text-text mt-1">Akses Ditolak</p>
          <p className="text-sm text-slate-500 mt-2">Anda tidak memiliki izin untuk mengakses halaman ini. Pastikan Anda login dengan akun yang sesuai.</p>
        </div>
        <div className="flex justify-center gap-3">
          <Link href="/login" className="button-primary">Masuk Ulang</Link>
          <Link href="/" className="button-secondary">Beranda</Link>
        </div>
      </div>
    </div>
  );
}
