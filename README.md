# SI-AMI — Sistem Informasi Audit Mutu Internal

Aplikasi web berbasis **Express.js**, **React**, dan **MySQL** untuk mengelola siklus Audit Mutu Internal (AMI) secara terstruktur—mulai dari penyusunan standar dan instrumen, plotting auditor, pengisian evaluasi diri beserta unggah dokumen bukti (*evidence*), penerbitan Permintaan Tindakan Koreksi (PTK), hingga verifikasi tindak lanjut dan pelaporan eksekutif.

---

## Tech Stack

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwind-css&logoColor=38BDF8" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite 7, Tailwind CSS 3 | SPA dengan *role-based routing* dan cetak laporan (`@media print`) |
| **Visualisasi & Ikon** | Recharts, Lucide React | Grafik ketercapaian mutu per unit kerja |
| **Backend** | Node.js, Express.js 4 | REST API modular dengan validasi `zod` |
| **Autentikasi** | JSON Web Token (`jsonwebtoken`), `bcryptjs` | Autentikasi stateless dengan *Role-Based Access Control* |
| **File Handling** | `multer` | Unggah dokumen bukti audit (PDF, gambar, Word, Excel hingga 10 MB) |
| **Database** | MySQL 8+ (`mysql2/promise`) | Koneksi pool query SQL langsung |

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

## Menjalankan Aplikasi

### Prasyarat
- Node.js v18 atau lebih baru
- MySQL Server aktif

### Langkah Setup
1. Impor file SQL pada `database/schema.sql` dan `database/seed.sql` ke MySQL lokal.
2. Salin `backend/.env.example` menjadi `backend/.env` lalu sesuaikan konfigurasi koneksi MySQL:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=si_ami
   JWT_SECRET=ganti_dengan_secret_key_aman
   ```
3. Instal dependensi dan jalankan backend + frontend dari root proyek (`TugasKelompok3/`):
   ```bash
   npm run install:all
   npm run dev
   ```
   Frontend berjalan di `http://localhost:5173` dan backend API di `http://localhost:5000`.

---

## Akun Demo

Seluruh akun bawaan menggunakan password: **`password123`**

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
