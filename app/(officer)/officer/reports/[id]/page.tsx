"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Category, Report } from "../../../../../lib/types";
import { fetchCategories, fetchReport, updateReportStatus } from "../../../../../lib/client/api";
import { getSession } from "../../../../../lib/storage";
import { formatDateTime } from "../../../../../lib/utils";
import { SectionHeader } from "../../../../../components/SectionHeader";
import { StatusBadge } from "../../../../../components/StatusBadge";
import { InlineAlert } from "../../../../../components/InlineAlert";
import { EmptyState } from "../../../../../components/EmptyState";

// ─── Helpers ────────────────────────────────────────────────────────────────

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });


// ─── Maps URL ────────────────────────────────────────────────────────────────
const getMapsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps?q=${lat},${lng}`;

// ─── Main ────────────────────────────────────────────────────────────────────

export default function OfficerReportDetailPage() {
  const params   = useParams<{ id: string }>();
  const fileRef  = useRef<HTMLInputElement>(null);

  const [report,       setReport]       = useState<Report | null>(null);
  const [categories,   setCategories]   = useState<Category[]>([]);
  const [note,         setNote]         = useState("");
  const [message,      setMessage]      = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [submitting,   setSubmitting]   = useState(false);
  const [previewFiles, setPreviewFiles] = useState<{ file: File; dataUrl: string }[]>([]);

  const session = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("laporkita_session_v1") ?? "null") : null;

  useEffect(() => {
    const load = async () => {
      try {
        const [data, cats] = await Promise.all([fetchReport(params.id), fetchCategories()]);
        setReport(data);
        setCategories(cats);
      } catch {
        setReport(null);
      }
    };
    void load();
  }, [params.id]);

  // ── Handle file selection ──────────────────────────────────────────────────
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const validFiles = files.filter((f) => f.type.startsWith("image/") && f.size <= 5 * 1024 * 1024);
    const previews = await Promise.all(
      validFiles.map(async (file) => ({ file, dataUrl: await readFileAsDataUrl(file) }))
    );
    setPreviewFiles((prev) => [...prev, ...previews].slice(0, 5)); // max 5 foto
  };

  const removePreview = (index: number) => {
    setPreviewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Submit selesai + bukti ─────────────────────────────────────────────────
  const handleResolve = async () => {
    if (!note.trim()) {
      setMessage({ tone: "danger", text: "Catatan penyelesaian wajib diisi." });
      return;
    }
    if (previewFiles.length === 0) {
      setMessage({ tone: "danger", text: "Lampirkan minimal 1 foto bukti penyelesaian." });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      // Build new attachments from images
      const newAttachments = previewFiles.map((pf, i) => ({
        id:   `proof-${Date.now()}-${i}`,
        name: pf.file.name,
        size: pf.file.size,
        url:  pf.dataUrl,
        type: pf.file.type,
      }));

      // Update status to resolved first
      const updated = await updateReportStatus(report!.id, {
        status: "resolved",
        note:   note.trim(),
        by:     session?.name ?? "Petugas",
      });

      // Append proof attachments via PATCH report
      const withProof = await fetch(`/api/reports/${report!.id}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          attachments: [...(updated.attachments ?? []), ...newAttachments],
        }),
      }).then((r) => r.json() as Promise<{ data: Report }>);

      setReport(withProof.data);
      setNote("");
      setPreviewFiles([]);
      setMessage({ tone: "success", text: "Laporan berhasil ditandai selesai dan bukti telah dilampirkan." });
    } catch {
      setMessage({ tone: "danger", text: "Terjadi kesalahan. Silakan coba lagi." });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Guard ─────────────────────────────────────────────────────────────────
  if (!report) {
    return (
      <EmptyState
        title="Laporan tidak ditemukan"
        description="Pastikan laporan tersedia di daftar petugas."
        action={
          <Link href="/officer/reports" className="button-secondary">
            Kembali ke Daftar
          </Link>
        }
      />
    );
  }

  const category   = categories.find((c) => c.id === report.categoryId);
  const isResolved = report.status === "resolved";

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Detail Laporan"
        subtitle={report.ticketNumber}
        action={<StatusBadge status={report.status} />}
      />

      {message && <InlineAlert tone={message.tone} message={message.text} />}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* ── Left ── */}
        <div className="space-y-4">
          {/* Info */}
          <div className="card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-500">Informasi Laporan</h3>
            <dl className="grid gap-2 text-sm">
              {[
                ["Judul",     report.title],
                ["Deskripsi", report.description],
                ["Kategori",  category?.name ?? "—"],
                ["Dinas",     report.assignedDepartment ?? "—"],

                ["Pelapor",   report.reporterName],
                ["Dibuat",    formatDateTime(report.createdAt)],
                ["Diperbarui",formatDateTime(report.updatedAt)],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <dt className="w-28 flex-shrink-0 text-slate-400 font-medium">{label}</dt>
                  <dd className="text-slate-700 break-words">{value}</dd>
                </div>
              ))}
            </dl>
            {/* Tampilkan lokasi + link Maps */}
            <div className="flex gap-2 text-sm">
              <dt className="w-28 flex-shrink-0 text-slate-400 font-medium">Lokasi</dt>
              <dd className="text-slate-700">
                <span className="block">{report.address}</span>
                <a
                  href={getMapsUrl(report.latitude, report.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-1 text-blue-600 text-xs font-semibold hover:underline"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Buka di Google Maps
                </a>
              </dd>
            </div>
          </div>

          {/* Lampiran warga */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-500">Foto dari Pelapor</h3>
            {report.attachments.filter((a) => !a.id.startsWith("proof-")).length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {report.attachments
                  .filter((a) => !a.id.startsWith("proof-"))
                  .map((attachment) => (
                    <div key={attachment.id} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                      {attachment.url ? (
                        <img src={attachment.url} alt={attachment.name} className="h-40 w-full object-cover" />
                      ) : (
                        <div className="flex h-32 items-center justify-center text-xs text-slate-400">
                          Tidak ada pratinjau
                        </div>
                      )}
                      <div className="border-t border-slate-200 bg-white px-3 py-2">
                        <p className="truncate text-xs font-semibold text-text">{attachment.name}</p>
                        <p className="text-xs text-slate-400">{Math.ceil(attachment.size / 1024)} KB</p>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">Tidak ada foto dari pelapor.</p>
            )}
          </div>

          {/* Bukti penyelesaian yang sudah ada */}
          {report.attachments.filter((a) => a.id.startsWith("proof-")).length > 0 && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-green-600 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Bukti Penyelesaian
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {report.attachments
                  .filter((a) => a.id.startsWith("proof-"))
                  .map((attachment) => (
                    <div key={attachment.id} className="overflow-hidden rounded-lg border border-green-200 bg-green-50">
                      {attachment.url ? (
                        <img src={attachment.url} alt={attachment.name} className="h-40 w-full object-cover" />
                      ) : (
                        <div className="flex h-32 items-center justify-center text-xs text-slate-400">
                          Tidak ada pratinjau
                        </div>
                      )}
                      <div className="border-t border-green-200 bg-white px-3 py-2">
                        <p className="truncate text-xs font-semibold text-text">{attachment.name}</p>
                        <p className="text-xs text-slate-400">{Math.ceil(attachment.size / 1024)} KB</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Riwayat */}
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
                    <p className="text-sm text-text font-medium">{item.note}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {item.by} • {formatDateTime(item.at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Selesaikan Laporan ── */}
        <div className="space-y-4">
          {isResolved ? (
            <div className="card p-5 space-y-3 bg-green-50 border-green-200">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-sm font-semibold text-green-700">Laporan Sudah Selesai</h3>
              </div>
              <p className="text-xs text-green-600">
                Laporan ini sudah ditandai selesai dan bukti telah dilampirkan.
              </p>
              {report.resolvedAt && (
                <p className="text-xs text-green-500">Diselesaikan pada: {formatDateTime(report.resolvedAt)}</p>
              )}
            </div>
          ) : (
            <div className="card p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-700">Tandai Selesai</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Isi catatan dan lampirkan foto bukti penyelesaian laporan.
                </p>
              </div>

              {/* Catatan */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">
                  Catatan Penyelesaian <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="input min-h-[100px] text-sm"
                  placeholder="Jelaskan tindakan yang telah dilakukan..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              {/* Upload bukti */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">
                  Foto Bukti Penyelesaian <span className="text-red-500">*</span>
                  <span className="text-slate-400 font-normal ml-1">(maks. 5 foto, maks. 5MB/foto)</span>
                </label>

                {/* Drop area */}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-200 rounded-xl p-5 text-center hover:border-amber-400 hover:bg-amber-50 transition-colors"
                >
                  <svg className="w-8 h-8 text-slate-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-xs text-slate-500">Klik untuk pilih foto bukti</p>
                  <p className="text-xs text-slate-400 mt-0.5">JPG, PNG, WebP</p>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {/* Previews */}
                {previewFiles.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {previewFiles.map((pf, i) => (
                      <div key={i} className="relative group overflow-hidden rounded-lg border border-slate-200">
                        <img src={pf.dataUrl} alt={pf.file.name} className="h-28 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePreview(i)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                        <div className="px-2 py-1.5 bg-white border-t border-slate-100">
                          <p className="text-[10px] text-slate-500 truncate">{pf.file.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="button"
                onClick={handleResolve}
                disabled={submitting}
                className="button-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Menyimpan...
                  </span>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Tandai Selesai &amp; Lampirkan Bukti
                  </>
                )}
              </button>
            </div>
          )}

          <Link href="/officer/reports" className="button-secondary w-full">
            Kembali ke Daftar
          </Link>
        </div>
      </div>
    </div>
  );
}
