import { NextResponse } from "next/server";
import { readDB, writeDB } from "../../../lib/server/db";
import { cookies } from "next/headers";
import { Report } from "../../../lib/types";

export const dynamic = "force-dynamic";

// ======================
// NORMALIZE HELPER 🔥
// ======================
function normalize(text?: string) {
  return text?.toLowerCase().trim();
}

// ======================
// GET SESSION FROM COOKIE 🔥 (FIX UTAMA)
// ======================
function getSession() {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get("laporkita_session");

  if (!sessionCookie) return null;

  try {
    return JSON.parse(sessionCookie.value);
  } catch {
    return null;
  }
}

// ======================
// GET REPORTS
// ======================
export const GET = async (request: Request) => {
  const session = getSession();

  console.log("SESSION FULL:", session);
  console.log("SESSION DEPT:", session?.department);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.toLowerCase();

  const db = await readDB();
  let reports = db.reports;

  // ======================
  // ROLE FILTER
  // ======================
  if (session.role === "citizen") {
    reports = reports.filter((r) => r.userId === session.id);
  } else if (session.role === "officer") {
    let dept = session.department;

    // fallback ambil dari DB
    if (!dept) {
      const dbUser = db.users.find((u) => u.id === session.id);
      dept = dbUser?.department;
    }

    console.log("FINAL DEPT:", dept);
    console.log(
      "REPORT DEPTS:",
      reports.map((r) => r.assignedDepartment)
    );

    if (dept) {
      reports = reports.filter(
        (r) =>
          normalize(r.assignedDepartment) === normalize(dept)
      );
    } else {
      reports = [];
    }
  }
  // admin & superadmin lihat semua

  // ======================
  // FILTER STATUS
  // ======================
  if (status && status !== "all") {
    reports = reports.filter((r) => r.status === status);
  }

  // ======================
  // SEARCH
  // ======================
  if (q) {
    reports = reports.filter((r) =>
      r.title.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    success: true,
    data: reports,
  });
};

// ======================
// POST REPORT
// ======================
export const POST = async (request: Request) => {
  const session = getSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const payload = (await request.json()) as Report;
  const db = await readDB();

  // ======================
  // CARI CATEGORY
  // ======================
  const category = db.categories.find(
    (c) => String(c.id) === String(payload.categoryId)
  );

  // ======================
  // MAP DEPARTMENT 🔥
  // ======================
  function mapDepartment(name?: string) {
    switch (name) {
      case "Infrastruktur":
        return "PU";
      case "Kebersihan":
        return "DLH";
      case "Keamanan":
        return "SATPOL PP";
      case "Transportasi":
        return "DISHUB";
      default:
        return "DISKOMINFO";
    }
  }

  // ======================
  // FINAL DEPARTMENT (NORMALIZED)
  // ======================
  const assignedDepartment = normalize(
    category?.department || mapDepartment(category?.name)
  );

  console.log("DEBUG REPORT:", {
    payloadCategoryId: payload.categoryId,
    categoryFound: category,
    assignedDepartment,
  });

  // ======================
  // CREATE REPORT
  // ======================
  const report: Report = {
    ...payload,
    id: Date.now().toString(),
    userId: session.id,
    reporterName: session.name,
    assignedDepartment,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  db.reports = [report, ...db.reports];

  await writeDB(db);

  return NextResponse.json(
    {
      success: true,
      data: report,
    },
    { status: 201 }
  );
};