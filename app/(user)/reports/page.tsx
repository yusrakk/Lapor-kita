"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Report, ReportStatus } from "../../../lib/types";
import { fetchReports } from "../../../lib/client/api";
import { SectionHeader } from "../../../components/SectionHeader";
import { ReportTableRow } from "../../../components/ReportTableRow";
import { EmptyState } from "../../../components/EmptyState";
import { ReportCard } from "../../../components/ReportCard";

const statusOptions: Array<{ value: ReportStatus | "all"; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu Verifikasi" },
  { value: "in_progress", label: "Diproses" },
  { value: "resolved", label: "Selesai" },
  { value: "rejected", label: "Ditolak" }
];

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReportStatus | "all">("all");

  useEffect(() => {
    const load = async () => {
      const data = await fetchReports();
      setReports(data);
    };
    void load();
  }, []);

  const filtered = useMemo(() => {
    return reports.filter((report) => {
      const matchesStatus = status === "all" || report.status === status;
      const matchesQuery = report.title.toLowerCase().includes(query.toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [reports, query, status]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Riwayat Laporan"
        subtitle="Cari laporan berdasarkan judul atau status."
        action={
          <Link href="/reports/new" className="button-primary">
            Buat Laporan
          </Link>
        }
      />

      <div className="card flex flex-col gap-4 p-5 md:flex-row md:items-center">
        <input
          className="input"
          placeholder="Cari judul laporan"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          className="input md:max-w-xs"
          value={status}
          onChange={(event) => setStatus(event.target.value as ReportStatus | "all")}
          aria-label="Filter status laporan"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Laporan tidak ditemukan"
          description="Coba gunakan kata kunci lain atau ubah filter status."
          action={
            <Link href="/reports/new" className="button-primary">
              Buat Laporan
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-3 md:hidden">
            {filtered.map((report) => (
              <ReportCard key={report.id} report={report} href={`/reports/${report.id}`} />
            ))}
          </div>
          <div className="card hidden overflow-hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Tiket</th>
                  <th className="px-4 py-3">Judul</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((report) => (
                  <ReportTableRow key={report.id} report={report} href={`/reports/${report.id}`} />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
