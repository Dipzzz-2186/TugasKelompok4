# SI-AMI — Sistem Informasi Audit Mutu Internal

Platform web untuk mengelola siklus Audit Mutu Internal (AMI) secara terstruktur—mulai dari penjadwalan audit, pengumpulan bukti evaluasi diri, pencatatan temuan ketidaksesuaian (PTK), hingga pelaporan capaian mutu unit kerja.

## Tech Stack

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwind-css&logoColor=38BDF8" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

## Ringkasan Fitur & Peran Pengguna

Aplikasi ini mendukung empat peran utama dalam alur penjaminan mutu:

- **Admin (LPM / QA)** — Mengelola standar mutu, butir instrumen, unit kerja, periode audit, serta plotting penugasan auditor.
- **Auditee (Unit / Prodi)** — Mengisi evaluasi diri, mengunggah dokumen bukti (*evidence*), serta mengirimkan akar masalah dan rencana perbaikan atas temuan audit.
- **Auditor** — Memeriksa bukti, menetapkan skor dan status kesesuaian, menerbitkan Permintaan Tindakan Koreksi (PTK), dan memverifikasi perbaikan hingga berstatus *Closed*.
- **Pimpinan** — Memantau indeks kepatuhan mutu per unit kerja dan mencetak laporan eksekutif hasil audit.

## Menjalankan Aplikasi

1. Instal seluruh dependensi dari root proyek:
   ```bash
   npm run install:all
   ```
2. Sesuaikan konfigurasi environment pada `backend/.env` berdasarkan `backend/.env.example`.
3. Jalankan backend dan frontend secara bersamaan:
   ```bash
   npm run dev
   ```
   Frontend berjalan di `http://localhost:5173` dan backend API di `http://localhost:5000`.
