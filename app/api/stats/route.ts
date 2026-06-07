import { NextResponse } from "next/server";
import { readDB } from "../../../lib/server/db";
import { canManageReports, getServerSession } from "../../../lib/server/session";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await readDB();
  const reports = canManageReports(session.role)
    ? db.reports
    : db.reports.filter((report) => report.userId === session.id);
  const total = reports.length;
  const pending = reports.filter((report) => report.status === "pending").length;
  const inProgress = reports.filter((report) => report.status === "in_progress").length;
  const resolved = reports.filter((report) => report.status === "resolved").length;
  return NextResponse.json({
    success: true,
    data: { total, pending, inProgress, resolved }
  });
};
