const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// List all items with category & location metadata
router.get('/', async (req, res) => {
  try {
    const { category_id, condition, low_stock } = req.query;
    const conditions = [];
    const params = [];

    if (category_id) {
      conditions.push('i.category_id = ?');
      params.push(category_id);
    }
    if (condition) {
      conditions.push('i.condition_status = ?');
      params.push(condition);
    }
    if (low_stock === 'true') {
      conditions.push('i.stock_qty <= i.min_stock');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT i.*,
              c.code AS category_code, c.name AS category_name, c.type AS category_type,
              l.code AS location_code, l.name AS location_name
       FROM items i
       JOIN categories c ON i.category_id = c.id
       JOIN locations l ON i.location_id = l.id
       ${whereClause}
       ORDER BY i.code ASC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error('List items error:', err);
    res.status(500).json({ message: 'Gagal memuat katalog barang.' });
  }
});

// Create new item + initial stock movement
router.post('/', authorize('admin', 'petugas'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      code,
      name,
      category_id,
      location_id,
      unit_measure,
      stock_qty,
      min_stock,
      unit_price,
      condition_status,
      acquisition_date,
    } = req.body;

    if (!code || !name || !category_id || !location_id) {
      return res.status(400).json({ message: 'Kode, nama, kategori, dan lokasi barang wajib diisi.' });
    }

    await conn.beginTransaction();

    const qty = Math.max(Number(stock_qty) || 0, 0);
    const [result] = await conn.query(
      `INSERT INTO items
       (code, name, category_id, location_id, unit_measure, stock_qty, min_stock, unit_price, condition_status, acquisition_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code.trim().toUpperCase(),
        name.trim(),
        category_id,
        location_id,
        unit_measure?.trim() || 'Unit',
        qty,
        Math.max(Number(min_stock) || 0, 0),
        Math.max(Number(unit_price) || 0, 0),
        condition_status || 'baik',
        acquisition_date || null,
      ]
    );

    if (qty > 0) {
      await conn.query(
        `INSERT INTO stock_movements (item_id, movement_type, quantity_change, reference_note, performed_by)
         VALUES (?, 'masuk', ?, 'Registrasi awal barang ke inventaris', ?)`,
        [result.insertId, qty, req.user.id]
      );
    }

    await conn.commit();
    res.status(201).json({ id: result.insertId, message: 'Barang berhasil ditambahkan.' });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Kode barang sudah terdaftar.' });
    }
    console.error('Create item error:', err);
    res.status(500).json({ message: 'Gagal menambahkan barang.' });
  } finally {
    conn.release();
  }
});

// Get stock movement history for a specific item
router.get('/:id/movements', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.*, u.name AS performer_name
       FROM stock_movements m
       LEFT JOIN users u ON m.performed_by = u.id
       WHERE m.item_id = ?
       ORDER BY m.created_at DESC, m.id DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('Item movements error:', err);
    res.status(500).json({ message: 'Gagal memuat riwayat mutasi barang.' });
  }
});

// Adjust stock or move location/condition
router.patch('/:id', authorize('admin', 'petugas'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { location_id, condition_status, stock_delta, note } = req.body;

    const [rows] = await conn.query('SELECT * FROM items WHERE id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    }

    const item = rows[0];
    const delta = Number(stock_delta) || 0;
    const newStock = Math.max(item.stock_qty + delta, 0);

    await conn.beginTransaction();

    await conn.query(
      `UPDATE items
       SET location_id = ?, condition_status = ?, stock_qty = ?
       WHERE id = ?`,
      [location_id || item.location_id, condition_status || item.condition_status, newStock, item.id]
    );

    if (delta !== 0) {
      await conn.query(
        `INSERT INTO stock_movements (item_id, movement_type, quantity_change, reference_note, performed_by)
         VALUES (?, 'penyesuaian', ?, ?, ?)`,
        [item.id, delta, note?.trim() || 'Penyesuaian stok opname', req.user.id]
      );
    }

    await conn.commit();
    res.json({ message: 'Data barang berhasil diperbarui.' });
  } catch (err) {
    await conn.rollback();
    console.error('Update item error:', err);
    res.status(500).json({ message: 'Gagal memperbarui barang.' });
  } finally {
    conn.release();
  }
});

module.exports = router;
