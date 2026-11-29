const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../config/upload');

const router = express.Router();
router.use(authenticate);

// List maintenance & damage logs
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.*,
              i.code AS item_code, i.name AS item_name, i.condition_status AS item_condition,
              l.name AS location_name,
              u.name AS reporter_name
       FROM maintenance_logs m
       JOIN items i ON m.item_id = i.id
       JOIN locations l ON i.location_id = l.id
       JOIN users u ON m.reported_by = u.id
       ORDER BY FIELD(m.status, 'reported', 'in_repair', 'resolved', 'disposed'), m.reported_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('List maintenance error:', err);
    res.status(500).json({ message: 'Gagal memuat log pemeliharaan barang.' });
  }
});

// Report damaged/faulty item
router.post('/', upload.single('photo'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { item_id, issue_description, severity } = req.body;
    if (!item_id || !issue_description) {
      return res.status(400).json({ message: 'Barang dan deskripsi kerusakan wajib diisi.' });
    }

    const photoPath = req.file ? `/uploads/${req.file.filename}` : null;
    const photoName = req.file ? req.file.originalname : null;
    const condition = severity === 'rusak_berat' ? 'rusak_berat' : 'rusak_ringan';

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO maintenance_logs (item_id, reported_by, issue_description, photo_path, photo_name, status)
       VALUES (?, ?, ?, ?, ?, 'reported')`,
      [item_id, req.user.id, issue_description.trim(), photoPath, photoName]
    );

    await conn.query('UPDATE items SET condition_status = ? WHERE id = ?', [condition, item_id]);

    await conn.commit();
    res.status(201).json({ id: result.insertId, message: 'Laporan kerusakan barang berhasil dicatat.' });
  } catch (err) {
    await conn.rollback();
    console.error('Report maintenance error:', err);
    res.status(500).json({ message: 'Gagal melaporkan kerusakan barang.' });
  } finally {
    conn.release();
  }
});

// Update maintenance progress / resolve / dispose (Petugas / Admin)
router.patch('/:id', authorize('petugas', 'admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { status, action_taken, cost } = req.body;
    if (!['in_repair', 'resolved', 'disposed'].includes(status)) {
      return res.status(400).json({ message: 'Status pemeliharaan tidak valid.' });
    }

    const [rows] = await conn.query('SELECT * FROM maintenance_logs WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Log pemeliharaan tidak ditemukan.' });
    }

    const log = rows[0];
    await conn.beginTransaction();

    await conn.query(
      `UPDATE maintenance_logs
       SET status = ?, action_taken = ?, cost = ?, resolved_at = ?
       WHERE id = ?`,
      [
        status,
        action_taken?.trim() || log.action_taken,
        Math.max(Number(cost) || 0, 0),
        status === 'resolved' || status === 'disposed' ? new Date() : null,
        log.id,
      ]
    );

    if (status === 'resolved') {
      await conn.query(`UPDATE items SET condition_status = 'baik' WHERE id = ?`, [log.item_id]);
    } else if (status === 'disposed') {
      await conn.query(`UPDATE items SET condition_status = 'dihapuskan', stock_qty = 0 WHERE id = ?`, [log.item_id]);
      await conn.query(
        `INSERT INTO stock_movements (item_id, movement_type, quantity_change, reference_note, performed_by)
         VALUES (?, 'penyesuaian', 0, 'Barang dihapuskan / afkir melalui pemeliharaan', ?)`,
        [log.item_id, req.user.id]
      );
    }

    await conn.commit();
    res.json({ message: 'Status pemeliharaan berhasil diperbarui.' });
  } catch (err) {
    await conn.rollback();
    console.error('Update maintenance error:', err);
    res.status(500).json({ message: 'Gagal memperbarui status pemeliharaan.' });
  } finally {
    conn.release();
  }
});

module.exports = router;
