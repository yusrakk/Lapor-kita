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

const getMapsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps?q=${lat},${lng}`;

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
  const citizenPhotos = report.attachments.filter((a) => !a.id.startsWith("proof-"));
  const proofPhotos   = report.attachments.filter((a) => a.id.startsWith("proof-"));
  const mapsUrl       = getMapsUrl(report.latitude, report.longitude);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={report.title}
        subtitle={`Tiket ${report.ticketNumber}`}
        action={<StatusBadge status={report.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          {/* Deskripsi & Info */}
          <div className="card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-500">Deskripsi</h3>
            <p className="text-sm text-slate-600">{report.description}</p>
            <div className="mt-3 grid gap-2 text-sm text-slate-600">
              <span>Kategori: <span className="font-medium text-text">{category?.name}</span></span>
              <span>Dinas: <span className="font-medium text-text">{report.assignedDepartment ?? "Belum ditetapkan"}</span></span>
            </div>
          </div>

          {/* Lokasi → shareable Maps link */}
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

          {/* Foto dari pelapor */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Foto Laporan Anda</h3>
            {citizenPhotos.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">Tidak ada foto lampiran.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {citizenPhotos.map((file) => (
                  <div key={file.id} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {file.url ? (
                      <img src={file.url} alt={file.name} className="h-40 w-full object-cover" />
                    ) : (
                      <div className="flex h-32 items-center justify-center text-xs text-slate-400">Tidak ada pratinjau</div>
                    )}
                    <div className="border-t border-slate-200 bg-white px-3 py-2">
                      <p className="truncate text-xs font-semibold text-text">{file.name}</p>
                      <p className="text-xs text-slate-400">{Math.ceil(file.size / 1024)} KB</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Foto bukti penyelesaian dari petugas */}
          {proofPhotos.length > 0 && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-green-600 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Bukti Penyelesaian dari Petugas
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {proofPhotos.map((file) => (
                  <div key={file.id} className="overflow-hidden rounded-lg border border-green-200 bg-green-50">
                    {file.url ? (
                      <img src={file.url} alt={file.name} className="h-40 w-full object-cover" />
                    ) : (
                      <div className="flex h-32 items-center justify-center text-xs text-slate-400">Tidak ada pratinjau</div>
                    )}
                    <div className="border-t border-green-200 bg-white px-3 py-2">
                      <p className="truncate text-xs font-semibold text-text">{file.name}</p>
                      <p className="text-xs text-slate-400">{Math.ceil(file.size / 1024)} KB</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Riwayat status */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Riwayat Status</h3>
            {report.history.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">Belum ada riwayat status.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {report.history.map((item, index) => (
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
            )}
          </div>
        </div>

        <div className="space-y-4">
          {/* Info penanganan */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Info Penanganan</h3>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p>Instansi: <span className="font-medium text-text">{report.assignedDepartment ?? "Belum ditetapkan"}</span></p>
              <p>Upvote: <span className="font-medium text-text">{report.upvoteCount}</span></p>
              <p>Dibuat: {formatDateTime(report.createdAt)}</p>
              <p>Terakhir diperbarui: {formatDateTime(report.updatedAt)}</p>
              {report.resolvedAt && (
                <p>Diselesaikan: <span className="text-green-600 font-medium">{formatDateTime(report.resolvedAt)}</span></p>
              )}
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
