const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../config/upload');

const router = express.Router();
router.use(authenticate);

// List procurement requests
router.get('/', async (req, res) => {
  try {
    let whereClause = '';
    const params = [];
    if (req.user.role === 'pemohon') {
      whereClause = 'WHERE pr.requester_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await pool.query(
      `SELECT pr.*,
              u.name AS requester_name,
              l.code AS location_code, l.name AS location_name,
              c.name AS category_name, c.type AS category_type,
              app.name AS approver_name
       FROM procurement_requests pr
       JOIN users u ON pr.requester_id = u.id
       JOIN locations l ON pr.location_id = l.id
       JOIN categories c ON pr.category_id = c.id
       LEFT JOIN users app ON pr.approved_by = app.id
       ${whereClause}
       ORDER BY FIELD(pr.status, 'pending', 'approved', 'received', 'rejected'), pr.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error('List procurements error:', err);
    res.status(500).json({ message: 'Gagal memuat data pengadaan.' });
  }
});

// Submit new procurement request
router.post('/', upload.single('attachment'), async (req, res) => {
  try {
    const { item_name, category_id, location_id, quantity, estimated_unit_price, reason } = req.body;
    const targetLocation = location_id || req.user.location_id;

    if (!item_name || !category_id || !targetLocation || !quantity || !reason) {
      return res.status(400).json({ message: 'Lengkapi seluruh data pengajuan pengadaan.' });
    }

    const requestCode = `PRQ-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const attachmentPath = req.file ? `/uploads/${req.file.filename}` : null;
    const attachmentName = req.file ? req.file.originalname : null;

    const [result] = await pool.query(
      `INSERT INTO procurement_requests
       (request_code, requester_id, location_id, item_name, category_id, quantity, estimated_unit_price, reason, attachment_path, attachment_name, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        requestCode,
        req.user.id,
        targetLocation,
        item_name.trim(),
        category_id,
        Math.max(Number(quantity) || 1, 1),
        Math.max(Number(estimated_unit_price) || 0, 0),
        reason.trim(),
        attachmentPath,
        attachmentName,
      ]
    );

    res.status(201).json({ id: result.insertId, request_code: requestCode, message: 'Pengajuan pengadaan berhasil dikirim.' });
  } catch (err) {
    console.error('Create procurement error:', err);
    res.status(500).json({ message: 'Gagal mengajukan pengadaan.' });
  }
});

// Approve or Reject procurement request (Pimpinan / Admin)
router.patch('/:id/decision', authorize('pimpinan', 'admin'), async (req, res) => {
  try {
    const { decision } = req.body; // 'approved' | 'rejected'
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Keputusan harus approved atau rejected.' });
    }

    const [rows] = await pool.query('SELECT status FROM procurement_requests WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }
    if (rows[0].status !== 'pending') {
      return res.status(400).json({ message: 'Hanya pengajuan berstatus pending yang dapat diproses.' });
    }

    await pool.query(
      `UPDATE procurement_requests SET status = ?, approved_by = ?, approved_at = NOW() WHERE id = ?`,
      [decision, req.user.id, req.params.id]
    );

    res.json({
      message: decision === 'approved' ? 'Pengajuan pengadaan disetujui.' : 'Pengajuan pengadaan ditolak.',
    });
  } catch (err) {
    console.error('Procurement decision error:', err);
    res.status(500).json({ message: 'Gagal memproses keputusan pengadaan.' });
  }
});

// Receive approved procurement into inventory (Petugas / Admin)
router.post('/:id/receive', authorize('petugas', 'admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { existing_item_id, item_code, unit_measure } = req.body;

    const [rows] = await conn.query('SELECT * FROM procurement_requests WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Data pengadaan tidak ditemukan.' });
    }

    const proc = rows[0];
    if (proc.status !== 'approved') {
      return res.status(400).json({ message: 'Pengadaan harus disetujui terlebih dahulu sebelum diterima ke gudang.' });
    }

    await conn.beginTransaction();

    let targetItemId = existing_item_id ? Number(existing_item_id) : null;
    if (targetItemId) {
      await conn.query('UPDATE items SET stock_qty = stock_qty + ? WHERE id = ?', [proc.quantity, targetItemId]);
    } else {
      const code = (item_code || `AST-${String(Date.now()).slice(-5)}`).trim().toUpperCase();
      const [insertRes] = await conn.query(
        `INSERT INTO items (code, name, category_id, location_id, unit_measure, stock_qty, min_stock, unit_price, condition_status, acquisition_date)
         VALUES (?, ?, ?, ?, ?, ?, 2, ?, 'baik', CURDATE())`,
        [code, proc.item_name, proc.category_id, proc.location_id, unit_measure || 'Unit', proc.quantity, proc.estimated_unit_price]
      );
      targetItemId = insertRes.insertId;
    }

    await conn.query(
      `INSERT INTO stock_movements (item_id, movement_type, quantity_change, reference_note, performed_by)
       VALUES (?, 'masuk', ?, ?, ?)`,
      [targetItemId, proc.quantity, `Penerimaan pengadaan ${proc.request_code}`, req.user.id]
    );

    await conn.query(`UPDATE procurement_requests SET status = 'received' WHERE id = ?`, [proc.id]);

    await conn.commit();
    res.json({ message: 'Barang diterima dan stok inventaris berhasil diperbarui.' });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Kode barang baru sudah digunakan. Pilih barang existing atau kode lain.' });
    }
    console.error('Receive procurement error:', err);
    res.status(500).json({ message: 'Gagal memproses penerimaan barang.' });
  } finally {
    conn.release();
  }
});

module.exports = router;
