"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Report, Session } from "../../../lib/types";
import { fetchReports } from "../../../lib/client/api";
import { getSession } from "../../../lib/storage";
import { StatCard } from "../../../components/StatCard";
import { ReportTableRow } from "../../../components/ReportTableRow";

export default function OfficerDashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = getSession();
    setSession(s);
    const load = async () => {
      try {
        const data = await fetchReports();
        setReports(data);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  // API sudah filter by department, tidak perlu filter lagi di client
  const myReports = reports;

  const inProgress = myReports.filter((r) => r.status === "in_progress");
  const resolved   = myReports.filter((r) => r.status === "resolved");
  const pending    = myReports.filter((r) => r.status === "pending");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Dashboard Petugas</h1>
          <p className="page-subtitle">
            Halo, <span className="font-semibold text-amber-600">{session?.name ?? "Petugas"}</span>
            {session?.department && (
              <> — <span className="text-slate-600">{session.department}</span></>
            )}
          </p>
        </div>
        <Link href="/officer/reports" className="button-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Lihat Semua Laporan
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Laporan Masuk"
          value={myReports.length}
          icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          color="slate"
        />
        <StatCard
          label="Sedang Diproses"
          value={inProgress.length}
          helper="Laporan dalam penanganan"
          icon="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          color="blue"
        />
        <StatCard
          label="Selesai Ditangani"
          value={resolved.length}
          helper="Laporan berhasil diselesaikan"
          icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          color="green"
        />
      </div>

      {/* Alert laporan in_progress */}
      {inProgress.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl bg-blue-50 border border-blue-200 px-5 py-4">
          <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-blue-800">
              {inProgress.length} laporan sedang dalam penanganan
            </p>
            <p className="text-xs text-blue-600 mt-0.5">
              Segera selesaikan dan lampirkan bukti penanganan.
            </p>
          </div>
          <Link href="/officer/reports?status=in_progress" className="ml-auto button button-sm bg-blue-600 text-white hover:bg-blue-700">
            Tinjau
          </Link>
        </div>
      )}

      {/* Laporan terbaru */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-text">Laporan Terbaru</h2>
            <p className="text-sm text-slate-500">5 laporan terbaru yang masuk</p>
          </div>
          <Link href="/officer/reports" className="button-ghost button-sm">Lihat semua</Link>
        </div>

        {loading ? (
          <div className="card p-8 text-center text-sm text-slate-400">Memuat laporan...</div>
        ) : myReports.length === 0 ? (
          <div className="card p-8 text-center text-sm text-slate-400">
            Belum ada laporan yang ditugaskan ke dinas Anda.
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-th">Tiket</th>
                  <th className="table-th">Judul</th>
                  <th className="table-th hidden md:table-cell">Tanggal</th>
                  <th className="table-th">Status</th>
                  <th className="table-th" />
                </tr>
              </thead>
              <tbody>
                {myReports.slice(0, 5).map((report) => (
                  <ReportTableRow
                    key={report.id}
                    report={report}
                    href={`/officer/reports/${report.id}`}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
