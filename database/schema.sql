-- ==========================================================
-- Sistem Informasi Tata Kelola Barang (SI-TKB)
-- Jalankan query ini secara manual di MySQL (phpMyAdmin / MySQL CLI / DBeaver)
-- ==========================================================

CREATE DATABASE IF NOT EXISTS si_tkb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE si_tkb;

-- 1. Tabel Lokasi / Unit Kerja / Gudang
CREATE TABLE IF NOT EXISTS locations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  pic_name VARCHAR(100) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel Kategori Barang
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  type ENUM('aset_tetap', 'habis_pakai') NOT NULL DEFAULT 'aset_tetap',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabel Users (4 Role: admin, petugas, pemohon, pimpinan)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'petugas', 'pemohon', 'pimpinan') NOT NULL,
  location_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_location
    FOREIGN KEY (location_id) REFERENCES locations(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- 4. Tabel Master Barang & Aset
CREATE TABLE IF NOT EXISTS items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  category_id INT NOT NULL,
  location_id INT NOT NULL,
  unit_measure VARCHAR(30) NOT NULL DEFAULT 'Unit',
  stock_qty INT NOT NULL DEFAULT 0,
  min_stock INT NOT NULL DEFAULT 2,
  unit_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  condition_status ENUM('baik', 'rusak_ringan', 'rusak_berat', 'dihapuskan') NOT NULL DEFAULT 'baik',
  acquisition_date DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_items_location
    FOREIGN KEY (location_id) REFERENCES locations(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Tabel Pengajuan Pengadaan Barang
CREATE TABLE IF NOT EXISTS procurement_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_code VARCHAR(30) NOT NULL UNIQUE,
  requester_id INT NOT NULL,
  location_id INT NOT NULL,
  item_name VARCHAR(150) NOT NULL,
  category_id INT NOT NULL,
  quantity INT NOT NULL,
  estimated_unit_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  reason TEXT NOT NULL,
  attachment_path VARCHAR(255) NULL,
  attachment_name VARCHAR(255) NULL,
  status ENUM('pending', 'approved', 'rejected', 'received') NOT NULL DEFAULT 'pending',
  approved_by INT NULL,
  approved_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_proc_requester
    FOREIGN KEY (requester_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_proc_location
    FOREIGN KEY (location_id) REFERENCES locations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_proc_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_proc_approver
    FOREIGN KEY (approved_by) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Tabel Permintaan Pengambilan & Peminjaman Barang
CREATE TABLE IF NOT EXISTS item_loans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loan_code VARCHAR(30) NOT NULL UNIQUE,
  item_id INT NOT NULL,
  borrower_id INT NOT NULL,
  location_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  request_type ENUM('peminjaman', 'pengambilan') NOT NULL DEFAULT 'peminjaman',
  purpose TEXT NOT NULL,
  borrow_date DATE NOT NULL,
  due_date DATE NULL,
  return_date DATE NULL,
  return_condition ENUM('baik', 'rusak_ringan', 'rusak_berat') NULL,
  status ENUM('pending', 'approved', 'rejected', 'returned') NOT NULL DEFAULT 'pending',
  handled_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_loan_item
    FOREIGN KEY (item_id) REFERENCES items(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_loan_borrower
    FOREIGN KEY (borrower_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_loan_location
    FOREIGN KEY (location_id) REFERENCES locations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_loan_handler
    FOREIGN KEY (handled_by) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. Tabel Pemeliharaan & Laporan Kerusakan Barang
CREATE TABLE IF NOT EXISTS maintenance_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_id INT NOT NULL,
  reported_by INT NOT NULL,
  issue_description TEXT NOT NULL,
  action_taken TEXT NULL,
  cost DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  photo_path VARCHAR(255) NULL,
  photo_name VARCHAR(255) NULL,
  status ENUM('reported', 'in_repair', 'resolved', 'disposed') NOT NULL DEFAULT 'reported',
  reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME NULL,
  CONSTRAINT fk_maint_item
    FOREIGN KEY (item_id) REFERENCES items(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_maint_reporter
    FOREIGN KEY (reported_by) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Tabel Kartu Mutasi / Log Keluar-Masuk Barang
CREATE TABLE IF NOT EXISTS stock_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_id INT NOT NULL,
  movement_type ENUM('masuk', 'keluar', 'pinjam', 'kembali', 'penyesuaian') NOT NULL,
  quantity_change INT NOT NULL,
  reference_note VARCHAR(255) NOT NULL,
  performed_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_item
    FOREIGN KEY (item_id) REFERENCES items(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_mov_user
    FOREIGN KEY (performed_by) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;
