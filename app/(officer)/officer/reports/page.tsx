"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Report, ReportStatus, Session } from "../../../../lib/types";
import { fetchReports } from "../../../../lib/client/api";
import { getSession } from "../../../../lib/storage";
import { ReportCard } from "../../../../components/ReportCard";
import { StatusBadge } from "../../../../components/StatusBadge";

const STATUS_FILTERS: Array<{ value: "all" | ReportStatus; label: string }> = [
  { value: "all",         label: "Semua" },
  { value: "in_progress", label: "Diproses" },
  { value: "resolved",    label: "Selesai" },
  { value: "pending",     label: "Menunggu" },
];

export default function OfficerReportsPage() {
  const searchParams = useSearchParams();
  const [reports, setReports]   = useState<Report[]>([]);
  const [session, setSession]   = useState<Session | null>(null);
  const [loading, setLoading]   = useState(true);
  const [query, setQuery]       = useState("");

  const activeStatus = (searchParams.get("status") ?? "all") as "all" | ReportStatus;

  useEffect(() => {
    const s = getSession();
    setSession(s);
    const load = async () => {
      try {
        const data = await fetchReports({ status: activeStatus === "all" ? undefined : activeStatus });
        setReports(data);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [activeStatus]);

  // API sudah filter berdasarkan department petugas — client hanya filter by search query
  const filtered = reports.filter((r) => {
    return query.trim() === "" || r.title.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title">Daftar Laporan</h1>
        <p className="page-subtitle">
          Laporan yang ditugaskan ke{" "}
          <span className="font-semibold text-amber-600">
            {session?.department ?? "dinas Anda"}
          </span>
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status filter */}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
          {STATUS_FILTERS.map((f) => (
            <Link
              key={f.value}
              href={f.value === "all" ? "/officer/reports" : `/officer/reports?status=${f.value}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeStatus === f.value
                  ? "bg-amber-500 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Cari laporan..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input pl-9 text-sm h-9"
          />
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="card p-12 text-center text-sm text-slate-400">Memuat laporan...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <svg className="w-10 h-10 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm font-semibold text-slate-500">Tidak ada laporan ditemukan</p>
          <p className="text-xs text-slate-400 mt-1">Coba ubah filter atau kata kunci pencarian</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((report) => (
            <ReportCard key={report.id} report={report} href={`/officer/reports/${report.id}`} />
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <p className="text-xs text-slate-400 text-center">{filtered.length} laporan ditampilkan</p>
      )}
    </div>
  );
}
