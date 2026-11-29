# SI-TKB — Sistem Informasi Tata Kelola Barang

Aplikasi web berbasis **Express.js**, **React**, dan **MySQL** untuk mengelola siklus hidup barang dan aset organisasi secara terstruktur—mulai dari pengajuan pengadaan, penerimaan ke inventaris, distribusi dan peminjaman aset, pemeliharaan kerusakan, hingga pencatatan mutasi stok dan laporan eksekutif.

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
| **Visualisasi & Ikon** | Recharts, Lucide React | Grafik valuasi aset per kategori barang |
| **Backend** | Node.js, Express.js 4 | REST API transaksional dengan validasi `zod` |
| **Autentikasi** | JSON Web Token (`jsonwebtoken`), `bcryptjs` | Autentikasi stateless dengan *Role-Based Access Control* |
| **File Handling** | `multer` | Unggah lampiran pengadaan & foto laporan kerusakan |
| **Database** | MySQL 8+ (`mysql2/promise`) | Query SQL langsung dengan transaksi ACID pada mutasi stok |

---

## Hak Akses & Alur Kerja Sistem

Sistem membagi pengguna ke dalam **4 role**:

1. **Admin Aset (`admin`)** — Mengelola master lokasi, kategori barang, pengguna, katalog barang, serta verifikasi akhir pengadaan dan penghapusan aset.
2. **Petugas Gudang (`petugas`)** — Memproses penerimaan pengadaan ke stok, serah-terima pengambilan/peminjaman barang, verifikasi kondisi pengembalian aset, dan pemeliharaan barang.
3. **Unit / Pemohon (`pemohon`)** — Mengajukan permohonan pengadaan barang baru, mengajukan peminjaman aset atau pengambilan barang habis pakai, serta melaporkan kerusakan barang.
4. **Pimpinan (`pimpinan`)** — Memberikan persetujuan (*approval*) pengajuan pengadaan barang, memantau valuasi aset dan peringatan stok kritis, serta mencetak Laporan Inventaris.

```text
Pemohon Ajukan Pengadaan ──► Pimpinan Setujui ──► Petugas Terima ke Stok (+ Mutasi Masuk)
Pemohon Pinjam / Ambil   ──► Petugas Serahkan ──► Pengembalian & Cek Kondisi (+ Mutasi Kembali)
Pemohon Lapor Kerusakan  ──► Petugas Perbaiki ──► Selesai (Baik) atau Afkir / Dihapuskan
```

---

## Menjalankan Aplikasi

### Prasyarat
- Node.js v18 atau lebih baru
- MySQL Server aktif

### Langkah Setup
1. Impor file SQL pada `database/schema.sql` dan `database/seed.sql` ke MySQL lokal.
2. Salin `backend/.env.example` menjadi `backend/.env` lalu sesuaikan konfigurasi koneksi MySQL (`DB_NAME=si_tkb`).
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
| **Admin Aset** | `admin@sitkb.id` | Master data, katalog barang, pengadaan & mutasi |
| **Petugas Gudang** | `petugas@sitkb.id` | Terima barang, serah-terima, pengembalian, pemeliharaan |
| **Unit / Pemohon** | `pemohon@sitkb.id` | Ajuan pengadaan, pinjam/ambil barang, lapor kerusakan |
| **Pimpinan** | `pimpinan@sitkb.id` | Approval pengadaan, dashboard valuasi, cetak laporan |

---

## Ringkasan Endpoint API

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Autentikasi pengguna dan penerbitan JWT |
| `GET/POST` | `/api/master/locations` | Daftar dan tambah lokasi/unit kerja |
| `GET/POST` | `/api/master/categories` | Daftar dan tambah kategori barang |
| `GET/POST` | `/api/master/users` | Manajemen akun pengguna (Admin) |
| `GET/POST/PATCH` | `/api/items` | Katalog inventaris, opname/mutasi lokasi |
| `GET` | `/api/items/:id/movements` | Kartu mutasi keluar-masuk per barang |
| `GET/POST` | `/api/procurements` | Daftar dan pengajuan pengadaan barang |
| `PATCH/POST` | `/api/procurements/:id/decision` & `/receive` | Approval pimpinan & penerimaan barang ke gudang |
| `GET/POST/PATCH` | `/api/loans` | Permintaan pinjam/ambil, serah-terima, dan pengembalian |
| `GET/POST/PATCH` | `/api/maintenance` | Laporan kerusakan, perbaikan, dan penghapusan barang |
| `GET` | `/api/dashboard/summary` | Ringkasan valuasi aset, stok menipis, dan mutasi terbaru |
