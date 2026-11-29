const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// --- LOCATIONS ---
router.get('/locations', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM locations ORDER BY code ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat data lokasi.' });
  }
});

router.post('/locations', authorize('admin'), async (req, res) => {
  try {
    const { code, name, pic_name } = req.body;
    if (!code || !name) {
      return res.status(400).json({ message: 'Kode dan nama lokasi wajib diisi.' });
    }
    const [result] = await pool.query(
      'INSERT INTO locations (code, name, pic_name) VALUES (?, ?, ?)',
      [code.trim().toUpperCase(), name.trim(), pic_name?.trim() || null]
    );
    res.status(201).json({ id: result.insertId, code, name, pic_name });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Kode lokasi sudah terdaftar.' });
    }
    res.status(500).json({ message: 'Gagal menambahkan lokasi.' });
  }
});

router.delete('/locations/:id', authorize('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM locations WHERE id = ?', [req.params.id]);
    res.json({ message: 'Lokasi berhasil dihapus.' });
  } catch {
    res.status(400).json({ message: 'Lokasi masih digunakan oleh data barang atau pengguna.' });
  }
});

// --- CATEGORIES ---
router.get('/categories', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY code ASC');
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Gagal memuat kategori barang.' });
  }
});

router.post('/categories', authorize('admin'), async (req, res) => {
  try {
    const { code, name, type } = req.body;
    if (!code || !name || !['aset_tetap', 'habis_pakai'].includes(type)) {
      return res.status(400).json({ message: 'Kode, nama, dan jenis kategori wajib valid.' });
    }
    const [result] = await pool.query(
      'INSERT INTO categories (code, name, type) VALUES (?, ?, ?)',
      [code.trim().toUpperCase(), name.trim(), type]
    );
    res.status(201).json({ id: result.insertId, code, name, type });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Kode kategori sudah terdaftar.' });
    }
    res.status(500).json({ message: 'Gagal menambahkan kategori.' });
  }
});

router.delete('/categories/:id', authorize('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Kategori berhasil dihapus.' });
  } catch {
    res.status(400).json({ message: 'Kategori masih digunakan oleh barang inventaris.' });
  }
});

// --- USERS ---
router.get('/users', authorize('admin'), async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.location_id, l.name AS location_name, u.created_at
       FROM users u
       LEFT JOIN locations l ON u.location_id = l.id
       ORDER BY u.role ASC, u.name ASC`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Gagal memuat daftar pengguna.' });
  }
});

router.post('/users', authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, role, location_id } = req.body;
    if (!name || !email || !password || !['admin', 'petugas', 'pemohon', 'pimpinan'].includes(role)) {
      return res.status(400).json({ message: 'Nama, email, password, dan role wajib valid.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role, location_id) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.trim(), passwordHash, role, location_id || null]
    );
    res.status(201).json({ id: result.insertId, name, email, role });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    res.status(500).json({ message: 'Gagal menambahkan pengguna.' });
  }
});

router.delete('/users/:id', authorize('admin'), async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'Tidak dapat menghapus akun yang sedang aktif.' });
    }
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'Pengguna berhasil dihapus.' });
  } catch {
    res.status(500).json({ message: 'Gagal menghapus pengguna.' });
  }
});

module.exports = router;
