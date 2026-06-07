"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Category, Report } from "../../../../lib/types";
import { generateTicketNumber } from "../../../../lib/ticket";
import { createReport, fetchCategories } from "../../../../lib/client/api";
import { FormField } from "../../../../components/FormField";
import { InlineAlert } from "../../../../components/InlineAlert";
import { SectionHeader } from "../../../../components/SectionHeader";
import { Stepper } from "../../../../components/Stepper";

const steps = ["Kategori", "Detail", "Lokasi", "Foto", "Review"];

const fileToAttachment = (file: File, index: number) =>
  new Promise<Report["attachments"][number]>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        id: `att-${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: String(reader.result)
      });
    };
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.readAsDataURL(file);
  });

export default function NewReportPage() {
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number>(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("-6.1751");
  const [longitude, setLongitude] = useState("106.8650");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [successTicket, setSuccessTicket] = useState<string | null>(null);

  const selectedCategory = useMemo(
    () => categories.find((item) => item.id === categoryId),
    [categories, categoryId]
  );

  const ready = categories.length > 0 && categoryId > 0;

  const nextStep = () => setStep((prev) => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 0));

  const validateStep = () => {
    if (step === 0 && !categoryId) return "Pilih kategori terlebih dahulu.";
    if (step === 1) {
      if (!title.trim()) return "Judul laporan wajib diisi.";
      if (title.length > 100) return "Judul maksimal 100 karakter.";
      if (!description.trim()) return "Deskripsi laporan wajib diisi.";
    }
    if (step === 2) {
      if (!address.trim()) return "Alamat wajib diisi.";
      if (!latitude || !longitude) return "Koordinat lokasi wajib diisi.";
    }
    if (step === 3 && files.length === 0) return "Tambahkan minimal 1 foto sebagai bukti.";
    return null;
  };

  const handleNext = () => {
    const validation = validateStep();
    if (validation) {
      setError(validation);
      return;
    }
    setError(null);
    nextStep();
  };

  const handleUseCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setError("Browser Anda belum mendukung fitur lokasi.");
      return;
    }

    setError(null);
    setLocationMessage(null);
    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setAddress((current) => current.trim() || "Lokasi saya saat ini");
        setLocationMessage("Lokasi berhasil diambil.");
        setLocating(false);
      },
      (geoError) => {
        const message =
          geoError.code === geoError.PERMISSION_DENIED
            ? "Izin lokasi ditolak. Aktifkan izin lokasi browser untuk memakai fitur ini."
            : "Gagal mengambil lokasi. Coba lagi atau isi koordinat secara manual.";
        setError(message);
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000
      }
    );
  };

  const handleSubmit = async () => {
    const validation = validateStep();
    if (validation) {
      setError(validation);
      return;
    }
    setError(null);
    if (!selectedCategory) {
      setError("Kategori belum tersedia.");
      return;
    }
    const now = new Date().toISOString();
    const ticketNumber = generateTicketNumber();
    const attachments = await Promise.all(files.map(fileToAttachment));
    const newReport: Report = {
      id: `rpt-${Date.now()}`,
      ticketNumber,
      userId: "usr-demo",
      reporterName: "Pengguna Demo",
      title,
      description,
      categoryId,
      status: "pending",
      latitude: Number(latitude),
      longitude: Number(longitude),
      address,
      upvoteCount: 0,
      assignedDepartment: selectedCategory?.department,
      attachments,
      history: [
        {
          status: "pending",
          note: "Laporan diterima dan menunggu verifikasi.",
          by: "Sistem",
          at: now
        }
      ],
      createdAt: now,
      updatedAt: now
    };
    try {
      await createReport(newReport);
      setSuccessTicket(ticketNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim laporan.");
    }
  };

  useEffect(() => {
    const load = async () => {
      const data = await fetchCategories();
      setCategories(data);
      if (data.length > 0) {
        setCategoryId(data[0].id);
      }
    };
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader title="Buat Laporan Baru" subtitle="Isi data secara lengkap." />
      <Stepper steps={steps} activeStep={step} />
      {error ? <InlineAlert tone="danger" message={error} /> : null}
      {successTicket ? (
        <div className="card space-y-4 p-6">
          <InlineAlert
            tone="success"
            message={`Laporan berhasil dibuat dengan nomor tiket ${successTicket}.`}
          />
          <Link href="/reports" className="button-primary">
            Lihat Riwayat Laporan
          </Link>
        </div>
      ) : (
        <div className="card space-y-6 p-6">
          {step === 0 && (
            <FormField label="Kategori" htmlFor="category">
              <select
                id="category"
                className="input"
                value={categoryId}
                onChange={(event) => setCategoryId(Number(event.target.value))}
                disabled={!ready}
                aria-label="Pilih kategori laporan"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>
          )}

          {step === 1 && (
            <>
              <FormField label="Judul Laporan" htmlFor="title" hint="Maksimal 100 karakter">
                <input
                  id="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="input"
                  placeholder="Contoh: Jalan berlubang di Jl. Merdeka"
                />
              </FormField>
              <FormField label="Deskripsi" htmlFor="description" hint="Maksimal 1.000 karakter">
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="input min-h-[140px]"
                  placeholder="Tuliskan detail permasalahan yang terjadi"
                />
              </FormField>
            </>
          )}

          {step === 2 && (
            <>
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-text">Bagikan lokasi saat ini</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Koordinat akan terisi otomatis setelah izin lokasi diberikan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="button-secondary shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10.5h.01" />
                    </svg>
                    {locating ? "Mengambil..." : "Gunakan Lokasi Saya"}
                  </button>
                </div>
                {locationMessage ? (
                  <p className="mt-3 text-xs font-semibold text-green-700">{locationMessage}</p>
                ) : null}
              </div>

              <FormField label="Alamat" htmlFor="address">
                <input
                  id="address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  className="input"
                  placeholder="Contoh: Jl. Merdeka No. 12"
                />
              </FormField>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Latitude" htmlFor="lat">
                  <input
                    id="lat"
                    value={latitude}
                    onChange={(event) => setLatitude(event.target.value)}
                    className="input"
                    placeholder="-6.1751"
                  />
                </FormField>
                <FormField label="Longitude" htmlFor="lng">
                  <input
                    id="lng"
                    value={longitude}
                    onChange={(event) => setLongitude(event.target.value)}
                    className="input"
                    placeholder="106.8650"
                  />
                </FormField>
              </div>
            </>
          )}

          {step === 3 && (
            <FormField label="Upload Foto" htmlFor="photos" hint="Maksimal 5 foto, JPG/PNG">
              <input
                id="photos"
                type="file"
                accept="image/png,image/jpeg"
                multiple
                onChange={(event) =>
                  setFiles(event.target.files ? Array.from(event.target.files).slice(0, 5) : [])
                }
                className="input"
                aria-label="Unggah foto laporan"
              />
            </FormField>
          )}

          {step === 4 && (
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                <span className="font-semibold text-text">Kategori:</span> {selectedCategory?.name}
              </p>
              <p>
                <span className="font-semibold text-text">Judul:</span> {title}
              </p>
              <p>
                <span className="font-semibold text-text">Deskripsi:</span> {description}
              </p>
              <p>
                <span className="font-semibold text-text">Alamat:</span> {address}
              </p>
              <p>
                <span className="font-semibold text-text">Koordinat:</span> {latitude}, {longitude}
              </p>
              <p>
                <span className="font-semibold text-text">Foto:</span> {files.length} file
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={prevStep}
              className="button-secondary disabled:cursor-not-allowed disabled:opacity-50"
              disabled={step === 0}
            >
              Kembali
            </button>
            {step < steps.length - 1 ? (
              <button type="button" onClick={handleNext} className="button-primary">
                Lanjut
              </button>
            ) : (
              <button type="button" onClick={handleSubmit} className="button-primary">
                Kirim Laporan
              </button>
            )}
            <Link href="/dashboard" className="button-ghost">
              Batal
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
