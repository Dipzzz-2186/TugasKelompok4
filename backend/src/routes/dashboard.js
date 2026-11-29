const express = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/summary', async (req, res) => {
  try {
    const [unitStats] = await pool.query(
      `SELECT 
         u.id AS unit_id,
         u.code AS unit_code,
         u.name AS unit_name,
         COALESCE(SUM(r.score), 0) AS total_score,
         COALESCE(SUM(i.weight), 0) AS max_score,
         COUNT(r.id) AS total_items,
         SUM(CASE WHEN r.auditor_status = 'sesuai' THEN 1 ELSE 0 END) AS sesuai_count,
         SUM(CASE WHEN r.auditor_status IN ('observasi', 'minor', 'mayor') THEN 1 ELSE 0 END) AS temuan_count
       FROM units u
       LEFT JOIN audit_assignments a ON a.unit_id = u.id
       LEFT JOIN audit_responses r ON r.assignment_id = a.id
       LEFT JOIN instruments i ON r.instrument_id = i.id
       GROUP BY u.id
       ORDER BY u.code ASC`
    );

    const [findingStats] = await pool.query(
      `SELECT 
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS open_count,
         SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END) AS submitted_count,
         SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed_count,
         SUM(CASE WHEN category = 'mayor' THEN 1 ELSE 0 END) AS mayor_count,
         SUM(CASE WHEN category = 'minor' THEN 1 ELSE 0 END) AS minor_count,
         SUM(CASE WHEN category = 'observasi' THEN 1 ELSE 0 END) AS observasi_count
       FROM findings`
    );

    const [assignmentStats] = await pool.query(
      `SELECT 
         COUNT(*) AS total_assignments,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_assignments
       FROM audit_assignments`
    );

    const unitsFormatted = unitStats.map((u) => {
      const max = Number(u.max_score) || 0;
      const score = Number(u.total_score) || 0;
      return {
        ...u,
        total_score: score,
        max_score: max,
        compliance_rate: max > 0 ? Math.round((score / max) * 100) : 0,
      };
    });

    const totalMax = unitsFormatted.reduce((acc, u) => acc + u.max_score, 0);
    const totalScore = unitsFormatted.reduce((acc, u) => acc + u.total_score, 0);

    res.json({
      overall_compliance: totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0,
      assignments: assignmentStats[0] || { total_assignments: 0, completed_assignments: 0 },
      findings: findingStats[0] || {
        total: 0,
        open_count: 0,
        submitted_count: 0,
        closed_count: 0,
        mayor_count: 0,
        minor_count: 0,
        observasi_count: 0,
      },
      units: unitsFormatted,
    });
  } catch (err) {
    console.error('Dashboard summary error:', err);
    res.status(500).json({ message: 'Gagal memuat ringkasan dashboard.' });
  }
});

module.exports = router;
