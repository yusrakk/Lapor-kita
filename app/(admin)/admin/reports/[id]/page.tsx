"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Category, Report, ReportStatus } from "../../../../../lib/types";
import { fetchCategories, fetchReport, updateReportStatus } from "../../../../../lib/client/api";
import { formatDateTime } from "../../../../../lib/utils";
import { SectionHeader } from "../../../../../components/SectionHeader";
import { StatusBadge } from "../../../../../components/StatusBadge";
import { EmptyState } from "../../../../../components/EmptyState";
import { InlineAlert } from "../../../../../components/InlineAlert";

const statusOptions: Array<{ value: ReportStatus; label: string }> = [
  { value: "pending", label: "Menunggu Verifikasi" },
  { value: "in_progress", label: "Diproses" },
  { value: "resolved", label: "Selesai" },
  { value: "rejected", label: "Ditolak" }
];

export default function AdminReportDetailPage() {
  const params = useParams<{ id: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<ReportStatus>("pending");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchReport(params.id);
        setReport(data);
        setStatus(data.status);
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
        description="Pastikan laporan tersedia di daftar admin."
        action={
          <Link href="/admin" className="button-secondary">
            Kembali ke Dashboard
          </Link>
        }
      />
    );
  }

  const category = categories.find((item) => item.id === report.categoryId);

  const handleUpdate = async () => {
    if (!note.trim()) {
      setMessage("Catatan wajib diisi sebelum memperbarui status.");
      return;
    }
    const updated = await updateReportStatus(report.id, {
      status,
      note,
      by: "Admin LaporKita"
    });
    setReport(updated);
    setNote("");
    setMessage("Status laporan berhasil diperbarui.");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Detail Laporan"
        subtitle={report.ticketNumber}
        action={<StatusBadge status={report.status} />}
      />

      {message ? <InlineAlert tone="success" message={message} /> : null}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Informasi Laporan</h3>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p>Judul: {report.title}</p>
              <p>Kategori: {category?.name}</p>
              <p>Lokasi: {report.address}</p>
              <p>Pelapor: {report.reporterName}</p>
              <p>Dibuat: {formatDateTime(report.createdAt)}</p>
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Foto Lampiran</h3>
            {report.attachments.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {report.attachments.map((attachment) => (
                  <div key={attachment.id} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {attachment.url ? (
                      <img
                        src={attachment.url}
                        alt={attachment.name}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-32 items-center justify-center px-4 text-center text-xs text-slate-500">
                        File lama belum memiliki data gambar.
                      </div>
                    )}
                    <div className="border-t border-slate-200 bg-white px-3 py-2">
                      <p className="truncate text-sm font-semibold text-text">{attachment.name}</p>
                      <p className="text-xs text-slate-500">{Math.ceil(attachment.size / 1024)} KB</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">Belum ada foto lampiran.</p>
            )}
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
          <div className="card space-y-4 p-5">
            <h3 className="text-sm font-semibold text-slate-500">Perbarui Status</h3>
            <select
              className="input"
              value={status}
              onChange={(event) => setStatus(event.target.value as ReportStatus)}
              aria-label="Pilih status laporan"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <textarea
              className="input min-h-[120px]"
              placeholder="Tambahkan catatan penanganan atau alasan penolakan"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <button type="button" onClick={handleUpdate} className="button-primary">
              Simpan Perubahan
            </button>
          </div>
          <Link href="/admin" className="button-secondary w-full">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
