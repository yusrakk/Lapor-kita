import { cookies } from "next/headers";
import { Role, Session } from "../types";

type ServerSession = Session & { role: Role; department?: string };

export const getServerSession = (): ServerSession | null => {
  const sessionCookie = cookies().get("laporkita_session")?.value;
  if (!sessionCookie) return null;

  const parse = (raw: string): ServerSession | null => {
    try {
      const session = JSON.parse(raw) as ServerSession;
      if (!session.id || !session.role) return null;
      return session;
    } catch {
      return null;
    }
  };

  // Try as-is first, then URL-decoded
  return parse(sessionCookie) ?? parse(decodeURIComponent(sessionCookie));
};

export const canManageReports = (role: Role) =>
  role === "admin" || role === "superadmin" || role === "officer";
