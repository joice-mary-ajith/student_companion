const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db/postgres');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password, role } = req.body || {};
  let result;

  if (email) {
    result = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1', [email]);
  }
  if ((!result || result.rows.length === 0) && role) {
    result = await pool.query('SELECT * FROM users WHERE role = $1 LIMIT 1', [role]);
  }

  const row = result?.rows?.[0];
  if (!row) {
    return res.status(401).json({ error: 'Invalid campus credentials' });
  }

  if (password && !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  const user = {
    id: row.id,
    name: row.name,
    initials: row.initials,
    email: row.email,
    rollNo: row.roll_no,
    role: row.role,
  };
  const token = signToken(user);
  return res.json({ token, user });
});

router.post('/register', async (req, res) => {
  const { name, email, rollNo, role = 'student', password = 'campus2026' } = req.body || {};
  if (!email || !name) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  if (role !== 'student') {
    return res.status(403).json({ error: 'Public registration is limited to student accounts' });
  }

  const existing = await pool.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
  if (existing.rows.length > 0) {
    return res.status(409).json({ error: 'Account already exists' });
  }

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const id = `usr-${Date.now()}`;
  const hash = bcrypt.hashSync(password, 8);

  await pool.query(
    `INSERT INTO users (id, name, initials, email, roll_no, role, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [id, name, initials, email, rollNo || 'NEW-01', role, hash]
  );

  const user = { id, name, initials, email, rollNo: rollNo || 'NEW-01', role };
  const token = signToken(user);
  return res.status(201).json({ token, user });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

module.exports = router;
