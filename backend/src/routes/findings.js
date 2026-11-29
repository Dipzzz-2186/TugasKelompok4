const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../config/upload');

const router = express.Router();
router.use(authenticate);

// List findings filtered by role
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
         f.*,
         u.code AS unit_code, u.name AS unit_name,
         p.name AS period_name,
         i.code AS instrument_code, i.question AS instrument_question,
         aud.name AS auditor_name,
         ver.name AS verifier_name
       FROM findings f
       JOIN audit_assignments a ON f.assignment_id = a.id
       JOIN audit_periods p ON a.period_id = p.id
       JOIN units u ON a.unit_id = u.id
       JOIN users aud ON a.auditor_id = aud.id
       JOIN audit_responses r ON f.response_id = r.id
       JOIN instruments i ON r.instrument_id = i.id
       LEFT JOIN users ver ON f.verified_by = ver.id
       ${whereClause}
       ORDER BY FIELD(f.status, 'open', 'submitted', 'closed'), f.created_at DESC`,
      params
    );

    res.json(rows);
  } catch (err) {
    console.error('List findings error:', err);
    res.status(500).json({ message: 'Gagal memuat daftar temuan.' });
  }
});

// Auditee submits corrective follow-up
router.put(
  '/:id/follow-up',
  authorize('auditee', 'admin'),
  upload.single('evidence'),
  async (req, res) => {
    try {
      const { root_cause, corrective_plan } = req.body;
      const [rows] = await pool.query(
        `SELECT f.*, a.unit_id
         FROM findings f
         JOIN audit_assignments a ON f.assignment_id = a.id
         WHERE f.id = ? LIMIT 1`,
        [req.params.id]
      );

      if (rows.length === 0) {
        return res.status(404).json({ message: 'Temuan tidak ditemukan.' });
      }

      const finding = rows[0];
      if (req.user.role === 'auditee' && finding.unit_id !== req.user.unit_id) {
        return res.status(403).json({ message: 'Anda tidak memiliki akses ke temuan unit lain.' });
      }

      if (!root_cause || !corrective_plan) {
        return res.status(400).json({ message: 'Akar masalah dan rencana perbaikan wajib diisi.' });
      }

      const evidencePath = req.file ? `/uploads/${req.file.filename}` : finding.corrective_evidence_path;
      const evidenceName = req.file ? req.file.originalname : finding.corrective_evidence_name;

      await pool.query(
        `UPDATE findings
         SET root_cause = ?, corrective_plan = ?, corrective_evidence_path = ?, corrective_evidence_name = ?, status = 'submitted'
         WHERE id = ?`,
        [root_cause.trim(), corrective_plan.trim(), evidencePath, evidenceName, req.params.id]
      );

      res.json({ message: 'Tindak lanjut perbaikan berhasil dikirim untuk verifikasi.' });
    } catch (err) {
      console.error('Follow-up error:', err);
      res.status(500).json({ message: 'Gagal mengirim tindak lanjut.' });
    }
  }
);

// Auditor verifies follow-up (approve -> closed, reject -> open)
router.put('/:id/verify', authorize('auditor', 'admin'), async (req, res) => {
  try {
    const { action } = req.body; // 'approve' | 'reject'
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Aksi verifikasi tidak valid.' });
    }

    const [rows] = await pool.query(
      `SELECT f.*, a.auditor_id
       FROM findings f
       JOIN audit_assignments a ON f.assignment_id = a.id
       WHERE f.id = ? LIMIT 1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Temuan tidak ditemukan.' });
    }

    if (req.user.role === 'auditor' && rows[0].auditor_id !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak ditugaskan untuk memverifikasi temuan ini.' });
    }

    const newStatus = action === 'approve' ? 'closed' : 'open';
    await pool.query(
      `UPDATE findings
       SET status = ?, verified_by = ?, verified_at = ?
       WHERE id = ?`,
      [newStatus, req.user.id, action === 'approve' ? new Date() : null, req.params.id]
    );

    res.json({
      message: action === 'approve' ? 'Temuan telah diverifikasi dan ditutup (Closed).' : 'Tindak lanjut dikembalikan ke Auditee (Open).',
    });
  } catch (err) {
    console.error('Verify finding error:', err);
    res.status(500).json({ message: 'Gagal memverifikasi temuan.' });
  }
});

module.exports = router;
