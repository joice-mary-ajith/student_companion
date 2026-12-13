const express = require('express');
const { pool } = require('../db/postgres');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getOrSetCache, invalidateKeys } = require('../services/cache');

const router = express.Router();

function mapBroadcast(r) {
  return {
    id: r.id,
    code: r.code,
    newRoom: r.new_room,
    reason: r.reason,
    requestedBy: r.requested_by,
    timestamp: r.timestamp_label,
    deliveredCount: r.delivered_count,
    acknowledged: r.acknowledged,
  };
}

router.get('/', requireAuth, async (req, res) => {
  const subject = req.query.subject || 'All Subjects';
  const cacheKey = `timetable:${subject}`;

  const { data, cacheStatus } = await getOrSetCache(cacheKey, 120, async () => {
    const lecRes =
      subject !== 'All Subjects'
        ? await pool.query('SELECT * FROM lectures WHERE code = $1 ORDER BY id', [subject])
        : await pool.query('SELECT * FROM lectures ORDER BY id');
    const brRes = await pool.query('SELECT * FROM broadcasts ORDER BY created_at DESC');
    return {
      lectures: lecRes.rows,
      broadcasts: brRes.rows.map(mapBroadcast),
    };
  });

  res.setHeader('X-Cache', cacheStatus);
  return res.json(data);
});

router.post('/broadcast', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { code, newRoom, reason } = req.body || {};
  if (!code || !newRoom) {
    return res.status(400).json({ error: 'code and newRoom are required' });
  }

  const id = `br-${Date.now()}`;
  const cleanRoom = String(newRoom).trim();
  const cleanReason = String(reason || 'Schedule update').trim();

  await pool.query('BEGIN');
  try {
    const brRes = await pool.query(
      `INSERT INTO broadcasts (id, code, new_room, reason, requested_by, timestamp_label, delivered_count, acknowledged)
       VALUES ($1, $2, $3, $4, $5, 'Just now', 142, FALSE) RETURNING *`,
      [id, code, cleanRoom, cleanReason, req.user.name]
    );
    await pool.query(
      `UPDATE lectures SET room = $1, status = 'Room Changed' WHERE code = $2`,
      [cleanRoom, code]
    );
    await pool.query(
      `INSERT INTO outbox_events (event_type, payload) VALUES ($1, $2)`,
      ['timetable.updated', JSON.stringify({ id, code, newRoom: cleanRoom, reason: cleanReason, requestedBy: req.user.name })]
    );
    await pool.query('COMMIT');

    await invalidateKeys('timetable:All Subjects', `timetable:${code}`);
    const lecRes = await pool.query('SELECT * FROM lectures ORDER BY id');
    return res.status(201).json({
      broadcast: mapBroadcast(brRes.rows[0]),
      lectures: lecRes.rows,
    });
  } catch (err) {
    await pool.query('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }
});

router.post('/broadcasts/:id/ack', requireAuth, async (req, res) => {
  const brRes = await pool.query(
    `UPDATE broadcasts SET acknowledged = TRUE WHERE id = $1 RETURNING *`,
    [req.params.id]
  );
  if (brRes.rows.length === 0) return res.status(404).json({ error: 'Broadcast not found' });
  await invalidateKeys('timetable:All Subjects', `timetable:${brRes.rows[0].code}`);
  return res.json({ broadcast: mapBroadcast(brRes.rows[0]) });
});

module.exports = router;
