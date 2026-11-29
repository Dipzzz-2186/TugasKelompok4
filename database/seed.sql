-- ==========================================================
-- Data Awal (Seed) Sistem Informasi Audit Mutu Internal (SI-AMI)
-- Jalankan setelah schema.sql berhasil dijalankan di MySQL.
-- Password semua akun demo: password123
-- ==========================================================

USE si_ami;

-- 1. Unit Kerja / Program Studi
INSERT INTO units (id, code, name, head_name) VALUES
  (1, 'PRODI-SI', 'Program Studi Sistem Informasi', 'Dr. Ahmad Fauzi, M.Kom'),
  (2, 'PRODI-TI', 'Program Studi Teknik Informatika', 'Dr. Rina Marlina, M.T'),
  (3, 'BAAK', 'Biro Administrasi Akademik & Kemahasiswaan', 'Hendra Wijaya, S.E., M.M');

-- 2. Akun Demo (4 Role) -> Password: password123
INSERT INTO users (id, name, email, password_hash, role, unit_id) VALUES
  (1, 'Admin LPM Mutu', 'admin@siami.ac.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'admin', NULL),
  (2, 'Budi Santoso (Auditor)', 'auditor@siami.ac.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'auditor', NULL),
  (3, 'Siti Rahma (Auditee SI)', 'auditee@siami.ac.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'auditee', 1),
  (4, 'Prof. Hendro (Pimpinan)', 'pimpinan@siami.ac.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'pimpinan', NULL);

-- 3. Periode Audit
INSERT INTO audit_periods (id, name, year, start_date, end_date, status) VALUES
  (1, 'Audit Mutu Internal Semester Ganjil 2026/2027', 2026, '2026-11-01', '2026-12-20', 'active');

-- 4. Standar Mutu
INSERT INTO standards (id, code, name, description) VALUES
  (1, 'STD-01', 'Standar Pembelajaran & Kurikulum', 'Kesesuaian RPS, pelaksanaan perkuliahan, dan evaluasi hasil belajar.'),
  (2, 'STD-02', 'Standar Dosen & Tenaga Kependidikan', 'Kualifikasi, rasio dosen-mahasiswa, dan pengembangan kompetensi.'),
  (3, 'STD-03', 'Standar Tata Pamong & Layanan Akademik', 'Ketersediaan SOP layanan, dokumentasi arsip, dan kepuasan mahasiswa.');

-- 5. Instrumen Pertanyaan Audit
INSERT INTO instruments (id, standard_id, code, question, required_evidence, weight) VALUES
  (1, 1, 'INS-1.1', 'Apakah seluruh mata kuliah pada semester berjalan memiliki Rencana Pembelajaran Semester (RPS) yang telah disahkan?', 'Dokumen PDF Rekap RPS & Lembar Pengesahan Kaprodi', 20),
  (2, 1, 'INS-1.2', 'Apakah persentase kehadiran dosen dalam perkuliahan mencapai minimal 85% sesuai kalender akademik?', 'Rekap Berita Acara Perkuliahan (BAP) & Presensi', 20),
  (3, 2, 'INS-2.1', 'Apakah rasio jumlah dosen tetap terhadap mahasiswa memenuhi standar maksimal 1:30?', 'SK Penugasan Mengajar & Data PDDIKTI', 20),
  (4, 2, 'INS-2.2', 'Apakah setiap dosen memiliki minimal 1 publikasi ilmiah atau kegiatan pengabdian masyarakat dalam 1 tahun terakhir?', 'Sertifikat / Link Publikasi SINTA atau Prosiding', 20),
  (5, 3, 'INS-3.1', 'Apakah unit memiliki dokumen SOP layanan akademik yang mutakhir dan disosialisasikan?', 'Dokumen SOP Terkendali & Bukti Sosialisasi', 20);

-- 6. Penugasan Audit Contoh (Prodi Sistem Informasi diaudit oleh Budi Santoso)
INSERT INTO audit_assignments (id, period_id, unit_id, auditor_id, status) VALUES
  (1, 1, 1, 2, 'in_progress');

-- 7. Inisialisasi Checklist Jawaban untuk Penugasan #1
INSERT INTO audit_responses (id, assignment_id, instrument_id, self_status, self_note, auditor_status, auditor_note, score) VALUES
  (1, 1, 1, 'memenuhi', 'Seluruh 32 mata kuliah sudah memiliki RPS terbaru.', 'sesuai', 'RPS lengkap dan bertanda tangan.', 20),
  (2, 1, 2, 'memenuhi', 'Rata-rata kehadiran dosen 91%.', 'sesuai', 'BAP sesuai dengan rekap sistem akademik.', 20),
  (3, 1, 3, 'belum_memenuhi', 'Rasio saat ini 1:34 karena ada 1 dosen sedang tugas belajar.', 'minor', 'Rasio melebihi standar 1:30, perlu rencana rekrutmen atau dosen tamu.', 10),
  (4, 1, 4, NULL, NULL, 'pending', NULL, 0),
  (5, 1, 5, 'belum_memenuhi', 'SOP masih versi tahun 2023 dan belum direvisi.', 'mayor', 'SOP belum diperbarui sesuai kebijakan kurikulum terbaru.', 0);

-- 8. Contoh Temuan (PTK) dari hasil penilaian Auditor di atas
INSERT INTO findings (id, response_id, assignment_id, category, description, root_cause, corrective_plan, due_date, status) VALUES
  (1, 3, 1, 'minor', 'Rasio dosen tetap terhadap mahasiswa pada Prodi SI adalah 1:34 (melebihi batas 1:30).', 'Terdapat 1 dosen tetap yang sedang menempuh studi S3.', 'Mengajukan pengadaan 1 dosen tetap baru pada semester genap.', '2026-12-15', 'open'),
  (2, 5, 1, 'mayor', 'Dokumen SOP layanan akademik belum diperbarui sejak 2023.', NULL, NULL, '2026-12-10', 'open');
