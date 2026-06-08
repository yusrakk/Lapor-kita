import { NextResponse } from "next/server";
import { readDB, writeDB, UserRecord } from "../../../../lib/server/db";
import { getServerSession } from "../../../../lib/server/session";
import { Role } from "../../../../lib/types";

export const dynamic = "force-dynamic";

// GET - List all users (admin/superadmin)
export const GET = async () => {
  const session = getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "superadmin")) {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  const db = await readDB();
  // Return users without password
  const users = db.users
    .filter((u) => u.role !== "citizen")
    .map(({ password: _pw, ...rest }) => rest);
  return NextResponse.json({ success: true, data: users });
};

// POST - Create officer or admin account
export const POST = async (request: Request) => {
  const session = getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "superadmin")) {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  const payload = (await request.json()) as {
    name: string;
    email: string;
    password: string;
    role: Role;
    department?: string;
  };

  // Validate role: admin can create officer & admin; superadmin can also create superadmin
  const allowedRoles: Role[] = session.role === "superadmin"
    ? ["officer", "admin", "superadmin"]
    : ["officer", "admin"];

  if (!allowedRoles.includes(payload.role)) {
    return NextResponse.json({ success: false, message: "Role tidak diizinkan." }, { status: 400 });
  }

  if (payload.role === "officer" && !payload.department) {
    return NextResponse.json({ success: false, message: "Dinas wajib diisi untuk petugas." }, { status: 400 });
  }

  const db = await readDB();
  const exists = db.users.some((u) => u.email === payload.email);
  if (exists) {
    return NextResponse.json({ success: false, message: "Email sudah terdaftar." }, { status: 400 });
  }

  const newUser: UserRecord = {
    id:         `usr-${Date.now()}`,
    name:       payload.name,
    email:      payload.email,
    password:   payload.password,
    role:       payload.role,
    department: payload.role === "officer" ? payload.department : undefined,
  };

  db.users = [newUser, ...db.users];
  await writeDB(db);

  const { password: _pw, ...safeUser } = newUser;
  return NextResponse.json({ success: true, data: safeUser }, { status: 201 });
};

// DELETE - Delete officer or admin account
export const DELETE = async (request: Request) => {
  const session = getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "superadmin")) {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  const { id } = (await request.json()) as { id: string };
  const db = await readDB();
  const target = db.users.find((u) => u.id === id);

  if (!target) {
    return NextResponse.json({ success: false, message: "User tidak ditemukan." }, { status: 404 });
  }
  if (target.role === "citizen") {
    return NextResponse.json({ success: false, message: "Tidak bisa hapus akun warga." }, { status: 400 });
  }
  if (target.id === session.id) {
    return NextResponse.json({ success: false, message: "Tidak bisa menghapus akun sendiri." }, { status: 400 });
  }

  db.users = db.users.filter((u) => u.id !== id);
  await writeDB(db);
  return NextResponse.json({ success: true });
};
