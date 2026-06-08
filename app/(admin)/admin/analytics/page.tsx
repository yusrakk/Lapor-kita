"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

// ────────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────────
type AnalyticsData = {
  summary: {
    total: number;
    totalClosed: number;
    resolutionRate: number;
    avgResolutionDays: number | null;
    activeUsers: number;
  };
  statusCounts: {
    pending: number;
    in_progress: number;
    resolved: number;
    rejected: number;
    draft: number;
  };
  categoryStats: Array<{ id: number; name: string; department: string; count: number }>;
  monthlyStats: Array<{ label: string; count: number }>;
  departmentStats: Array<{ name: string; count: number }>;
  topReporters: Array<{ name: string; count: number }>;
  generatedAt: string;
};

// ────────────────────────────────────────────────────────────────
// Warna status
// ────────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending:     { label: "Menunggu",  color: "#f59e0b", bg: "#fef3c7" },
  in_progress: { label: "Diproses", color: "#3b82f6", bg: "#dbeafe" },
  resolved:    { label: "Selesai",  color: "#10b981", bg: "#d1fae5" },
  rejected:    { label: "Ditolak",  color: "#ef4444", bg: "#fee2e2" },
  draft:       { label: "Draft",    color: "#94a3b8", bg: "#f1f5f9" },
};

// ────────────────────────────────────────────────────────────────
// Mini SVG Bar Chart
// ────────────────────────────────────────────────────────────────
function BarChart({
  data,
  color = "#6366f1",
}: {
  data: Array<{ label: string; value: number }>;
  color?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const W = 560;
  const H = 180;
  const PADDING = { top: 20, right: 10, bottom: 50, left: 36 };
  const chartW = W - PADDING.left - PADDING.right;
  const chartH = H - PADDING.top - PADDING.bottom;
  const barW = Math.max(8, (chartW / data.length) * 0.6);
  const gap = chartW / data.length;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-label="Bar chart">
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
        const y = PADDING.top + chartH * (1 - frac);
        const val = Math.round(max * frac);
        return (
          <g key={frac}>
            <line
              x1={PADDING.left} x2={W - PADDING.right}
              y1={y} y2={y}
              stroke="#e2e8f0" strokeWidth="1"
            />
            <text x={PADDING.left - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
              {val}
            </text>
          </g>
        );
      })}

      {/* Bars */}
      {data.map((d, i) => {
        const barH = (d.value / max) * chartH;
        const x = PADDING.left + i * gap + (gap - barW) / 2;
        const y = PADDING.top + chartH - barH;
        return (
          <g key={d.label}>
            <rect
              x={x} y={y}
              width={barW} height={Math.max(2, barH)}
              rx="3" fill={color} opacity="0.85"
            />
            {d.value > 0 && (
              <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="10" fill={color} fontWeight="600">
                {d.value}
              </text>
            )}
            <text
              x={x + barW / 2}
              y={H - PADDING.bottom + 14}
              textAnchor="middle" fontSize="9" fill="#64748b"
              transform={`rotate(-30,${x + barW / 2},${H - PADDING.bottom + 14})`}
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ────────────────────────────────────────────────────────────────
// Donut chart untuk status
// ────────────────────────────────────────────────────────────────
function DonutChart({ data }: { data: Array<{ label: string; value: number; color: string }> }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const R = 60;
  const CX = 80;
  const CY = 80;
  const stroke = 22;

  let offset = -90;
  const segments = data.map((d) => {
    const pct = total > 0 ? d.value / total : 0;
    const deg = pct * 360;
    const startAngle = (offset * Math.PI) / 180;
    offset += deg;
    const endAngle = (offset * Math.PI) / 180;
    const x1 = CX + R * Math.cos(startAngle);
    const y1 = CY + R * Math.sin(startAngle);
    const x2 = CX + R * Math.cos(endAngle);
    const y2 = CY + R * Math.sin(endAngle);
    const largeArc = deg > 180 ? 1 : 0;
    return { ...d, pct, path: `M ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2}`, deg };
  });

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 160 160" className="w-36 flex-shrink-0" aria-label="Donut chart">
        {total === 0 ? (
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        ) : (
          segments.map((seg) =>
            seg.deg > 0 ? (
              <path
                key={seg.label}
                d={seg.path}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeLinecap="butt"
              />
            ) : null
          )
        )}
        <text x={CX} y={CY - 6} textAnchor="middle" fontSize="22" fontWeight="700" fill="#1e293b">
          {total}
        </text>
        <text x={CX} y={CY + 12} textAnchor="middle" fontSize="10" fill="#94a3b8">
          total
        </text>
      </svg>
      <div className="space-y-2 min-w-0">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: d.color }} />
            <span className="text-slate-600 truncate">{d.label}</span>
            <span className="ml-auto font-semibold text-text pl-2">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Progress bar sederhana
// ────────────────────────────────────────────────────────────────
function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Download helpers (tanpa library eksternal)
// ────────────────────────────────────────────────────────────────
function downloadCSV(data: AnalyticsData) {
  const rows: string[][] = [];

  rows.push(["=== LAPORAN ANALITIK LAPORKITA ===", "", ""]);
  rows.push([`Dibuat pada: ${new Date(data.generatedAt).toLocaleString("id-ID")}`, "", ""]);
  rows.push(["", "", ""]);

  rows.push(["RINGKASAN UMUM", "", ""]);
  rows.push(["Metrik", "Nilai", ""]);
  rows.push(["Total Laporan", String(data.summary.total), ""]);
  rows.push(["Laporan Selesai", String(data.summary.totalClosed), ""]);
  rows.push(["Tingkat Penyelesaian", `${data.summary.resolutionRate}%`, ""]);
  rows.push([
    "Rata-rata Waktu Penyelesaian",
    data.summary.avgResolutionDays != null ? `${data.summary.avgResolutionDays} hari` : "N/A",
    "",
  ]);
  rows.push(["Pengguna Aktif", String(data.summary.activeUsers), ""]);
  rows.push(["", "", ""]);

  rows.push(["DISTRIBUSI STATUS", "", ""]);
  rows.push(["Status", "Jumlah", ""]);
  Object.entries(data.statusCounts).forEach(([k, v]) => {
    rows.push([STATUS_CONFIG[k]?.label ?? k, String(v), ""]);
  });
  rows.push(["", "", ""]);

  rows.push(["LAPORAN PER KATEGORI", "", ""]);
  rows.push(["Kategori", "Dinas", "Jumlah"]);
  data.categoryStats.forEach((c) => {
    rows.push([c.name, c.department, String(c.count)]);
  });
  rows.push(["", "", ""]);

  rows.push(["TREN BULANAN", "", ""]);
  rows.push(["Bulan", "Jumlah", ""]);
  data.monthlyStats.forEach((m) => {
    rows.push([m.label, String(m.count), ""]);
  });
  rows.push(["", "", ""]);

  rows.push(["DISTRIBUSI DINAS", "", ""]);
  rows.push(["Dinas", "Jumlah", ""]);
  data.departmentStats.forEach((d) => {
    rows.push([d.name, String(d.count), ""]);
  });

  const csvContent =
    "\uFEFF" + // BOM agar Excel bisa baca UTF-8
    rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laporan-analitik-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadPDF(data: AnalyticsData) {
  const generatedAt = new Date(data.generatedAt).toLocaleString("id-ID");

  const statusRows = Object.entries(data.statusCounts)
    .map(([k, v]) => `<tr><td>${STATUS_CONFIG[k]?.label ?? k}</td><td>${v}</td></tr>`)
    .join("");

  const categoryRows = data.categoryStats
    .map((c) => `<tr><td>${c.name}</td><td>${c.department}</td><td>${c.count}</td></tr>`)
    .join("");

  const monthlyRows = data.monthlyStats
    .map((m) => `<tr><td>${m.label}</td><td>${m.count}</td></tr>`)
    .join("");

  const deptRows = data.departmentStats
    .map((d) => `<tr><td>${d.name}</td><td>${d.count}</td></tr>`)
    .join("");

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Laporan Analitik LaporKita</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 12px; color: #1e293b; padding: 32px; }
  h1 { font-size: 22px; color: #6366f1; margin-bottom: 4px; }
  h2 { font-size: 14px; color: #6366f1; margin: 24px 0 10px; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; }
  .meta { color: #64748b; font-size: 11px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
  .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; }
  .card-label { font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .card-value { font-size: 22px; font-weight: 700; color: #6366f1; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { background: #f8fafc; text-align: left; padding: 8px 10px; font-size: 11px; color: #64748b; border: 1px solid #e2e8f0; }
  td { padding: 7px 10px; border: 1px solid #e2e8f0; }
  tr:nth-child(even) td { background: #f8fafc; }
  .footer { margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 12px; color: #94a3b8; font-size: 10px; }
  @media print { body { padding: 16px; } }
</style>
</head>
<body>
<h1>📊 Laporan Analitik LaporKita</h1>
<p class="meta">Dibuat pada: ${generatedAt} | Sumber: LaporKita Admin Panel</p>

<div class="grid">
  <div class="card">
    <div class="card-label">Total Laporan</div>
    <div class="card-value">${data.summary.total}</div>
  </div>
  <div class="card">
    <div class="card-label">Tingkat Penyelesaian</div>
    <div class="card-value">${data.summary.resolutionRate}%</div>
  </div>
  <div class="card">
    <div class="card-label">Rata-rata Penyelesaian</div>
    <div class="card-value">${data.summary.avgResolutionDays != null ? data.summary.avgResolutionDays + " hari" : "N/A"}</div>
  </div>
  <div class="card">
    <div class="card-label">Laporan Selesai+Ditolak</div>
    <div class="card-value">${data.summary.totalClosed}</div>
  </div>
  <div class="card">
    <div class="card-label">Pengguna Aktif</div>
    <div class="card-value">${data.summary.activeUsers}</div>
  </div>
  <div class="card">
    <div class="card-label">Laporan Aktif</div>
    <div class="card-value">${data.statusCounts.pending + data.statusCounts.in_progress}</div>
  </div>
</div>

<h2>Distribusi Status</h2>
<table>
  <thead><tr><th>Status</th><th>Jumlah</th></tr></thead>
  <tbody>${statusRows}</tbody>
</table>

<h2>Laporan per Kategori</h2>
<table>
  <thead><tr><th>Kategori</th><th>Dinas</th><th>Jumlah</th></tr></thead>
  <tbody>${categoryRows}</tbody>
</table>

<h2>Tren Bulanan (12 Bulan Terakhir)</h2>
<table>
  <thead><tr><th>Bulan</th><th>Jumlah Laporan</th></tr></thead>
  <tbody>${monthlyRows}</tbody>
</table>

<h2>Distribusi per Dinas</h2>
<table>
  <thead><tr><th>Dinas</th><th>Jumlah</th></tr></thead>
  <tbody>${deptRows}</tbody>
</table>

<div class="footer">
  Dokumen ini dibuat otomatis oleh sistem LaporKita. Harap diverifikasi sebelum digunakan sebagai laporan resmi.
</div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) {
    win.addEventListener("load", () => {
      win.print();
    });
  }
  // Fallback download jika popup diblokir
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ────────────────────────────────────────────────────────────────
// Main page
// ────────────────────────────────────────────────────────────────
export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/analytics");
        const json = (await res.json()) as { success: boolean; data: AnalyticsData };
        if (!json.success) throw new Error("Gagal memuat data");
        setData(json.data);
      } catch {
        setError("Gagal memuat data analitik.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const donutData = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.statusCounts).map(([k, v]) => ({
      label: STATUS_CONFIG[k]?.label ?? k,
      value: v,
      color: STATUS_CONFIG[k]?.color ?? "#94a3b8",
    }));
  }, [data]);

  const barData = useMemo(() => {
    if (!data) return [];
    return data.monthlyStats.map((m) => ({ label: m.label, value: m.count }));
  }, [data]);

  const catMax = useMemo(() => {
    if (!data || data.categoryStats.length === 0) return 1;
    return Math.max(1, ...data.categoryStats.map((c) => c.count));
  }, [data]);

  const deptMax = useMemo(() => {
    if (!data || data.departmentStats.length === 0) return 1;
    return Math.max(1, ...data.departmentStats.map((d) => d.count));
  }, [data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500">Memuat data analitik...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-red-500">{error || "Data tidak tersedia"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-text">Analitik Laporan</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Data per {new Date(data.generatedAt).toLocaleString("id-ID")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin" className="button button-secondary button-sm">
            ← Dashboard
          </Link>
          <button
            className="button button-secondary button-sm"
            onClick={() => downloadCSV(data)}
          >
            ⬇ Excel / CSV
          </button>
          <button
            className="button button-primary button-sm"
            onClick={() => downloadPDF(data)}
          >
            🖨 Cetak / PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Laporan",         value: data.summary.total,           sub: "semua waktu" },
          { label: "Tingkat Penyelesaian",   value: `${data.summary.resolutionRate}%`, sub: "dari total laporan" },
          { label: "Rata-rata Selesai",      value: data.summary.avgResolutionDays != null ? `${data.summary.avgResolutionDays} hari` : "N/A", sub: "waktu penanganan" },
          { label: "Pengguna Aktif",         value: data.summary.activeUsers,     sub: "pelapor unik" },
        ].map((kpi) => (
          <div key={kpi.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{kpi.label}</p>
            <p className="text-3xl font-bold text-text mt-1">{kpi.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Tren + Donut */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Bar chart tren bulanan */}
        <div className="card p-6 lg:col-span-3">
          <h3 className="text-sm font-semibold text-slate-600 mb-4">
            📈 Tren Laporan Bulanan (12 Bulan)
          </h3>
          <BarChart data={barData} color="#6366f1" />
        </div>

        {/* Donut status */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-600 mb-4">
            🎯 Distribusi Status
          </h3>
          <DonutChart data={donutData} />
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{data.statusCounts.resolved}</p>
              <p className="text-xs text-slate-500">Selesai</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-500">{data.statusCounts.pending + data.statusCounts.in_progress}</p>
              <p className="text-xs text-slate-500">Aktif</p>
            </div>
          </div>
        </div>
      </div>

      {/* Kategori + Dinas */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Kategori */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-slate-600 mb-4">📂 Laporan per Kategori</h3>
          <div className="space-y-4">
            {data.categoryStats.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada data.</p>
            ) : (
              data.categoryStats.map((cat, i) => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-slate-400 text-xs w-4">#{i + 1}</span>
                      <span className="truncate font-medium text-text">{cat.name}</span>
                      <span className="text-xs text-slate-400 hidden sm:inline">({cat.department})</span>
                    </div>
                    <span className="font-bold text-text ml-2 flex-shrink-0">{cat.count}</span>
                  </div>
                  <ProgressBar value={cat.count} max={catMax} color="#6366f1" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dinas */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-slate-600 mb-4">🏛 Distribusi per Dinas</h3>
          <div className="space-y-4">
            {data.departmentStats.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada data.</p>
            ) : (
              data.departmentStats.map((dept) => (
                <div key={dept.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="truncate font-medium text-text">{dept.name}</span>
                    <span className="font-bold text-text ml-2">{dept.count}</span>
                  </div>
                  <ProgressBar value={dept.count} max={deptMax} color="#10b981" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Top Reporters */}
      {data.topReporters.length > 0 && (
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-slate-600 mb-4">🏆 Pelapor Terbanyak</h3>
          <div className="divide-y divide-slate-100">
            {data.topReporters.map((reporter, i) => (
              <div key={reporter.name} className="flex items-center gap-3 py-2.5 text-sm">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  i === 0 ? "bg-amber-100 text-amber-700" :
                  i === 1 ? "bg-slate-200 text-slate-600" :
                  i === 2 ? "bg-orange-100 text-orange-600" :
                  "bg-slate-100 text-slate-500"
                }`}>
                  {i + 1}
                </span>
                <span className="font-medium text-text truncate flex-1">{reporter.name}</span>
                <span className="font-bold text-primary">{reporter.count} laporan</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kesimpulan teks */}
      <div className="card p-6 bg-gradient-to-br from-indigo-50 to-white border-indigo-100">
        <h3 className="text-sm font-semibold text-indigo-700 mb-3">📋 Ringkasan Kesimpulan</h3>
        <div className="prose prose-sm text-slate-600 space-y-2">
          <p>
            Sistem LaporKita telah menerima total <strong>{data.summary.total} laporan</strong> dari{" "}
            <strong>{data.summary.activeUsers} pengguna aktif</strong>.
            {data.summary.resolutionRate >= 70
              ? ` Tingkat penyelesaian mencapai ${data.summary.resolutionRate}%, menunjukkan kinerja penanganan yang baik.`
              : ` Tingkat penyelesaian saat ini ${data.summary.resolutionRate}%, masih perlu ditingkatkan.`}
          </p>
          {data.categoryStats[0] && (
            <p>
              Kategori laporan terbanyak adalah <strong>{data.categoryStats[0].name}</strong> (
              {data.categoryStats[0].count} laporan), yang ditangani oleh dinas{" "}
              <strong>{data.categoryStats[0].department}</strong>.
            </p>
          )}
          {data.summary.avgResolutionDays != null && (
            <p>
              Rata-rata waktu penyelesaian laporan adalah{" "}
              <strong>{data.summary.avgResolutionDays} hari</strong>.
              {data.summary.avgResolutionDays <= 7
                ? " Ini tergolong cepat dan responsif."
                : data.summary.avgResolutionDays <= 14
                ? " Masih dalam batas wajar, namun bisa ditingkatkan."
                : " Perlu perhatian khusus untuk mempercepat penanganan."}
            </p>
          )}
          <p>
            Saat ini terdapat{" "}
            <strong>{data.statusCounts.pending + data.statusCounts.in_progress} laporan aktif</strong>{" "}
            yang sedang menunggu atau dalam proses penanganan.
          </p>
        </div>
      </div>
    </div>
  );
}
