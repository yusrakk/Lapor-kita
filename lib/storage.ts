"use client";

import { Session } from "./types";

const SESSION_KEY = "laporkita_session_v1";
const isBrowser = () => typeof window !== "undefined";

export const setSession = (session: Session) => {
  if (!isBrowser()) return;
  // Store in localStorage
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  // Also store in cookie so middleware can read it (7 days)
  const encoded = encodeURIComponent(JSON.stringify(session));
  document.cookie = `laporkita_session=${encoded}; path=/; max-age=${7 * 24 * 3600}; SameSite=Lax`;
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
  // Clear cookie
  document.cookie = "laporkita_session=; path=/; max-age=0";
};
