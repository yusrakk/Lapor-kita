import { NextResponse } from "next/server";
import { readDB, writeDB } from "../../../../../lib/server/db";
import { canManageReports, getServerSession } from "../../../../../lib/server/session";
import { ReportStatus } from "../../../../../lib/types";

type Payload = {
  status: ReportStatus;
  note: string;
  by: string;
};

export const PATCH = async (request: Request, context: { params: { id: string } }) => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  if (!canManageReports(session.role)) {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  const payload = (await request.json()) as Payload;
  const db = await readDB();
  const reports = db.reports.map((report) => {
    if (report.id !== context.params.id) return report;
    const history = [
      ...report.history,
      {
        status: payload.status,
        note: payload.note,
        by: payload.by,
        at: new Date().toISOString()
      }
    ];
    return {
      ...report,
      status: payload.status,
      history,
      updatedAt: new Date().toISOString(),
      resolvedAt: payload.status === "resolved" ? new Date().toISOString() : report.resolvedAt
    };
  });
  db.reports = reports;
  await writeDB(db);
  const updated = reports.find((report) => report.id === context.params.id);
  return NextResponse.json({ success: true, data: updated });
};
