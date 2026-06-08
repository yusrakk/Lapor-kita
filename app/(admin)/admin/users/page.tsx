"use client";

import { useEffect, useState } from "react";
import { SectionHeader } from "../../../../components/SectionHeader";
import { InlineAlert } from "../../../../components/InlineAlert";
import { Role } from "../../../../lib/types";
import { getSession } from "../../../../lib/storage";

const DEPARTMENT_OPTIONS = [
  { dept: "Dinas PU", label: "Dinas PU (Infrastruktur)" },
  { dept: "DLH", label: "DLH (Kebersihan & Taman)" },
  { dept: "Satpol PP", label: "Satpol PP (Ketertiban)" },
  { dept: "Dinas Perhubungan", label: "Dinas Perhubungan (Utilitas)" },
  { dept: "Diskominfo", label: "Diskominfo (Pelayanan Publik & Lainnya)" },
  { dept: "BPBD", label: "BPBD (Bencana)" },
];

type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
};

type FormState = {
  name: string;
  email: string;
  password: string;
  role: "officer" | "admin";
  department: string;
};

const initForm = (): FormState => ({
  name: "",
  email: "",
  password: "",
  role: "officer",
  department: DEPARTMENT_OPTIONS[0].dept,
});

const ROLE_LABELS: Record<string, string> = {
  officer: "Petugas Dinas",
  admin: "Admin",
  superadmin: "Super Admin",
};

const ROLE_COLORS: Record<string, string> = {
  officer: "bg-amber-100 text-amber-800",
  admin: "bg-purple-100 text-purple-800",
  superadmin: "bg-red-100 text-red-800",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [form, setForm] = useState<FormState>(initForm());
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 🔥 tetap pakai "error"
  const [message, setMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const session = typeof window !== "undefined" ? getSession() : null;

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = (await res.json()) as { data: StaffUser[] };
      setUsers(data.data ?? []);
    } catch {
      setMessage({ tone: "error", text: "Gagal memuat daftar pengguna." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setMessage({
        tone: "error",
        text: "Nama, email, dan password wajib diisi.",
      });
      return;
    }

    if (form.password.length < 6) {
      setMessage({
        tone: "error",
        text: "Password minimal 6 karakter.",
      });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await res.json()) as {
        success: boolean;
        message?: string;
      };

      if (!data.success)
        throw new Error(data.message ?? "Gagal membuat akun.");

      setMessage({
        tone: "success",
        text: `Akun ${
          form.role === "officer" ? "petugas" : "admin"
        } berhasil dibuat.`,
      });

      setForm(initForm());
      setShowForm(false);
      await loadUsers();
    } catch (err) {
      setMessage({
        tone: "error",
        text:
          err instanceof Error ? err.message : "Gagal membuat akun.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = (await res.json()) as {
        success: boolean;
        message?: string;
      };

      if (!data.success)
        throw new Error(data.message ?? "Gagal menghapus akun.");

      setMessage({
        tone: "success",
        text: "Akun berhasil dihapus.",
      });

      setDeleteId(null);
      await loadUsers();
    } catch (err) {
      setMessage({
        tone: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Manajemen Pengguna"
        subtitle="Buat dan kelola akun petugas dinas & admin."
        action={
          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm);
              setMessage(null);
            }}
            className="button-primary"
          >
            {showForm ? "Batal" : "Buat Akun Baru"}
          </button>
        }
      />

      {/* ✅ FIX ERROR DI SINI */}
      {message && (
        <InlineAlert
          tone={message.tone === "error" ? "danger" : "success"}
          message={message.text}
        />
      )}

      {showForm && (
        <div className="card p-5 space-y-4">
          <input
            className="input"
            placeholder="Nama"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />
          <input
            className="input"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />
          <button
            onClick={handleSubmit}
            className="button-primary"
          >
            Simpan
          </button>
        </div>
      )}

      <div className="card p-4">
        {loading ? (
          <p>Loading...</p>
        ) : users.length === 0 ? (
          <p>Tidak ada user</p>
        ) : (
          users.map((u) => (
            <div
              key={u.id}
              className="flex justify-between border-b py-2"
            >
              <span>{u.name}</span>
              <button
                onClick={() => setDeleteId(u.id)}
                className="text-red-500"
              >
                Hapus
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}