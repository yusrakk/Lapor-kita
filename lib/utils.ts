import { ReportStatus } from "./types";

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

export const statusLabel: Record<ReportStatus, string> = {
  draft: "Draft",
  pending: "Menunggu Verifikasi",
  in_progress: "Diproses",
  resolved: "Selesai",
  rejected: "Ditolak"
};

export const statusStyle: Record<ReportStatus, string> = {
  draft: "bg-slate-100 text-slate-600",
  pending: "bg-amber-100 text-amber-800",
  in_progress: "bg-blue-100 text-blue-700",
  resolved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700"
};
