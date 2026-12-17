const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// List item loans / distribution requests
router.get('/', async (req, res) => {
  try {
    let whereClause = '';
    const params = [];
    if (req.user.role === 'pemohon') {
      whereClause = 'WHERE il.borrower_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await pool.query(
      `SELECT il.*,
              i.code AS item_code, i.name AS item_name, i.unit_measure, i.stock_qty AS current_stock,
              b.name AS borrower_name,
              l.code AS location_code, l.name AS location_name,
              h.name AS handler_name
       FROM item_loans il
       JOIN items i ON il.item_id = i.id
       JOIN users b ON il.borrower_id = b.id
       JOIN locations l ON il.location_id = l.id
       LEFT JOIN users h ON il.handled_by = h.id
       ${whereClause}
       ORDER BY FIELD(il.status, 'pending', 'approved', 'returned', 'rejected'), il.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error('List loans error:', err);
    res.status(500).json({ message: 'Gagal memuat data peminjaman & distribusi.' });
  }
});

// Create loan or usage request
router.post('/', async (req, res) => {
  try {
    const { item_id, location_id, quantity, request_type, purpose, borrow_date, due_date } = req.body;
    const isPemohon = req.user.role === 'pemohon';
    const targetLoc = isPemohon ? req.user.location_id : location_id || req.user.location_id;

    if (isPemohon && !req.user.location_id) {
      return res.status(400).json({ message: 'Akun pemohon belum memiliki lokasi.' });
    }
    if (
      isPemohon &&
      location_id &&
      Number(location_id) !== Number(req.user.location_id)
    ) {
      return res.status(403).json({ message: 'Pemohon hanya dapat mengajukan barang untuk lokasi akun sendiri.' });
    }

    if (!item_id || !targetLoc || !quantity || !purpose || !borrow_date) {
      return res.status(400).json({ message: 'Lengkapi seluruh data permintaan barang.' });
    }

    const type = request_type === 'pengambilan' ? 'pengambilan' : 'peminjaman';
    if (type === 'peminjaman' && !due_date) {
      return res.status(400).json({ message: 'Tanggal rencana pengembalian wajib diisi untuk peminjaman.' });
    }

    const [itemRows] = await pool.query(
      `SELECT i.stock_qty, i.name, i.condition_status, c.type AS category_type
       FROM items i
       JOIN categories c ON i.category_id = c.id
       WHERE i.id = ?
       LIMIT 1`,
      [item_id]
    );
    if (itemRows.length === 0) {
      return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    }
    if (itemRows[0].condition_status === 'dihapuskan') {
      return res.status(400).json({ message: 'Barang sudah dihapuskan dan tidak dapat dipinjam atau diambil.' });
    }
    const expectedCategoryType = type === 'pengambilan' ? 'habis_pakai' : 'aset_tetap';
    if (itemRows[0].category_type !== expectedCategoryType) {
      return res.status(400).json({
        message: type === 'pengambilan'
          ? 'Pengambilan hanya dapat dilakukan untuk barang habis pakai.'
          : 'Peminjaman hanya dapat dilakukan untuk aset tetap.',
      });
    }
    if (itemRows[0].stock_qty < Number(quantity)) {
      return res.status(400).json({ message: `Stok ${itemRows[0].name} tidak mencukupi (tersedia ${itemRows[0].stock_qty}).` });
    }

    const loanCode = `LON-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const [result] = await pool.query(
      `INSERT INTO item_loans
       (loan_code, item_id, borrower_id, location_id, quantity, request_type, purpose, borrow_date, due_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [loanCode, item_id, req.user.id, targetLoc, Math.max(Number(quantity), 1), type, purpose.trim(), borrow_date, type === 'peminjaman' ? due_date : null]
    );

    res.status(201).json({ id: result.insertId, loan_code: loanCode, message: 'Permintaan barang berhasil diajukan.' });
  } catch (err) {
    console.error('Create loan error:', err);
    res.status(500).json({ message: 'Gagal mengajukan permintaan barang.' });
  }
});

// Approve or Reject loan/distribution (Petugas / Admin)
router.patch('/:id/decision', authorize('petugas', 'admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { decision } = req.body; // 'approved' | 'rejected'
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Keputusan tidak valid.' });
    }

    const [rows] = await conn.query('SELECT * FROM item_loans WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Data permintaan tidak ditemukan.' });
    }

    const loan = rows[0];
    if (loan.status !== 'pending') {
      return res.status(400).json({ message: 'Permintaan sudah diproses sebelumnya.' });
    }

    await conn.beginTransaction();

    if (decision === 'approved') {
      const [itemRows] = await conn.query('SELECT stock_qty, name FROM items WHERE id = ? FOR UPDATE', [loan.item_id]);
      if (itemRows[0].stock_qty < loan.quantity) {
        await conn.rollback();
        return res.status(400).json({ message: `Stok ${itemRows[0].name} tidak mencukupi.` });
      }

      await conn.query('UPDATE items SET stock_qty = stock_qty - ? WHERE id = ?', [loan.quantity, loan.item_id]);

      const movType = loan.request_type === 'peminjaman' ? 'pinjam' : 'keluar';
      await conn.query(
        `INSERT INTO stock_movements (item_id, movement_type, quantity_change, reference_note, performed_by)
         VALUES (?, ?, ?, ?, ?)`,
        [loan.item_id, movType, -loan.quantity, `${loan.request_type === 'peminjaman' ? 'Dipinjam' : 'Diambil'} (${loan.loan_code})`, req.user.id]
      );
    }

    await conn.query(
      `UPDATE item_loans SET status = ?, handled_by = ? WHERE id = ?`,
      [decision, req.user.id, loan.id]
    );

    await conn.commit();
    res.json({
      message: decision === 'approved' ? 'Barang diserahkan dan stok diperbarui.' : 'Permintaan barang ditolak.',
    });
  } catch (err) {
    await conn.rollback();
    console.error('Loan decision error:', err);
    res.status(500).json({ message: 'Gagal memproses permintaan barang.' });
  } finally {
    conn.release();
  }
});

// Return borrowed asset with condition check (Petugas / Admin)
router.patch('/:id/return', authorize('petugas', 'admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { return_condition } = req.body;
    if (!['baik', 'rusak_ringan', 'rusak_berat'].includes(return_condition)) {
      return res.status(400).json({ message: 'Kondisi pengembalian tidak valid.' });
    }

    const [rows] = await conn.query('SELECT * FROM item_loans WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Data peminjaman tidak ditemukan.' });
    }

    const loan = rows[0];
    if (loan.status !== 'approved' || loan.request_type !== 'peminjaman') {
      return res.status(400).json({ message: 'Hanya peminjaman aktif yang dapat dikembalikan.' });
    }

    await conn.beginTransaction();

    await conn.query(
      `UPDATE items SET stock_qty = stock_qty + ?, condition_status = ? WHERE id = ?`,
      [loan.quantity, return_condition, loan.item_id]
    );

    await conn.query(
      `INSERT INTO stock_movements (item_id, movement_type, quantity_change, reference_note, performed_by)
       VALUES (?, 'kembali', ?, ?, ?)`,
      [loan.item_id, loan.quantity, `Pengembalian ${loan.loan_code} (Kondisi: ${return_condition})`, req.user.id]
    );

    await conn.query(
      `UPDATE item_loans SET status = 'returned', return_date = CURDATE(), return_condition = ?, handled_by = ? WHERE id = ?`,
      [return_condition, req.user.id, loan.id]
    );

    await conn.commit();
    res.json({ message: 'Pengembalian barang dicatat dan stok kembali bertambah.' });
  } catch (err) {
    await conn.rollback();
    console.error('Return loan error:', err);
    res.status(500).json({ message: 'Gagal mencatat pengembalian barang.' });
  } finally {
    conn.release();
  }
});

module.exports = router;
