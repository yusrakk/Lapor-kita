export const SiteFooter = () => (
  <footer className="border-t border-slate-100 bg-white mt-auto">
    <div className="container-page py-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
          </svg>
        </div>
        <span className="text-sm font-bold text-primary">LaporKita</span>
      </div>
      <p className="text-xs text-slate-400">2026 LaporKita. Platform pengaduan masyarakat digital.</p>
    </div>
  </footer>
);
