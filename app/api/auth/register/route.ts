import { NextResponse } from "next/server";
import { readDB, writeDB } from "../../../../lib/server/db";

export const POST = async (request: Request) => {
  const payload = (await request.json()) as {
    name: string;
    email: string;
    phone?: string;
    password: string;
  };

  const db = await readDB();
  const exists = db.users.some((user) => user.email === payload.email);
  if (exists) {
    return NextResponse.json(
      { success: false, message: "Email sudah terdaftar" },
      { status: 400 }
    );
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    password: payload.password,
    role: "citizen" as const
  };

  db.users = [newUser, ...db.users];
  await writeDB(db);

  return NextResponse.json({
    success: true,
    data: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
  });
};
