const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// List assignments filtered by user role
router.get('/', async (req, res) => {
  try {
    let whereClause = '';
    const params = [];

    if (req.user.role === 'auditor') {
      whereClause = 'WHERE a.auditor_id = ?';
      params.push(req.user.id);
    } else if (req.user.role === 'auditee') {
      whereClause = 'WHERE a.unit_id = ?';
      params.push(req.user.unit_id || -1);
    }

    const [rows] = await pool.query(
      `SELECT 
         a.id, a.period_id, a.unit_id, a.auditor_id, a.status, a.created_at,
         p.name AS period_name, p.year AS period_year, p.status AS period_status,
         u.code AS unit_code, u.name AS unit_name, u.head_name AS unit_head,
         aud.name AS auditor_name, aud.email AS auditor_email,
         COUNT(r.id) AS total_instruments,
         SUM(CASE WHEN r.self_status IS NOT NULL THEN 1 ELSE 0 END) AS self_filled_count,
         SUM(CASE WHEN r.auditor_status != 'pending' THEN 1 ELSE 0 END) AS reviewed_count,
         SUM(CASE WHEN r.auditor_status = 'sesuai' THEN 1 ELSE 0 END) AS sesuai_count,
         COALESCE(SUM(r.score), 0) AS total_score,
         COALESCE(SUM(i.weight), 0) AS max_score
       FROM audit_assignments a
       JOIN audit_periods p ON a.period_id = p.id
       JOIN units u ON a.unit_id = u.id
       JOIN users aud ON a.auditor_id = aud.id
       LEFT JOIN audit_responses r ON r.assignment_id = a.id
       LEFT JOIN instruments i ON r.instrument_id = i.id
       ${whereClause}
       GROUP BY a.id
       ORDER BY p.year DESC, a.id DESC`,
      params
    );

    res.json(rows);
  } catch (err) {
    console.error('List assignments error:', err);
    res.status(500).json({ message: 'Gagal memuat daftar penugasan audit.' });
  }
});

// Admin creates assignment & initializes checklist responses for all instruments
router.post('/', authorize('admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { period_id, unit_id, auditor_id } = req.body;
    if (!period_id || !unit_id || !auditor_id) {
      return res.status(400).json({ message: 'Periode, unit, dan auditor wajib dipilih.' });
    }

    await conn.beginTransaction();

    const [assignResult] = await conn.query(
      `INSERT INTO audit_assignments (period_id, unit_id, auditor_id, status) VALUES (?, ?, ?, 'pending')`,
      [period_id, unit_id, auditor_id]
    );
    const assignmentId = assignResult.insertId;

    const [instruments] = await conn.query('SELECT id FROM instruments');
    if (instruments.length > 0) {
      const values = instruments.map((inst) => [assignmentId, inst.id]);
      await conn.query(
        'INSERT INTO audit_responses (assignment_id, instrument_id) VALUES ?',
        [values]
      );
    }

    await conn.commit();
    res.status(201).json({ id: assignmentId, message: 'Penugasan audit berhasil dibuat.' });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Unit ini sudah memiliki penugasan pada periode yang sama.' });
    }
    console.error('Create assignment error:', err);
    res.status(500).json({ message: 'Gagal membuat penugasan audit.' });
  } finally {
    conn.release();
  }
});

// Get assignment detail with full checklist responses
router.get('/:id/checklist', async (req, res) => {
  try {
    const [assignRows] = await pool.query(
      `SELECT 
         a.*, 
         p.name AS period_name, p.year AS period_year, p.start_date, p.end_date,
         u.code AS unit_code, u.name AS unit_name, u.head_name AS unit_head,
         aud.name AS auditor_name
       FROM audit_assignments a
       JOIN audit_periods p ON a.period_id = p.id
       JOIN units u ON a.unit_id = u.id
       JOIN users aud ON a.auditor_id = aud.id
       WHERE a.id = ? LIMIT 1`,
      [req.params.id]
    );

    if (assignRows.length === 0) {
      return res.status(404).json({ message: 'Penugasan audit tidak ditemukan.' });
    }

    const assignment = assignRows[0];
    if (req.user.role === 'auditor' && assignment.auditor_id !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak ditugaskan pada audit ini.' });
    }
    if (req.user.role === 'auditee' && assignment.unit_id !== req.user.unit_id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke unit ini.' });
    }

    const [responses] = await pool.query(
      `SELECT 
         r.*,
         i.code AS instrument_code, i.question, i.required_evidence, i.weight,
         s.id AS standard_id, s.code AS standard_code, s.name AS standard_name,
         f.id AS finding_id, f.category AS finding_category, f.status AS finding_status, f.description AS finding_description
       FROM audit_responses r
       JOIN instruments i ON r.instrument_id = i.id
       JOIN standards s ON i.standard_id = s.id
       LEFT JOIN findings f ON f.response_id = r.id
       WHERE r.assignment_id = ?
       ORDER BY s.code ASC, i.code ASC`,
      [req.params.id]
    );

    res.json({ assignment, responses });
  } catch (err) {
    console.error('Checklist error:', err);
    res.status(500).json({ message: 'Gagal memuat instrumen audit.' });
  }
});

// Update assignment status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'in_progress', 'submitted', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid.' });
    }
    await pool.query('UPDATE audit_assignments SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status penugasan diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui status penugasan.' });
  }
});

module.exports = router;
