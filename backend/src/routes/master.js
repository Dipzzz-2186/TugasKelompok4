const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// --- UNITS ---
router.get('/units', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM units ORDER BY code ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memuat data unit.' });
  }
});

router.post('/units', authorize('admin'), async (req, res) => {
  try {
    const { code, name, head_name } = req.body;
    if (!code || !name) {
      return res.status(400).json({ message: 'Kode dan nama unit wajib diisi.' });
    }
    const [result] = await pool.query(
      'INSERT INTO units (code, name, head_name) VALUES (?, ?, ?)',
      [code.trim().toUpperCase(), name.trim(), head_name?.trim() || null]
    );
    res.status(201).json({ id: result.insertId, code, name, head_name });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Kode unit sudah terdaftar.' });
    }
    res.status(500).json({ message: 'Gagal menambahkan unit.' });
  }
});

router.delete('/units/:id', authorize('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM units WHERE id = ?', [req.params.id]);
    res.json({ message: 'Unit berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus unit.' });
  }
});

// --- USERS ---
router.get('/users', authorize('admin'), async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.unit_id, un.name AS unit_name, u.created_at
       FROM users u
       LEFT JOIN units un ON u.unit_id = un.id
       ORDER BY u.role ASC, u.name ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat daftar user.' });
  }
});

router.get('/auditors', authorize('admin'), async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email FROM users WHERE role = 'auditor' ORDER BY name ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat daftar auditor.' });
  }
});

router.post('/users', authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, role, unit_id } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Nama, email, password, dan role wajib diisi.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role, unit_id) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.trim(), passwordHash, role, role === 'auditee' ? unit_id || null : null]
    );
    res.status(201).json({ id: result.insertId, name, email, role });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    res.status(500).json({ message: 'Gagal menambahkan user.' });
  }
});

router.delete('/users/:id', authorize('admin'), async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'Tidak dapat menghapus akun yang sedang login.' });
    }
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus user.' });
  }
});

// --- STANDARDS & INSTRUMENTS ---
router.get('/standards', async (_req, res) => {
  try {
    const [standards] = await pool.query('SELECT * FROM standards ORDER BY code ASC');
    const [instruments] = await pool.query('SELECT * FROM instruments ORDER BY code ASC');
    const grouped = standards.map((std) => ({
      ...std,
      instruments: instruments.filter((inst) => inst.standard_id === std.id),
    }));
    res.json(grouped);
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat standar dan instrumen.' });
  }
});

router.post('/standards', authorize('admin'), async (req, res) => {
  try {
    const { code, name, description } = req.body;
    if (!code || !name) {
      return res.status(400).json({ message: 'Kode dan nama standar wajib diisi.' });
    }
    const [result] = await pool.query(
      'INSERT INTO standards (code, name, description) VALUES (?, ?, ?)',
      [code.trim().toUpperCase(), name.trim(), description?.trim() || null]
    );
    res.status(201).json({ id: result.insertId, code, name, description });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Kode standar sudah terdaftar.' });
    }
    res.status(500).json({ message: 'Gagal menambahkan standar.' });
  }
});

router.post('/instruments', authorize('admin'), async (req, res) => {
  try {
    const { standard_id, code, question, required_evidence, weight } = req.body;
    if (!standard_id || !code || !question) {
      return res.status(400).json({ message: 'Standar, kode, dan pertanyaan wajib diisi.' });
    }
    const [result] = await pool.query(
      'INSERT INTO instruments (standard_id, code, question, required_evidence, weight) VALUES (?, ?, ?, ?, ?)',
      [standard_id, code.trim().toUpperCase(), question.trim(), required_evidence?.trim() || null, Number(weight) || 10]
    );
    res.status(201).json({ id: result.insertId, standard_id, code, question });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Kode instrumen sudah terdaftar.' });
    }
    res.status(500).json({ message: 'Gagal menambahkan instrumen.' });
  }
});

router.delete('/instruments/:id', authorize('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM instruments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Instrumen berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus instrumen.' });
  }
});

// --- AUDIT PERIODS ---
router.get('/periods', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM audit_periods ORDER BY year DESC, id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Gagal memuat periode audit.' });
  }
});

router.post('/periods', authorize('admin'), async (req, res) => {
  try {
    const { name, year, start_date, end_date, status } = req.body;
    if (!name || !year || !start_date || !end_date) {
      return res.status(400).json({ message: 'Semua field periode wajib diisi.' });
    }
    const [result] = await pool.query(
      'INSERT INTO audit_periods (name, year, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), Number(year), start_date, end_date, status || 'active']
    );
    res.status(201).json({ id: result.insertId, name, year, status: status || 'active' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambahkan periode audit.' });
  }
});

router.patch('/periods/:id/status', authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['draft', 'active', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Status periode tidak valid.' });
    }
    await pool.query('UPDATE audit_periods SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status periode berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui status periode.' });
  }
});

module.exports = router;
