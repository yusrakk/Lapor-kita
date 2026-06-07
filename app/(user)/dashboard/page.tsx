"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Report } from "../../../lib/types";
import { fetchReports, fetchStats } from "../../../lib/client/api";
import { StatCard } from "../../../components/StatCard";
import { SectionHeader } from "../../../components/SectionHeader";
import { ReportCard } from "../../../components/ReportCard";
import { EmptyState } from "../../../components/EmptyState";

export default function DashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);

  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });

  useEffect(() => {
    const load = async () => {
      const data = await fetchReports();
      setReports(data);
      const summary = await fetchStats();
      setStats(summary);
    };
    void load();
  }, []);

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Ringkasan Laporan"
        subtitle="Pantau laporan yang sedang berjalan."
        action={
          <Link href="/reports/new" className="button-primary">
            Buat Laporan
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Laporan" value={stats.total} />
        <StatCard label="Menunggu Verifikasi" value={stats.pending} />
        <StatCard label="Sedang Diproses" value={stats.inProgress} />
        <StatCard label="Selesai" value={stats.resolved} />
      </div>

      <div className="space-y-4">
        <SectionHeader title="Laporan Terbaru" subtitle="5 laporan terakhir Anda." />
        {reports.length === 0 ? (
          <EmptyState
            title="Belum ada laporan"
            description="Mulai buat laporan pertama Anda untuk mendapatkan tindak lanjut."
            action={
              <Link href="/reports/new" className="button-primary">
                Buat Laporan
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {reports.slice(0, 4).map((report) => (
              <ReportCard key={report.id} report={report} href={`/reports/${report.id}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
