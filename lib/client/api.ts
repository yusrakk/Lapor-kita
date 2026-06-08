import { Report, ReportStatus, Session, Category } from "../types";

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Terjadi kesalahan" }));
    throw new Error(error.message ?? "Terjadi kesalahan");
  }
  const data = (await response.json()) as { data: T };
  return data.data;
};

export const login = async (identity: string, password: string) => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identity, password }),
    credentials: "include", // 🔥 WAJIB BANGET
  });

  return handleResponse<Session>(response);
};

export const register = async (payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}) => {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return handleResponse<Session>(response);
};

export const fetchCategories = async () => {
  const response = await fetch("/api/categories");
  return handleResponse<Category[]>(response);
};

export const fetchReports = async (params?: { status?: ReportStatus | "all"; q?: string }) => {
  const search = new URLSearchParams();
  if (params?.status) search.set("status", params.status);
  if (params?.q) search.set("q", params.q);
  const response = await fetch(`/api/reports?${search.toString()}`);
  return handleResponse<Report[]>(response);
};

export const fetchReport = async (id: string) => {
  const response = await fetch(`/api/reports/${id}`);
  return handleResponse<Report>(response);
};

export const createReport = async (report: Report) => {
  const response = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(report)
  });
  return handleResponse<Report>(response);
};

export const updateReportStatus = async (id: string, payload: { status: ReportStatus; note: string; by: string }) => {
  const response = await fetch(`/api/reports/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return handleResponse<Report>(response);
};

export const fetchStats = async () => {
  const response = await fetch("/api/stats");
  return handleResponse<{ total: number; pending: number; inProgress: number; resolved: number }>(response);
};

export type ProfileData = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  department: string | null;
};

export const fetchProfile = async () => {
  const response = await fetch("/api/profile");
  return handleResponse<ProfileData>(response);
};

export const updateProfile = async (payload: {
  name?: string;
  email?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
}) => {
  const response = await fetch("/api/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<ProfileData>(response);
};
