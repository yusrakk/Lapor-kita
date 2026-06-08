export type Role = "citizen" | "admin" | "officer" | "superadmin";
export type ReportStatus = "draft" | "pending" | "in_progress" | "resolved" | "rejected";

export type Category = {
  id: number;
  name: string;
  department: string;
};

export type ReportAttachment = {
  id: string;
  name: string;
  size: number;
  url?: string;
  type?: string;
};

export type StatusHistory = {
  status: ReportStatus;
  note: string;
  by: string;
  at: string;
};

export type Report = {
  id: string;
  ticketNumber: string;
  userId: string;
  reporterName: string;
  title: string;
  description: string;
  categoryId: number;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  address: string;
  upvoteCount: number;
  assignedDepartment?: string;
  rejectedReason?: string;
  attachments: ReportAttachment[];
  history: StatusHistory[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
};

export type Session = {
  id: string;
  name: string;
  role: Role;
  email: string;
  department?: string;  // untuk petugas dinas
};

export const ROLE_LABELS: Record<Role, string> = {
  citizen:    "Masyarakat",
  officer:    "Petugas Dinas",
  admin:      "Admin",
  superadmin: "Super Admin",
};

export const ROLE_COLORS: Record<Role, string> = {
  citizen:    "bg-blue-100 text-blue-800",
  officer:    "bg-amber-100 text-amber-800",
  admin:      "bg-purple-100 text-purple-800",
  superadmin: "bg-red-100 text-red-800",
};
