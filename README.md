Berikut aku bikinkan **README.md** yang rapi dan siap kamu pakai untuk project kamu (Next.js + Neon PostgreSQL, tanpa Prisma, deploy ke Vercel). Aku juga sesuaikan dengan PRD kamu tadi 👍

---

# 📌 README.md – LaporKita

## 🧾 LaporKita

Aplikasi pelaporan masyarakat berbasis web untuk menyampaikan keluhan atau laporan kepada pemerintah secara transparan dan terstruktur.

Sistem ini memungkinkan pengguna untuk:

* Membuat laporan
* Tracking status laporan
* Upload foto & lokasi
* Melihat riwayat laporan

Sesuai PRD, sistem memiliki modul seperti autentikasi, pelaporan, tracking, dan dashboard admin 

---

## 🚀 Tech Stack

* **Frontend & Backend**: Next.js (App Router)
* **Database**: PostgreSQL (Neon)
* **ORM**: ❌ Tidak pakai Prisma (pakai query langsung / `pg`)
* **Hosting**: Vercel
* **Styling**: Tailwind CSS

---

## ⚙️ Setup Lokal

### 1. Clone Repository

```bash
git clone https://github.com/username/laporkita.git
cd laporkita
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Setup Environment Variables

Buat file `.env.local`:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME
NEXT_PUBLIC_BASE_URL=http://localhost:3000
JWT_SECRET=your_secret_key
```

> Gunakan connection string dari **Neon**

---

### 4. Run Development

```bash
npm run dev
```

Buka:

```
http://localhost:3000
```

---

## 🗄️ Database (Neon PostgreSQL)

Struktur database mengikuti PRD:

* `users`
* `reports`
* `report_attachments`

Contoh tabel utama (reports):

* title
* description
* status (draft, pending, in_progress, resolved, rejected)
* latitude & longitude
* ticket_number

📌 Sesuai PRD: satu user bisa punya banyak laporan 

---

## 🔌 API Structure

Contoh endpoint:

```
POST   /api/auth/login
POST   /api/reports
GET    /api/reports
GET    /api/reports/:id
PATCH  /api/reports/:id/status
```

Response format:

```json
{
  "success": true,
  "data": {},
  "message": "OK"
}
```

---

## 🌐 Deploy ke Vercel

### 1. Push ke GitHub

```bash
git add .
git commit -m "initial commit"
git push
```

---

### 2. Import ke Vercel

* Buka: [https://vercel.com](https://vercel.com)
* Klik **New Project**
* Import repo kamu

---

### 3. Set Environment Variables di Vercel

Masukkan:

* `DATABASE_URL` (Neon)
* `JWT_SECRET`
* `NEXT_PUBLIC_BASE_URL`

---

### 4. Deploy

Klik **Deploy**

Selesai 🎉

---

## ⚠️ Catatan Penting (Neon)

* Pastikan database **public access ON**
* Gunakan connection string dari Neon:

```
postgresql://user:password@ep-xxxx.neon.tech/dbname
```

---

## 🔐 Authentication

* JWT-based authentication
* Expired dalam 24 jam
* (Sesuai PRD: menggunakan JWT + refresh token) 

---

## 📊 Fitur Utama

* ✅ Registrasi & Login
* ✅ Buat laporan
* ✅ Upload foto
* ✅ Tracking status laporan
* ✅ Dashboard admin

---

## 🧠 Future Features

* Upvote laporan
* Peta laporan
* AI kategorisasi laporan

(Sesuai roadmap Phase 2 di PRD) 

---

## 🏗️ Arsitektur

Sistem menggunakan arsitektur 3 layer:

* Frontend (Next.js)
* Backend API (Node.js)
* Database (PostgreSQL)

📌 Lihat diagram arsitektur pada PRD (halaman diagram) untuk detail lengkap.

---

## 👨‍💻 Author

* Nama: (Isi nama kamu)
* Project: LaporKita
* Tahun: 2026

---

## 📄 License

MIT License

---

## 💡 Tips (biar lancar deploy)

Kalau kamu pakai Neon + Next.js tanpa Prisma:

* Pakai package `pg`
* Gunakan connection pooling Neon
* Jangan buat koneksi DB di setiap request (gunakan singleton)

---

Kalau mau, aku bisa bantu:

* 🔧 Fix koneksi Neon kamu (biar aman di Vercel)
* 🔒 Setup auth JWT
* 🚀 Review project kamu sebelum deploy

Tinggal bilang 👍
# Lapor-kita
