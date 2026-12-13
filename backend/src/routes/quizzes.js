const express = require('express');
const { Topic, Question, Attempt } = require('../db/mongo');
const { pool } = require('../db/postgres');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getOrSetCache, invalidateKeys } = require('../services/cache');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const { data, cacheStatus } = await getOrSetCache('quizzes:bank', 300, async () => {
    const [topics, questions, attempts] = await Promise.all([
      Topic.find({}, '-_id -__v').lean(),
      Question.find({}, '-_id -__v').lean(),
      Attempt.find({}, '-_id -__v').sort({ createdAt: -1 }).limit(20).lean(),
    ]);
    return { topics, questions, attempts };
  });

  res.setHeader('X-Cache', cacheStatus);
  return res.json(data);
});

router.post('/attempt', requireAuth, async (req, res) => {
  const { topicId, score, total } = req.body || {};
  const target = await Topic.findOne({ id: topicId });
  if (!target || !total) {
    return res.status(400).json({ error: 'Valid topicId and total are required' });
  }

  const pct = Math.round((Number(score) / Number(total)) * 100);
  target.mastery = Math.min(100, Math.round(target.mastery * 0.5 + pct * 0.5));
  target.nextLevelUnlocked = target.mastery >= 70 || pct >= 70;
  await target.save();

  const attempt = await Attempt.create({
    id: `att-${Date.now()}`,
    code: target.code,
    chapter: target.chapter,
    score: Number(score),
    total: Number(total),
    timestamp: 'Just now',
  });

  await pool.query(
    `INSERT INTO outbox_events (event_type, payload) VALUES ($1, $2)`,
    [
      'quiz.graded',
      JSON.stringify({
        topicId: target.id,
        code: target.code,
        chapter: target.chapter,
        mastery: target.mastery,
        nextLevelUnlocked: target.nextLevelUnlocked,
      }),
    ]
  );

  await invalidateKeys('quizzes:bank');
  return res.status(201).json({
    topic: {
      id: target.id,
      code: target.code,
      chapter: target.chapter,
      mastery: target.mastery,
      nextLevelUnlocked: target.nextLevelUnlocked,
    },
    attempt: {
      id: attempt.id,
      code: attempt.code,
      chapter: attempt.chapter,
      score: attempt.score,
      total: attempt.total,
      timestamp: attempt.timestamp,
    },
  });
});

router.post('/questions', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { topicId, prompt, options, correctIndex = 0, explanation } = req.body || {};
  if (!topicId || !prompt || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: 'topicId, prompt, and options are required' });
  }

  const question = await Question.create({
    id: `q-${Date.now()}`,
    topicId,
    prompt: String(prompt).trim(),
    options: options.map((o) => String(o).trim()),
    correctIndex: Number(correctIndex),
    explanation: String(explanation || 'Added by faculty.').trim(),
  });

  await invalidateKeys('quizzes:bank');
  return res.status(201).json({ question });
});

module.exports = router;
