# SI-AMI — Sistem Informasi Audit Mutu Internal

Aplikasi web berbasis **Express.js**, **React**, dan **MySQL** untuk mengelola siklus Audit Mutu Internal (AMI) secara terstruktur—mulai dari penyusunan standar dan instrumen, plotting auditor, pengisian evaluasi diri beserta unggah dokumen bukti (*evidence*), penerbitan Permintaan Tindakan Koreksi (PTK), hingga verifikasi tindak lanjut dan pelaporan eksekutif.

---

## Arsitektur & Tech Stack

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite 7, Tailwind CSS 3 | SPA dengan *role-based routing* dan dukungan cetak laporan (`@media print`) |
| **Visualisasi & Ikon** | Recharts, Lucide React | Grafik ketercapaian mutu per unit kerja |
| **Backend** | Node.js, Express.js 4 | REST API modular dengan validasi skema `zod` |
| **Autentikasi** | JSON Web Token (`jsonwebtoken`), `bcryptjs` | Autentikasi stateless dengan *Role-Based Access Control* |
| **File Handling** | `multer` | Unggah dokumen bukti audit (PDF, gambar, Word, Excel hingga 10 MB) |
| **Database** | MySQL 8+ (`mysql2/promise`) | Query SQL eksplisit tanpa *auto-migration* |

---

## Hak Akses & Alur Kerja Sistem

Sistem membagi pengguna ke dalam **4 role**:

1. **Admin (LPM / Penjaminan Mutu)** — Mengelola data master (unit kerja, akun pengguna, standar mutu, instrumen penilaian), membuka periode audit, dan melakukan plotting penugasan auditor.
2. **Auditee (Unit / Program Studi)** — Mengisi evaluasi diri pada tiap butir instrumen, mengunggah dokumen bukti pendukung, serta mengisi akar masalah dan rencana perbaikan atas temuan audit.
3. **Auditor** — Memeriksa kesesuaian dokumen bukti, menetapkan status (`Sesuai`, `Observasi`, `Minor`, `Mayor`) beserta skor, menerbitkan PTK, dan memverifikasi perbaikan hingga status `Closed`.
4. **Pimpinan** — Memantau persentase kepatuhan mutu per unit, status penyelesaian temuan, dan mencetak Laporan Eksekutif Audit.

```text
Admin Buka Periode & Plotting
        │
        ▼
Auditee Evaluasi Diri & Upload Bukti
        │
        ▼
Auditor Pemeriksaan & Skor ──(Sesuai)──► Selesai
        │
  (Observasi / Minor / Mayor)
        ▼
Temuan (PTK) Diterbitkan ──► Auditee Tindak Lanjut ──► Auditor Verifikasi (Closed)
```

---

## Struktur Direktori

```text
TugasKelompok3/
├── database/
│   ├── schema.sql          # DDL MySQL (8 tabel inti)
│   └── seed.sql            # Data awal & akun demo
├── backend/
│   ├── src/
│   │   ├── config/         # Pool koneksi MySQL & konfigurasi Multer
│   │   ├── middleware/     # Middleware autentikasi JWT & RBAC
│   │   ├── routes/         # auth, master, assignments, audit, findings, dashboard
│   │   └── index.js
│   ├── uploads/            # Penyimpanan file bukti audit
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # AppLayout, StatusBadge
│   │   ├── context/        # AuthContext
│   │   ├── lib/            # Axios client & interceptors
│   │   └── pages/          # Halaman per role & alur audit
│   └── package.json
└── package.json            # Root script (concurrently)
```

---

## Instalasi & Menjalankan Secara Lokal

### 1. Prasyarat
- Node.js v18 atau lebih baru
- MySQL Server (XAMPP, Laragon, Docker, atau MySQL native)

### 2. Setup Database (Manual SQL)
Jalankan file berikut secara berurutan di MySQL (via phpMyAdmin, DBeaver, atau MySQL CLI):
1. `database/schema.sql` — membuat database `si_ami` dan seluruh tabel relasional.
2. `database/seed.sql` — mengisi contoh unit, standar, instrumen, penugasan, temuan, dan 4 akun demo.

### 3. Konfigurasi Environment Backend
Salin file `backend/.env.example` menjadi `backend/.env`, lalu sesuaikan kredensial MySQL lokal:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=si_ami
JWT_SECRET=ganti_dengan_secret_key_aman
```

### 4. Instalasi Dependensi & Menjalankan Aplikasi
Dari root folder proyek (`TugasKelompok3/`):

```bash
# Install dependensi root, backend, dan frontend sekaligus
npm run install:all

# Menjalankan backend (port 5000) dan frontend (port 5173) secara bersamaan
npm run dev
```

Akses aplikasi melalui browser pada `http://localhost:5173`.

---

## Akun Demo (Data Seed)

Seluruh akun bawaan pada `database/seed.sql` menggunakan password: **`password123`**

| Role | Email | Ruang Lingkup |
| :--- | :--- | :--- |
| **Admin LPM** | `admin@siami.ac.id` | Master data, periode, plotting penugasan |
| **Auditor** | `auditor@siami.ac.id` | Pemeriksaan bukti, penilaian, verifikasi PTK |
| **Auditee** | `auditee@siami.ac.id` | Evaluasi diri `PRODI-SI`, unggah bukti, tindak lanjut |
| **Pimpinan** | `pimpinan@siami.ac.id` | Dashboard eksekutif & cetak laporan |

---

## Ringkasan Endpoint API

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Autentikasi pengguna dan penerbitan JWT |
| `GET` | `/api/auth/me` | Profil pengguna aktif |
| `GET/POST` | `/api/master/units` | Daftar dan tambah unit kerja |
| `GET/POST` | `/api/master/users` | Manajemen akun pengguna (Admin) |
| `GET/POST` | `/api/master/standards` | Standar mutu dan instrumen checklist |
| `GET/POST` | `/api/master/periods` | Manajemen periode audit |
| `GET/POST` | `/api/assignments` | Daftar dan plotting penugasan audit |
| `GET` | `/api/assignments/:id/checklist` | Detail instrumen dan jawaban pada penugasan |
| `PUT` | `/api/audit/responses/:id/self` | Simpan evaluasi diri & unggah file bukti (Auditee) |
| `PUT` | `/api/audit/responses/:id/review` | Simpan penilaian, skor, dan terbitkan PTK (Auditor) |
| `GET` | `/api/findings` | Daftar temuan ketidaksesuaian (PTK) |
| `PUT` | `/api/findings/:id/follow-up` | Unggah akar masalah, perbaikan, dan bukti (Auditee) |
| `PUT` | `/api/findings/:id/verify` | Verifikasi dan penutupan temuan (Auditor) |
| `GET` | `/api/dashboard/summary` | Agregasi ketercapaian mutu dan statistik temuan |
