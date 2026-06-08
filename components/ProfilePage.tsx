"use client";

import { useEffect, useState } from "react";
import { fetchProfile, updateProfile, ProfileData } from "../lib/client/api";
import { setSession, getSession } from "../lib/storage";
import { ROLE_LABELS, ROLE_COLORS } from "../lib/types";
import { InlineAlert } from "./InlineAlert";

type Tab = "info" | "edit" | "password";

interface ProfilePageProps {
  backHref: string;
  backLabel?: string;
}

export const ProfilePage = ({ backHref, backLabel = "Kembali" }: ProfilePageProps) => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("info");

  // Edit info state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProfile();
        setProfile(data);
        setName(data.name);
        setEmail(data.email);
        setPhone(data.phone ?? "");
      } catch {
        setError("Gagal memuat profil");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleSaveInfo = async () => {
    resetMessages();
    if (!name.trim()) { setError("Nama tidak boleh kosong"); return; }
    if (!email.trim()) { setError("Email tidak boleh kosong"); return; }

    setSaving(true);
    try {
      const updated = await updateProfile({ name: name.trim(), email: email.trim(), phone: phone.trim() });
      setProfile(updated);

      // Sync session di localStorage & cookie agar navbar ikut update
      const session = getSession();
      if (session) {
        setSession({ ...session, name: updated.name, email: updated.email });
      }

      setSuccess("Profil berhasil diperbarui");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async () => {
    resetMessages();
    if (!currentPassword) { setError("Kata sandi lama wajib diisi"); return; }
    if (!newPassword) { setError("Kata sandi baru wajib diisi"); return; }
    if (newPassword.length < 6) { setError("Kata sandi baru minimal 6 karakter"); return; }
    if (newPassword !== confirmPassword) { setError("Konfirmasi kata sandi tidak cocok"); return; }

    setSaving(true);
    try {
      await updateProfile({ currentPassword, newPassword });
      setSuccess("Kata sandi berhasil diubah");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mengubah kata sandi");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const tabClass = (t: Tab) =>
    `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
      tab === t
        ? "bg-primary text-white"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text">Profil Saya</h1>
          <p className="text-sm text-slate-500 mt-0.5">Kelola informasi akun Anda</p>
        </div>
        <a href={backHref} className="button button-secondary button-sm">
          ← {backLabel}
        </a>
      </div>

      {/* Avatar + info singkat */}
      {profile && (
        <div className="card p-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold text-text truncate">{profile.name}</p>
            <p className="text-sm text-slate-500 truncate">{profile.email}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className={`badge text-[11px] ${ROLE_COLORS[profile.role as keyof typeof ROLE_COLORS]}`}>
                {ROLE_LABELS[profile.role as keyof typeof ROLE_LABELS]}
              </span>
              {profile.department && (
                <span className="badge text-[11px] bg-slate-100 text-slate-600">
                  {profile.department}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 bg-slate-100 rounded-xl p-1">
        <button className={tabClass("info")} onClick={() => { setTab("info"); resetMessages(); }}>
          Informasi
        </button>
        <button className={tabClass("edit")} onClick={() => { setTab("edit"); resetMessages(); }}>
          Edit Profil
        </button>
        <button className={tabClass("password")} onClick={() => { setTab("password"); resetMessages(); }}>
          Kata Sandi
        </button>
      </div>

      {/* Tab: Info */}
      {tab === "info" && profile && (
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Detail Akun</h2>
          <dl className="divide-y divide-slate-100">
            {[
              { label: "Nama Lengkap", value: profile.name },
              { label: "Email", value: profile.email },
              { label: "Nomor Telepon", value: profile.phone ?? "—" },
              { label: "Role", value: ROLE_LABELS[profile.role as keyof typeof ROLE_LABELS] },
              ...(profile.department ? [{ label: "Dinas/Departemen", value: profile.department }] : []),
            ].map(({ label, value }) => (
              <div key={label} className="py-3 flex justify-between text-sm">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-medium text-text text-right max-w-xs truncate">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Tab: Edit */}
      {tab === "edit" && (
        <div className="card p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Edit Informasi</h2>
          {error && <InlineAlert tone="danger" message={error} />}
          {success && <InlineAlert tone="success" message={success} />}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@contoh.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nomor Telepon</label>
              <input
                className="input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              className="button button-primary"
              onClick={() => void handleSaveInfo()}
              disabled={saving}
            >
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Password */}
      {tab === "password" && (
        <div className="card p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Ubah Kata Sandi</h2>
          {error && <InlineAlert tone="danger" message={error} />}
          {success && <InlineAlert tone="success" message={success} />}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Kata Sandi Lama</label>
              <input
                className="input"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan kata sandi lama"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Kata Sandi Baru</label>
              <input
                className="input"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Konfirmasi Kata Sandi Baru</label>
              <input
                className="input"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              className="button button-primary"
              onClick={() => void handleSavePassword()}
              disabled={saving}
            >
              {saving ? "Mengubah..." : "Ubah Kata Sandi"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};