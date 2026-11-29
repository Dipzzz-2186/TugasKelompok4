-- ==========================================================
-- Sistem Informasi Audit Mutu Internal (SI-AMI)
-- Jalankan query ini secara manual di MySQL (phpMyAdmin / MySQL CLI / DBeaver)
-- ==========================================================

CREATE DATABASE IF NOT EXISTS si_ami
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE si_ami;

-- 1. Tabel Unit Kerja / Program Studi (Auditee)
CREATE TABLE IF NOT EXISTS units (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  head_name VARCHAR(100) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel Users (4 Role: admin, auditor, auditee, pimpinan)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'auditor', 'auditee', 'pimpinan') NOT NULL,
  unit_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_unit
    FOREIGN KEY (unit_id) REFERENCES units(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. Tabel Periode Audit
CREATE TABLE IF NOT EXISTS audit_periods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  year INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('draft', 'active', 'closed') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Tabel Standar Mutu
CREATE TABLE IF NOT EXISTS standards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Tabel Instrumen / Pertanyaan Audit
CREATE TABLE IF NOT EXISTS instruments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  standard_id INT NOT NULL,
  code VARCHAR(30) NOT NULL UNIQUE,
  question TEXT NOT NULL,
  required_evidence TEXT NULL,
  weight INT NOT NULL DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_instruments_standard
    FOREIGN KEY (standard_id) REFERENCES standards(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Tabel Plotting Penugasan Audit (Auditor <-> Unit per Periode)
CREATE TABLE IF NOT EXISTS audit_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  unit_id INT NOT NULL,
  auditor_id INT NOT NULL,
  status ENUM('pending', 'in_progress', 'submitted', 'completed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_period_unit (period_id, unit_id),
  CONSTRAINT fk_assign_period
    FOREIGN KEY (period_id) REFERENCES audit_periods(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_assign_unit
    FOREIGN KEY (unit_id) REFERENCES units(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_assign_auditor
    FOREIGN KEY (auditor_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Tabel Jawaban Evaluasi Diri & Penilaian Auditor
CREATE TABLE IF NOT EXISTS audit_responses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT NOT NULL,
  instrument_id INT NOT NULL,
  self_status ENUM('memenuhi', 'belum_memenuhi', 'tidak_berlaku') NULL,
  self_note TEXT NULL,
  evidence_path VARCHAR(255) NULL,
  evidence_name VARCHAR(255) NULL,
  auditor_status ENUM('pending', 'sesuai', 'observasi', 'minor', 'mayor') NOT NULL DEFAULT 'pending',
  auditor_note TEXT NULL,
  score INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_assignment_instrument (assignment_id, instrument_id),
  CONSTRAINT fk_resp_assignment
    FOREIGN KEY (assignment_id) REFERENCES audit_assignments(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_resp_instrument
    FOREIGN KEY (instrument_id) REFERENCES instruments(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Tabel Temuan (PTK) & Tindak Lanjut Perbaikan
CREATE TABLE IF NOT EXISTS findings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  response_id INT NOT NULL,
  assignment_id INT NOT NULL,
  category ENUM('observasi', 'minor', 'mayor') NOT NULL,
  description TEXT NOT NULL,
  root_cause TEXT NULL,
  corrective_plan TEXT NULL,
  corrective_evidence_path VARCHAR(255) NULL,
  corrective_evidence_name VARCHAR(255) NULL,
  due_date DATE NULL,
  status ENUM('open', 'submitted', 'closed') NOT NULL DEFAULT 'open',
  verified_by INT NULL,
  verified_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_find_response
    FOREIGN KEY (response_id) REFERENCES audit_responses(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_find_assignment
    FOREIGN KEY (assignment_id) REFERENCES audit_assignments(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_find_verifier
    FOREIGN KEY (verified_by) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;
