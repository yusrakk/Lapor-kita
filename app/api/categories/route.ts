import { NextResponse } from "next/server";
import { readDB } from "../../../lib/server/db";

export const dynamic = "force-dynamic";

export const GET = async () => {
  const db = await readDB();
  return NextResponse.json({ success: true, data: db.categories });
};
