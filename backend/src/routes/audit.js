const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../config/upload');

const router = express.Router();
router.use(authenticate);

// Auditee submits self-assessment and optional evidence file
router.put(
  '/responses/:responseId/self',
  authorize('auditee', 'admin'),
  upload.single('evidence'),
  async (req, res) => {
    try {
      const { self_status, self_note } = req.body;
      const { responseId } = req.params;

      const [existingRows] = await pool.query(
        `SELECT r.*, a.unit_id
         FROM audit_responses r
         JOIN audit_assignments a ON r.assignment_id = a.id
         WHERE r.id = ? LIMIT 1`,
        [responseId]
      );

      if (existingRows.length === 0) {
        return res.status(404).json({ message: 'Item instrumen tidak ditemukan.' });
      }

      const existing = existingRows[0];
      if (req.user.role === 'auditee' && existing.unit_id !== req.user.unit_id) {
        return res.status(403).json({ message: 'Anda tidak berhak mengubah jawaban unit lain.' });
      }

      const evidencePath = req.file ? `/uploads/${req.file.filename}` : existing.evidence_path;
      const evidenceName = req.file ? req.file.originalname : existing.evidence_name;

      await pool.query(
        `UPDATE audit_responses
         SET self_status = ?, self_note = ?, evidence_path = ?, evidence_name = ?
         WHERE id = ?`,
        [self_status || null, self_note || null, evidencePath, evidenceName, responseId]
      );

      await pool.query(
        `UPDATE audit_assignments SET status = 'in_progress' WHERE id = ? AND status = 'pending'`,
        [existing.assignment_id]
      );

      res.json({ message: 'Evaluasi diri berhasil disimpan.', evidence_path: evidencePath, evidence_name: evidenceName });
    } catch (err) {
      console.error('Self-assessment error:', err);
      res.status(500).json({ message: 'Gagal menyimpan evaluasi diri.' });
    }
  }
);

// Auditor reviews response, scores it, and optionally opens a Finding (PTK)
router.put('/responses/:responseId/review', authorize('auditor', 'admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { auditor_status, auditor_note, score, finding_description, due_date } = req.body;
    const { responseId } = req.params;

    const [existingRows] = await pool.query(
      `SELECT r.*, a.auditor_id, i.weight
       FROM audit_responses r
       JOIN audit_assignments a ON r.assignment_id = a.id
       JOIN instruments i ON r.instrument_id = i.id
       WHERE r.id = ? LIMIT 1`,
      [responseId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Item instrumen tidak ditemukan.' });
    }

    const existing = existingRows[0];
    if (req.user.role === 'auditor' && existing.auditor_id !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak ditugaskan untuk memeriksa item ini.' });
    }

    await conn.beginTransaction();

    const parsedScore = Math.min(Math.max(Number(score) || 0, 0), existing.weight);
    await conn.query(
      `UPDATE audit_responses SET auditor_status = ?, auditor_note = ?, score = ? WHERE id = ?`,
      [auditor_status, auditor_note || null, parsedScore, responseId]
    );

    // Automatically create or update Finding when status is observasi / minor / mayor
    if (['observasi', 'minor', 'mayor'].includes(auditor_status)) {
      const desc = (finding_description || auditor_note || '').trim();
      if (desc) {
        const [findRows] = await conn.query('SELECT id FROM findings WHERE response_id = ? LIMIT 1', [responseId]);
        if (findRows.length > 0) {
          await conn.query(
            `UPDATE findings SET category = ?, description = ?, due_date = ? WHERE id = ?`,
            [auditor_status, desc, due_date || null, findRows[0].id]
          );
        } else {
          await conn.query(
            `INSERT INTO findings (response_id, assignment_id, category, description, due_date, status)
             VALUES (?, ?, ?, ?, ?, 'open')`,
            [responseId, existing.assignment_id, auditor_status, desc, due_date || null]
          );
        }
      }
    }

    await conn.commit();
    res.json({ message: 'Penilaian auditor berhasil disimpan.' });
  } catch (err) {
    await conn.rollback();
    console.error('Review error:', err);
    res.status(500).json({ message: 'Gagal menyimpan penilaian auditor.' });
  } finally {
    conn.release();
  }
});

module.exports = router;
