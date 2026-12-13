const express = require('express');
const { pool } = require('../db/postgres');
const { requireAuth, requireRole } = require('../middleware/auth');
const { scanUploadedFile } = require('../middleware/uploadSecurity');

const router = express.Router();

function mapAssignment(r) {
  return {
    id: r.id,
    code: r.code,
    title: r.title,
    dueLabel: r.due_label,
    urgency: r.urgency,
    status: r.status,
    submissionFile: r.submission_file,
    scanStatus: r.scan_status,
    grade: r.grade,
    feedback: r.feedback,
  };
}

router.get('/', requireAuth, async (req, res) => {
  const { subject } = req.query;
  const resDb =
    subject && subject !== 'All Subjects'
      ? await pool.query('SELECT * FROM assignments WHERE code = $1 ORDER BY created_at DESC', [subject])
      : await pool.query('SELECT * FROM assignments ORDER BY created_at DESC');
  return res.json({ assignments: resDb.rows.map(mapAssignment) });
});

router.post('/', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { code, title, dueLabel } = req.body || {};
  if (!code || !title) {
    return res.status(400).json({ error: 'code and title are required' });
  }
  const id = `asg-${Date.now()}`;
  const resDb = await pool.query(
    `INSERT INTO assignments (id, code, title, due_label, urgency, status)
     VALUES ($1, $2, $3, $4, 'warning', 'pending') RETURNING *`,
    [id, code, String(title).trim(), String(dueLabel || 'Next Monday, 11:59 PM').trim()]
  );
  return res.status(201).json({ assignment: mapAssignment(resDb.rows[0]) });
});

router.post('/:id/submit', requireAuth, scanUploadedFile, async (req, res) => {
  const resDb = await pool.query(
    `UPDATE assignments
     SET submission_file = $1, scan_status = $2, status = 'submitted', due_label = 'Submitted · Just now', urgency = 'success'
     WHERE id = $3 RETURNING *`,
    [req.body.fileName, req.scanResult.status, req.params.id]
  );
  if (resDb.rows.length === 0) return res.status(404).json({ error: 'Assignment not found' });
  return res.json({ assignment: mapAssignment(resDb.rows[0]), scanResult: req.scanResult });
});

router.post('/:id/grade', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { grade, feedback } = req.body || {};
  if (!grade) return res.status(400).json({ error: 'grade is required' });

  const cleanGrade = String(grade).trim();
  const cleanFeedback = String(feedback || 'Reviewed by faculty.').trim();

  await pool.query('BEGIN');
  try {
    const resDb = await pool.query(
      `UPDATE assignments
       SET status = 'graded', grade = $1, feedback = $2, due_label = $3, urgency = 'success'
       WHERE id = $4 RETURNING *`,
      [cleanGrade, cleanFeedback, `Graded · ${cleanGrade}`, req.params.id]
    );
    if (resDb.rows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Assignment not found' });
    }
    await pool.query(
      `INSERT INTO outbox_events (event_type, payload) VALUES ($1, $2)`,
      ['assignment.graded', JSON.stringify({ id: req.params.id, code: resDb.rows[0].code, grade: cleanGrade })]
    );
    await pool.query('COMMIT');
    return res.json({ assignment: mapAssignment(resDb.rows[0]) });
  } catch (err) {
    await pool.query('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
