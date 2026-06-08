import { NextResponse } from "next/server";
import { readDB } from "../../../lib/server/db";
import { getServerSession } from "../../../lib/server/session";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await readDB();
  let reports = db.reports;

  if (session.role === "citizen") {
    reports = reports.filter((r) => r.userId === session.id);
  } else if (session.role === "officer") {
    let dept = session.department;
    if (!dept) {
      const dbUser = db.users.find((u) => u.id === session.id);
      dept = dbUser?.department;
    }
    reports = dept ? reports.filter((r) => r.assignedDepartment === dept) : [];
  }
  // admin & superadmin: semua

  return NextResponse.json({
    success: true,
    data: {
      total:      reports.length,
      pending:    reports.filter((r) => r.status === "pending").length,
      inProgress: reports.filter((r) => r.status === "in_progress").length,
      resolved:   reports.filter((r) => r.status === "resolved").length,
    },
  });
};
