import { NextResponse } from "next/server";

export const POST = async () => {
  const res = NextResponse.json({ success: true });
  res.cookies.set("laporkita_session", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
};
