"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Category, Report } from "../../../../lib/types";
import { fetchCategories, fetchReport } from "../../../../lib/client/api";
import { formatDateTime } from "../../../../lib/utils";
import { SectionHeader } from "../../../../components/SectionHeader";
import { StatusBadge } from "../../../../components/StatusBadge";
import { EmptyState } from "../../../../components/EmptyState";

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchReport(params.id);
        setReport(data);
        const cats = await fetchCategories();
        setCategories(cats);
      } catch {
        setReport(null);
      }
    };
    void load();
  }, [params.id]);

  if (!report) {
    return (
      <EmptyState
        title="Laporan tidak ditemukan"
        description="Pastikan ID laporan tersedia di riwayat Anda."
        action={
          <Link href="/reports" className="button-secondary">
            Kembali ke Riwayat
          </Link>
        }
      />
    );
  }

  const category = categories.find((item) => item.id === report.categoryId);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={report.title}
        subtitle={`Tiket ${report.ticketNumber}`}
        action={<StatusBadge status={report.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Deskripsi</h3>
            <p className="mt-2 text-sm text-slate-600">{report.description}</p>
            <div className="mt-4 grid gap-2 text-sm text-slate-500">
              <span>Kategori: {category?.name}</span>
              <span>Lokasi: {report.address}</span>
              <span>Koordinat: {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}</span>
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Riwayat Status</h3>
            <div className="mt-4 space-y-4">
              {report.history.map((item, index) => (
                <div key={`${item.status}-${index}`} className="border-l-2 border-slate-200 pl-4">
                  <p className="text-sm font-semibold text-text">{item.note}</p>
                  <p className="text-xs text-slate-500">
                    {item.by} • {formatDateTime(item.at)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Lampiran</h3>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              {report.attachments.length === 0 ? (
                <span>Tidak ada lampiran.</span>
              ) : (
                report.attachments.map((file) => (
                  <div key={file.id} className="rounded-lg border border-slate-200 px-3 py-2">
                    {file.name}
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Info Penanganan</h3>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p>Instansi: {report.assignedDepartment ?? "Belum ditetapkan"}</p>
              <p>Upvote: {report.upvoteCount}</p>
              <p>Terakhir diperbarui: {formatDateTime(report.updatedAt)}</p>
            </div>
          </div>
          <Link href="/reports" className="button-secondary w-full">
            Kembali ke Riwayat
          </Link>
        </div>
      </div>
    </div>
  );
}
