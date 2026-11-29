-- ==========================================================
-- Data Awal (Seed) Sistem Informasi Tata Kelola Barang (SI-TKB)
-- Jalankan setelah schema.sql berhasil dijalankan di MySQL.
-- Password semua akun demo: password123
-- ==========================================================

USE si_tkb;

-- 1. Lokasi / Unit Kerja / Gudang
INSERT INTO locations (id, code, name, pic_name) VALUES
  (1, 'GDG-PUSAT', 'Gudang Logistik Pusat', 'Budi Hartono'),
  (2, 'LAB-SI', 'Laboratorium Sistem Informasi', 'Dr. Ahmad Fauzi, M.Kom'),
  (3, 'RUANG-TU', 'Tata Usaha & Administrasi Fakultas', 'Siti Rahma, S.E');

-- 2. Kategori Barang
INSERT INTO categories (id, code, name, type) VALUES
  (1, 'ELK', 'Perangkat Elektronik & IT', 'aset_tetap'),
  (2, 'FRN', 'Furnitur & Perlengkapan Ruang', 'aset_tetap'),
  (3, 'LAB', 'Peralatan Praktikum & Jaringan', 'aset_tetap'),
  (4, 'ATK', 'Alat Tulis & Barang Habis Pakai', 'habis_pakai');

-- 3. Akun Demo (4 Role) -> Password: password123
INSERT INTO users (id, name, email, password_hash, role, location_id) VALUES
  (1, 'Andi Wijaya (Admin)', 'admin@sitkb.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'admin', 1),
  (2, 'Budi Hartono (Petugas)', 'petugas@sitkb.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'petugas', 1),
  (3, 'Siti Rahma (Unit/Pemohon)', 'pemohon@sitkb.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'pemohon', 2),
  (4, 'Prof. Hendro (Pimpinan)', 'pimpinan@sitkb.id', '$2a$10$d1TYLbHHZQt8oFI4Jajzru6g8wWObHdfTuW/K1wo222rxlp7sOBq2', 'pimpinan', NULL);

-- 4. Master Barang & Aset
INSERT INTO items (id, code, name, category_id, location_id, unit_measure, stock_qty, min_stock, unit_price, condition_status, acquisition_date) VALUES
  (1, 'AST-ELK-001', 'Proyektor Epson EB-X51', 1, 1, 'Unit', 6, 2, 6500000.00, 'baik', '2025-03-10'),
  (2, 'AST-ELK-002', 'Laptop ThinkPad L14 Gen 4', 1, 2, 'Unit', 8, 3, 13500000.00, 'baik', '2025-06-15'),
  (3, 'AST-FRN-001', 'Meja Kerja Ergonomis 140cm', 2, 3, 'Unit', 12, 3, 2100000.00, 'baik', '2024-11-20'),
  (4, 'AST-LAB-001', 'Router Mikrotik RB4011', 3, 2, 'Unit', 2, 3, 3200000.00, 'rusak_ringan', '2024-08-05'),
  (5, 'BRG-ATK-001', 'Kertas HVS A4 80gsm', 4, 1, 'Rim', 4, 10, 52000.00, 'baik', '2026-10-01'),
  (6, 'BRG-ATK-002', 'Tinta Printer Epson 003 Set', 4, 1, 'Paket', 15, 5, 340000.00, 'baik', '2026-10-12');

-- 5. Pengajuan Pengadaan Contoh
INSERT INTO procurement_requests (id, request_code, requester_id, location_id, item_name, category_id, quantity, estimated_unit_price, reason, status, approved_by, approved_at) VALUES
  (1, 'PRQ-2026-001', 3, 2, 'Switch Managed 24-Port Gigabit', 3, 2, 4200000.00, 'Kebutuhan praktikum jaringan komputer semester ganjil.', 'pending', NULL, NULL),
  (2, 'PRQ-2026-002', 3, 3, 'Kertas HVS A4 80gsm (Stok Bulanan)', 4, 20, 52000.00, 'Stok kertas di bawah batas minimum (tersisa 4 rim).', 'approved', 4, '2026-11-25 10:00:00');

-- 6. Peminjaman & Pengambilan Barang Contoh
INSERT INTO item_loans (id, loan_code, item_id, borrower_id, location_id, quantity, request_type, purpose, borrow_date, due_date, status, handled_by) VALUES
  (1, 'LON-2026-001', 1, 3, 2, 1, 'peminjaman', 'Seminar Proposal Mahasiswa Sistem Informasi', '2026-11-26', '2026-12-03', 'approved', 2),
  (2, 'LON-2026-002', 6, 3, 3, 2, 'pengambilan', 'Pencetakan berkas akreditasi prodi', '2026-11-28', NULL, 'pending', NULL);

-- 7. Pemeliharaan & Kerusakan Contoh
INSERT INTO maintenance_logs (id, item_id, reported_by, issue_description, action_taken, cost, status) VALUES
  (1, 4, 3, 'Port ether3 dan ether4 sering putus koneksi saat beban penuh.', 'Sedang pengecekan modul power dan firmware ulang oleh teknisi.', 350000.00, 'in_repair');

-- 8. Riwayat Mutasi Stok Awal
INSERT INTO stock_movements (item_id, movement_type, quantity_change, reference_note, performed_by) VALUES
  (1, 'masuk', 7, 'Saldo awal inventaris Proyektor Gudang Pusat', 1),
  (1, 'pinjam', -1, 'Dipinjam melalui LON-2026-001 (Seminar Proposal)', 2),
  (2, 'masuk', 8, 'Penerimaan aset pengadaan Lab SI', 1),
  (5, 'masuk', 20, 'Pembelian stok ATK Oktober 2026', 2),
  (5, 'keluar', -16, 'Distribusi rutin ke unit TU & Fakultas', 2);
