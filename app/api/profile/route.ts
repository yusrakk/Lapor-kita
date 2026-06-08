import { NextResponse } from "next/server";
import { readDB, writeDB } from "../../../lib/server/db";
import { getServerSession } from "../../../lib/server/session";

export const dynamic = "force-dynamic";

// GET /api/profile — ambil profil user yang sedang login
export const GET = async () => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await readDB();
  const user = db.users.find((u) => u.id === session.id);
  if (!user) {
    return NextResponse.json({ success: false, message: "User tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      role: user.role,
      department: user.department ?? null,
    },
  });
};

// PATCH /api/profile — ubah nama, email, nomor telepon, dan/atau kata sandi
export const PATCH = async (request: Request) => {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as {
    name?: string;
    email?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  };

  const db = await readDB();
  const userIndex = db.users.findIndex((u) => u.id === session.id);
  if (userIndex === -1) {
    return NextResponse.json({ success: false, message: "User tidak ditemukan" }, { status: 404 });
  }

  const user = db.users[userIndex];

  // Validasi email unik jika berubah
  if (payload.email && payload.email !== user.email) {
    const emailExists = db.users.some(
      (u) => u.email === payload.email && u.id !== session.id
    );
    if (emailExists) {
      return NextResponse.json(
        { success: false, message: "Email sudah digunakan akun lain" },
        { status: 400 }
      );
    }
  }

  // Validasi ganti kata sandi
  if (payload.newPassword) {
    if (!payload.currentPassword) {
      return NextResponse.json(
        { success: false, message: "Kata sandi lama wajib diisi" },
        { status: 400 }
      );
    }
    if (payload.currentPassword !== user.password) {
      return NextResponse.json(
        { success: false, message: "Kata sandi lama tidak sesuai" },
        { status: 400 }
      );
    }
    if (payload.newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "Kata sandi baru minimal 6 karakter" },
        { status: 400 }
      );
    }
  }

  // Terapkan perubahan
  const updated = {
    ...user,
    name: payload.name?.trim() || user.name,
    email: payload.email?.trim() || user.email,
    phone: payload.phone?.trim() ?? user.phone,
    password: payload.newPassword || user.password,
  };

  db.users[userIndex] = updated;
  await writeDB(db);

  return NextResponse.json({
    success: true,
    data: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone ?? null,
      role: updated.role,
      department: updated.department ?? null,
    },
  });
};
