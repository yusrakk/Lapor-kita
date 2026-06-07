import { ReportStatus } from "../lib/types";

const STATUS_CONFIG: Record<ReportStatus, { label: string; cls: string; dot: string }> = {
  draft:       { label: "Draft",       cls: "bg-slate-100 text-slate-600",  dot: "bg-slate-400" },
  pending:     { label: "Menunggu",    cls: "bg-amber-100 text-amber-700",  dot: "bg-amber-500" },
  in_progress: { label: "Diproses",   cls: "bg-blue-100 text-blue-700",    dot: "bg-blue-500 animate-pulse" },
  resolved:    { label: "Selesai",    cls: "bg-green-100 text-green-700",  dot: "bg-green-500" },
  rejected:    { label: "Ditolak",    cls: "bg-red-100 text-red-700",      dot: "bg-red-500" },
};

export const StatusBadge = ({ status }: { status: ReportStatus }) => {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`badge ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};
