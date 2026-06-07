import { NextResponse } from "next/server";
import { readDB, writeDB } from "../../../../lib/server/db";
import { canManageReports, getServerSession } from "../../../../lib/server/session";
import { Report } from "../../../../lib/types";

export const dynamic = "force-dynamic";

export const GET = async (_request: Request, context: { params: { id: string } }) => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await readDB();
  const report = db.reports.find((item) => item.id === context.params.id);
  if (!report) {
    return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
  }
  if (!canManageReports(session.role) && report.userId !== session.id) {
    return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: report });
};

export const PATCH = async (request: Request, context: { params: { id: string } }) => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  if (!canManageReports(session.role)) {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  const payload = (await request.json()) as Partial<Report>;
  const db = await readDB();
  const reports = db.reports.map((report) =>
    report.id === context.params.id ? { ...report, ...payload } : report
  );
  db.reports = reports;
  await writeDB(db);
  const updated = reports.find((report) => report.id === context.params.id);
  return NextResponse.json({ success: true, data: updated });
};
