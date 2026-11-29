const express = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/summary', async (_req, res) => {
  try {
    const [assetStats] = await pool.query(
      `SELECT
         COUNT(*) AS total_sku,
         COALESCE(SUM(stock_qty), 0) AS total_units,
         COALESCE(SUM(stock_qty * unit_price), 0) AS total_asset_value,
         SUM(CASE WHEN stock_qty <= min_stock AND condition_status != 'dihapuskan' THEN 1 ELSE 0 END) AS low_stock_count,
         SUM(CASE WHEN condition_status = 'baik' THEN 1 ELSE 0 END) AS good_condition_count,
         SUM(CASE WHEN condition_status IN ('rusak_ringan', 'rusak_berat') THEN 1 ELSE 0 END) AS damaged_count
       FROM items`
    );

    const [procStats] = await pool.query(
      `SELECT
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_procurements,
         SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS waiting_receipt
       FROM procurement_requests`
    );

    const [loanStats] = await pool.query(
      `SELECT
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_loans,
         SUM(CASE WHEN status = 'approved' AND request_type = 'peminjaman' THEN 1 ELSE 0 END) AS active_loans
       FROM item_loans`
    );

    const [maintStats] = await pool.query(
      `SELECT SUM(CASE WHEN status IN ('reported', 'in_repair') THEN 1 ELSE 0 END) AS open_maintenance
       FROM maintenance_logs`
    );

    const [categoryBreakdown] = await pool.query(
      `SELECT
         c.code AS category_code,
         c.name AS category_name,
         COUNT(i.id) AS item_count,
         COALESCE(SUM(i.stock_qty), 0) AS total_qty,
         COALESCE(SUM(i.stock_qty * i.unit_price), 0) AS total_value
       FROM categories c
       LEFT JOIN items i ON i.category_id = c.id AND i.condition_status != 'dihapuskan'
       GROUP BY c.id
       ORDER BY total_value DESC`
    );

    const [locationSummary] = await pool.query(
      `SELECT
         l.id AS location_id,
         l.code AS location_code,
         l.name AS location_name,
         COUNT(i.id) AS item_count,
         COALESCE(SUM(i.stock_qty), 0) AS total_qty,
         COALESCE(SUM(i.stock_qty * i.unit_price), 0) AS total_value
       FROM locations l
       LEFT JOIN items i ON i.location_id = l.id AND i.condition_status != 'dihapuskan'
       GROUP BY l.id
       ORDER BY l.code ASC`
    );

    const [lowStockItems] = await pool.query(
      `SELECT i.id, i.code, i.name, i.stock_qty, i.min_stock, i.unit_measure, l.name AS location_name
       FROM items i
       JOIN locations l ON i.location_id = l.id
       WHERE i.stock_qty <= i.min_stock AND i.condition_status != 'dihapuskan'
       ORDER BY (i.stock_qty - i.min_stock) ASC
       LIMIT 6`
    );

    const [recentMovements] = await pool.query(
      `SELECT m.*, i.code AS item_code, i.name AS item_name, u.name AS performer_name
       FROM stock_movements m
       JOIN items i ON m.item_id = i.id
       LEFT JOIN users u ON m.performed_by = u.id
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT 8`
    );

    res.json({
      assets: assetStats[0] || {},
      procurements: procStats[0] || {},
      loans: loanStats[0] || {},
      maintenance: maintStats[0] || {},
      categories: categoryBreakdown.map((c) => ({
        ...c,
        total_value: Number(c.total_value),
        total_value_millions: Number((Number(c.total_value) / 1000000).toFixed(2)),
      })),
      locations: locationSummary,
      low_stock_items: lowStockItems,
      recent_movements: recentMovements,
    });
  } catch (err) {
    console.error('Dashboard summary error:', err);
    res.status(500).json({ message: 'Gagal memuat ringkasan tata kelola barang.' });
  }
});

module.exports = router;
