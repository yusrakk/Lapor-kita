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
  { value: "pending",     label: "Menunggu Verifikasi" },
  { value: "in_progress", label: "Diproses" },
  { value: "resolved",    label: "Selesai" },
  { value: "rejected",    label: "Ditolak" }
];

const getMapsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps?q=${lat},${lng}`;

export default function AdminReportDetailPage() {
  const params = useParams<{ id: string }>();
  const [report, setReport]     = useState<Report | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus]     = useState<ReportStatus>("pending");
  const [note, setNote]         = useState("");
  const [message, setMessage]   = useState<{ tone: "success" | "error"; text: string } | null>(null);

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

  const category      = categories.find((item) => item.id === report.categoryId);
  const citizenPhotos = report.attachments.filter((a) => !a.id.startsWith("proof-"));
  const proofPhotos   = report.attachments.filter((a) => a.id.startsWith("proof-"));
  const mapsUrl       = getMapsUrl(report.latitude, report.longitude);

  const handleUpdate = async () => {
    if (!note.trim()) {
      setMessage({ tone: "error", text: "Catatan wajib diisi sebelum memperbarui status." });
      return;
    }
    try {
      const updated = await updateReportStatus(report.id, {
        status,
        note,
        by: "Admin LaporKita"
      });
      setReport(updated);
      setNote("");
      setMessage({ tone: "success", text: "Status laporan berhasil diperbarui." });
    } catch {
      setMessage({ tone: "error", text: "Terjadi kesalahan. Silakan coba lagi." });
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Detail Laporan"
        subtitle={report.ticketNumber}
        action={<StatusBadge status={report.status} />}
      />

        {message && (
        <InlineAlert
          tone={message.tone === "error" ? "danger" : "success"}
          message={message.text}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          {/* Info laporan */}
          <div className="card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-500">Informasi Laporan</h3>
            <dl className="grid gap-2 text-sm">
              {([
                ["Judul",       report.title],
                ["Deskripsi",   report.description],
                ["Kategori",    category?.name ?? "—"],
                ["Dinas Tujuan",report.assignedDepartment ?? "Belum ditetapkan"],
                ["Pelapor",     report.reporterName],
                ["Dibuat",      formatDateTime(report.createdAt)],
                ["Diperbarui",  formatDateTime(report.updatedAt)],
              ] as [string, string][]).map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <dt className="w-28 flex-shrink-0 text-slate-400 font-medium">{label}</dt>
                  <dd className="text-slate-700 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Lokasi → Maps */}
          <div className="card p-5 space-y-2">
            <h3 className="text-sm font-semibold text-slate-500">Lokasi Kejadian</h3>
            <p className="text-sm text-slate-600">{report.address}</p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Buka di Google Maps
            </a>
            <p className="text-xs text-slate-400 mt-1">
              Koordinat: {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
            </p>
          </div>

          {/* Foto dari warga */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Foto dari Pelapor</h3>
            {citizenPhotos.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">Belum ada foto dari pelapor.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {citizenPhotos.map((attachment) => (
                  <div key={attachment.id} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {attachment.url ? (
                      <img src={attachment.url} alt={attachment.name} className="h-48 w-full object-cover" />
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
            )}
          </div>

          {/* Bukti penyelesaian dari petugas */}
          {proofPhotos.length > 0 && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-green-600 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Bukti Penyelesaian dari Petugas
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {proofPhotos.map((attachment) => (
                  <div key={attachment.id} className="overflow-hidden rounded-lg border border-green-200 bg-green-50">
                    {attachment.url ? (
                      <img src={attachment.url} alt={attachment.name} className="h-48 w-full object-cover" />
                    ) : (
                      <div className="flex h-32 items-center justify-center text-xs text-slate-400">
                        Tidak ada pratinjau
                      </div>
                    )}
                    <div className="border-t border-green-200 bg-white px-3 py-2">
                      <p className="truncate text-sm font-semibold text-text">{attachment.name}</p>
                      <p className="text-xs text-slate-500">{Math.ceil(attachment.size / 1024)} KB</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Riwayat status */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Riwayat Status</h3>
            <div className="mt-4 space-y-4">
              {report.history.length === 0 ? (
                <p className="text-sm text-slate-400">Belum ada riwayat.</p>
              ) : report.history.map((item, index) => (
                <div key={`${item.status}-${index}`} className="border-l-2 border-slate-200 pl-4">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={item.status} />
                  </div>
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
          {/* Update status */}
          <div className="card space-y-4 p-5">
            <h3 className="text-sm font-semibold text-slate-700">Perbarui Status</h3>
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
            <button type="button" onClick={handleUpdate} className="button-primary w-full">
              Simpan Perubahan
            </button>
          </div>

          <Link href="/admin/reports" className="button-secondary w-full">
            Kembali ke Daftar
          </Link>
        </div>
      </div>
    </div>
  );
}
