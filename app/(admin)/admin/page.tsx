"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Report } from "../../../lib/types";
import { fetchReports, fetchStats } from "../../../lib/client/api";
import { StatCard } from "../../../components/StatCard";
import { ReportTableRow } from "../../../components/ReportTableRow";
import { StatusBadge } from "../../../components/StatusBadge";
import { getSession } from "../../../lib/storage";
import { Session } from "../../../lib/types";

export default function AdminDashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    setSession(getSession());
    const load = async () => {
      const [data, summary] = await Promise.all([fetchReports(), fetchStats()]);
      setReports(data);
      setStats(summary);
    };
    void load();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Dashboard Admin</h1>
          <p className="page-subtitle">Halo, {session?.name ?? "Admin"} — Ringkasan laporan hari ini.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/users" className="button-secondary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Kelola Pengguna
          </Link>
          <Link href="/admin/analytics" className="button-secondary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Analitik
          </Link>
          <Link href="/admin/reports" className="button-primary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Kelola Laporan
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Laporan" value={stats.total}
          icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" color="slate" />
        <StatCard label="Laporan Baru" value={stats.pending} helper="Menunggu verifikasi"
          icon="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" color="amber" />
        <StatCard label="Diproses" value={stats.inProgress} helper="Sedang ditangani dinas"
          icon="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" color="blue" />
        <StatCard label="Selesai" value={stats.resolved} helper="Berhasil diselesaikan"
          icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" color="green" />
      </div>

      {/* Pending alert */}
      {stats.pending > 0 && (
        <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-5 py-4">
          <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-800">Ada {stats.pending} laporan menunggu verifikasi</p>
            <p className="text-xs text-amber-600 mt-0.5">Segera tinjau dan verifikasi laporan yang masuk.</p>
          </div>
          <Link href="/admin/reports?status=pending" className="ml-auto button button-sm bg-amber-600 text-white hover:bg-amber-700">
            Tinjau
          </Link>
        </div>
      )}

      {/* Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-text">Laporan Masuk</h2>
            <p className="text-sm text-slate-500">6 laporan terbaru</p>
          </div>
          <Link href="/admin/reports" className="button-ghost button-sm">Lihat semua</Link>
        </div>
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
              {reports.slice(0, 6).map((report) => (
                <ReportTableRow key={report.id} report={report} href={`/admin/reports/${report.id}`} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
