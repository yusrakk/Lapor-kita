import { cookies } from "next/headers";
import { Role, Session } from "../types";

type ServerSession = Session & { role: Role };

export const getServerSession = (): ServerSession | null => {
  const sessionCookie = cookies().get("laporkita_session")?.value;
  if (!sessionCookie) return null;

  try {
    const session = JSON.parse(sessionCookie) as ServerSession;
    if (!session.id || !session.role) return null;
    return session;
  } catch {
    try {
      const session = JSON.parse(decodeURIComponent(sessionCookie)) as ServerSession;
      if (!session.id || !session.role) return null;
      return session;
    } catch {
      return null;
    }
  }
};

export const canManageReports = (role: Role) => role === "admin" || role === "superadmin" || role === "officer";
