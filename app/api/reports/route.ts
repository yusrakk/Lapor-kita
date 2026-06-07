import { NextResponse } from "next/server";
import { readDB, writeDB } from "../../../lib/server/db";
import { canManageReports, getServerSession } from "../../../lib/server/session";
import { Report } from "../../../lib/types";

export const dynamic = "force-dynamic";

export const GET = async (request: Request) => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.toLowerCase();

  const db = await readDB();
  let reports = db.reports;

  if (!canManageReports(session.role)) {
    reports = reports.filter((report) => report.userId === session.id);
  }

  if (status && status !== "all") {
    reports = reports.filter((report) => report.status === status);
  }

  if (q) {
    reports = reports.filter((report) => report.title.toLowerCase().includes(q));
  }

  return NextResponse.json({ success: true, data: reports });
};

export const POST = async (request: Request) => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as Report;
  const report: Report = {
    ...payload,
    userId: session.id,
    reporterName: session.name
  };
  const db = await readDB();
  const updated = [report, ...db.reports];
  db.reports = updated;
  await writeDB(db);
  return NextResponse.json({ success: true, data: report }, { status: 201 });
};
