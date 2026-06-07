import Link from "next/link";
import { Report } from "../lib/types";
import { StatusBadge } from "./StatusBadge";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

type Props = {
  report: Report;
  href: string;
};

export const ReportTableRow = ({ report, href }: Props) => (
  <tr className="table-row">
    <td className="table-td">
      <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded-md text-slate-600">{report.ticketNumber}</span>
    </td>
    <td className="table-td">
      <p className="font-medium text-text line-clamp-1 max-w-xs">{report.title}</p>
      {report.assignedDepartment && (
        <p className="text-xs text-slate-400 mt-0.5">{report.assignedDepartment}</p>
      )}
    </td>
    <td className="table-td hidden md:table-cell text-slate-500 text-xs">{formatDate(report.createdAt)}</td>
    <td className="table-td"><StatusBadge status={report.status} /></td>
    <td className="table-td">
      <Link href={href} className="button-ghost button-sm">Detail</Link>
    </td>
  </tr>
);
