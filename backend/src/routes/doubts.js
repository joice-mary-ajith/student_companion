const express = require('express');
const { Doubt } = require('../db/mongo');
const { pool } = require('../db/postgres');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const doubts = await Doubt.find({}, '-_id -__v').lean();
  return res.json({ doubts });
});

router.post('/', requireAuth, async (req, res) => {
  const { code, title, body } = req.body || {};
  if (!code || !title || !body) {
    return res.status(400).json({ error: 'code, title, and body are required' });
  }

  const doubt = await Doubt.create({
    id: `dbt-${Date.now()}`,
    code,
    title: String(title).trim(),
    body: String(body).trim(),
    author: req.user.name,
    status: 'open',
    assignedTa: null,
    createdAt: 'Just now',
    answers: [],
  });

  return res.status(201).json({ doubt });
});

router.post('/:id/answers', requireAuth, async (req, res) => {
  const doubt = await Doubt.findOne({ id: req.params.id });
  if (!doubt) return res.status(404).json({ error: 'Doubt not found' });

  const { text } = req.body || {};
  if (!text) return res.status(400).json({ error: 'text is required' });

  const isFaculty = req.user.role === 'teacher' || req.user.role === 'admin';
  const answer = {
    id: `ans-${Date.now()}`,
    author: req.user.name,
    role: req.user.role,
    verified: isFaculty,
    text: String(text).trim(),
    createdAt: 'Just now',
  };

  doubt.answers.push(answer);
  if (isFaculty) doubt.status = 'ta_verified';
  await doubt.save();

  return res.status(201).json({ doubt, answer });
});

router.post('/:id/escalate', requireAuth, async (req, res) => {
  const doubt = await Doubt.findOneAndUpdate(
    { id: req.params.id },
    { $set: { status: 'needs_ta' } },
    { new: true }
  );
  if (!doubt) return res.status(404).json({ error: 'Doubt not found' });

  await pool.query(
    `INSERT INTO outbox_events (event_type, payload) VALUES ($1, $2)`,
    ['doubt.escalated', JSON.stringify({ id: doubt.id, code: doubt.code, title: doubt.title })]
  );

  return res.json({ doubt });
});

router.post('/:id/assign-ta', requireAuth, requireRole('admin', 'teacher'), async (req, res) => {
  const taName = req.body?.taName || 'TA Ananya';
  const doubt = await Doubt.findOneAndUpdate(
    { id: req.params.id },
    { $set: { assignedTa: taName, status: 'needs_ta' } },
    { new: true }
  );
  if (!doubt) return res.status(404).json({ error: 'Doubt not found' });
  return res.json({ doubt });
});

module.exports = router;
