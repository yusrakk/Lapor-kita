import { NextResponse } from "next/server";
import { readDB } from "../../../lib/server/db";
import { getServerSession } from "../../../lib/server/session";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const session = getServerSession();
  if (!session || !["admin", "superadmin"].includes(session.role)) {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  const db = await readDB();
  const reports = db.reports;
  const categories = db.categories;

  // Status distribution
  const statusCounts = {
    pending:     reports.filter((r) => r.status === "pending").length,
    in_progress: reports.filter((r) => r.status === "in_progress").length,
    resolved:    reports.filter((r) => r.status === "resolved").length,
    rejected:    reports.filter((r) => r.status === "rejected").length,
    draft:       reports.filter((r) => r.status === "draft").length,
  };

  // Category distribution
  const categoryStats = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    department: cat.department,
    count: reports.filter((r) => r.categoryId === cat.id).length,
  })).sort((a, b) => b.count - a.count);

  // Monthly trend (last 12 months)
  const now = new Date();
  const monthlyStats: Array<{ label: string; count: number }> = [];
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = date.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
    const count = reports.filter((r) => {
      const d = new Date(r.createdAt);
      return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth();
    }).length;
    monthlyStats.push({ label, count });
  }

  // Department distribution
  const deptMap = new Map<string, number>();
  reports.forEach((r) => {
    const dept = r.assignedDepartment ?? "Tidak ada";
    deptMap.set(dept, (deptMap.get(dept) ?? 0) + 1);
  });
  const departmentStats = Array.from(deptMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Resolution rate
  const totalClosed = statusCounts.resolved + statusCounts.rejected;
  const resolutionRate = reports.length > 0
    ? Math.round((statusCounts.resolved / reports.length) * 100)
    : 0;

  // Avg resolution time (resolved reports)
  const resolvedReports = reports.filter((r) => r.status === "resolved" && r.resolvedAt);
  const avgResolutionDays = resolvedReports.length > 0
    ? Math.round(
        resolvedReports.reduce((sum, r) => {
          const diff = new Date(r.resolvedAt!).getTime() - new Date(r.createdAt).getTime();
          return sum + diff / (1000 * 60 * 60 * 24);
        }, 0) / resolvedReports.length
      )
    : null;

  // Top reporters (unique users)
  const userMap = new Map<string, { name: string; count: number }>();
  reports.forEach((r) => {
    const existing = userMap.get(r.userId);
    userMap.set(r.userId, { name: r.reporterName, count: (existing?.count ?? 0) + 1 });
  });
  const topReporters = Array.from(userMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return NextResponse.json({
    success: true,
    data: {
      summary: {
        total: reports.length,
        totalClosed,
        resolutionRate,
        avgResolutionDays,
        activeUsers: userMap.size,
      },
      statusCounts,
      categoryStats,
      monthlyStats,
      departmentStats,
      topReporters,
      generatedAt: new Date().toISOString(),
    },
  });
};
