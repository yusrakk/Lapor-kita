"use client";

import { Session } from "./types";

const SESSION_KEY = "laporkita_session_v1";
const isBrowser = () => typeof window !== "undefined";

// Simpan sesi di localStorage untuk keperluan client-side (navbar, UI)
// Cookie httpOnly sudah diset oleh server saat login — middleware membacanya
export const setSession = (session: Session) => {
  if (!isBrowser()) return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

export const getSession = (): Session | null => {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
};

export const clearSession = () => {
  if (!isBrowser()) return;
  window.localStorage.removeItem(SESSION_KEY);
};
