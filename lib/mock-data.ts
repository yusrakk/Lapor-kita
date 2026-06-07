import { Category, Report } from "./types";

export const categories: Category[] = [
  { id: 1, name: "Infrastruktur", department: "Dinas PU" },
  { id: 2, name: "Kebersihan", department: "DLH" },
  { id: 3, name: "Ketertiban", department: "Satpol PP" },
  { id: 4, name: "Utilitas", department: "Dinas Perhubungan" },
  { id: 5, name: "Taman & RTH", department: "DLH" },
  { id: 6, name: "Pelayanan Publik", department: "Diskominfo" },
  { id: 7, name: "Bencana", department: "BPBD" },
  { id: 8, name: "Lainnya", department: "Diskominfo" }
];

export const initialReports: Report[] = [
  {
    id: "rpt-001",
    ticketNumber: "LK-2026-00021",
    userId: "usr-001",
    reporterName: "Budi Santoso",
    title: "Jalan berlubang di Jl. Merdeka",
    description:
      "Terdapat beberapa lubang besar di depan nomor 12 yang membahayakan pengendara motor, terutama malam hari.",
    categoryId: 1,
    status: "in_progress",
    latitude: -6.1751,
    longitude: 106.865,
    address: "Jl. Merdeka No. 12, Kecamatan Tengah",
    upvoteCount: 12,
    assignedDepartment: "Dinas PU",
    attachments: [
      { id: "att-001", name: "jalan-1.jpg", size: 145000 },
      { id: "att-002", name: "jalan-2.jpg", size: 132000 }
    ],
    history: [
      {
        status: "pending",
        note: "Laporan diterima dan menunggu verifikasi.",
        by: "Sistem",
        at: "2026-06-02T08:10:00Z"
      },
      {
        status: "in_progress",
        note: "Diteruskan ke Dinas PU untuk ditindaklanjuti.",
        by: "Admin LaporKita",
        at: "2026-06-02T10:45:00Z"
      }
    ],
    createdAt: "2026-06-02T08:05:00Z",
    updatedAt: "2026-06-02T10:45:00Z"
  },
  {
    id: "rpt-002",
    ticketNumber: "LK-2026-00022",
    userId: "usr-002",
    reporterName: "Siti Rahma",
    title: "Tumpukan sampah di TPS RW 04",
    description:
      "Sampah menumpuk sejak dua minggu terakhir dan menimbulkan bau menyengat. Perlu penanganan segera.",
    categoryId: 2,
    status: "pending",
    latitude: -6.1812,
    longitude: 106.82,
    address: "TPS RW 04, Kelurahan Selatan",
    upvoteCount: 7,
    assignedDepartment: "DLH",
    attachments: [{ id: "att-003", name: "sampah.jpg", size: 98000 }],
    history: [
      {
        status: "pending",
        note: "Laporan diterima dan menunggu verifikasi.",
        by: "Sistem",
        at: "2026-06-03T02:15:00Z"
      }
    ],
    createdAt: "2026-06-03T02:10:00Z",
    updatedAt: "2026-06-03T02:15:00Z"
  },
  {
    id: "rpt-003",
    ticketNumber: "LK-2026-00023",
    userId: "usr-003",
    reporterName: "Andi Pratama",
    title: "Lampu jalan mati sepanjang 200 meter",
    description:
      "Lampu PJU di Jalan Cendana mati pada malam hari, area menjadi gelap dan rawan.",
    categoryId: 4,
    status: "resolved",
    latitude: -6.19,
    longitude: 106.845,
    address: "Jalan Cendana, Kecamatan Utara",
    upvoteCount: 3,
    assignedDepartment: "Dinas Perhubungan",
    attachments: [],
    history: [
      {
        status: "pending",
        note: "Laporan diterima dan menunggu verifikasi.",
        by: "Sistem",
        at: "2026-05-28T09:10:00Z"
      },
      {
        status: "in_progress",
        note: "Tim teknis melakukan pengecekan lapangan.",
        by: "Petugas Dinas",
        at: "2026-05-28T12:30:00Z"
      },
      {
        status: "resolved",
        note: "Lampu sudah diperbaiki dan berfungsi normal.",
        by: "Petugas Dinas",
        at: "2026-05-30T04:15:00Z"
      }
    ],
    createdAt: "2026-05-28T09:05:00Z",
    updatedAt: "2026-05-30T04:15:00Z",
    resolvedAt: "2026-05-30T04:15:00Z"
  }
];
