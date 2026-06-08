import { NextResponse } from "next/server";
import { readDB } from "../../../../lib/server/db";

export const POST = async (request: Request) => {
  const payload = (await request.json()) as {
    identity: string;
    password: string;
  };

  const db = await readDB();

  const user = db.users.find(
    (item) =>
      (item.email === payload.identity ||
        item.phone === payload.identity) &&
      item.password === payload.password
  );

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Login gagal" },
      { status: 401 }
    );
  }

  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department, // 🔥 PENTING
  };

  const res = NextResponse.json({
    success: true,
    data: session,
  });

  // 🔥 SIMPAN COOKIE
  res.cookies.set("laporkita_session", JSON.stringify(session), {
    httpOnly: true,
    path: "/",
  });

  return res;
};