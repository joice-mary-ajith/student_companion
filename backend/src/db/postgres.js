const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const { pgUrl } = require('../config/env');

const pool = new Pool({ connectionString: pgUrl });

async function initPostgres() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      initials TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      roll_no TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS lectures (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      day TEXT NOT NULL,
      time TEXT NOT NULL,
      room TEXT NOT NULL,
      instructor TEXT NOT NULL,
      status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS broadcasts (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      new_room TEXT NOT NULL,
      reason TEXT NOT NULL,
      requested_by TEXT NOT NULL,
      timestamp_label TEXT NOT NULL,
      delivered_count INTEGER DEFAULT 128,
      acknowledged BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      due_label TEXT NOT NULL,
      urgency TEXT NOT NULL,
      status TEXT NOT NULL,
      submission_file TEXT,
      scan_status TEXT DEFAULT 'idle',
      grade TEXT,
      feedback TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS outbox_events (
      id SERIAL PRIMARY KEY,
      event_type TEXT NOT NULL,
      payload JSONB NOT NULL,
      published BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  const { rows: userCount } = await pool.query('SELECT COUNT(*)::int AS cnt FROM users');
  if (userCount[0].cnt === 0) {
    const hash = bcrypt.hashSync('campus2026', 8);
    await pool.query(
      `INSERT INTO users (id, name, initials, email, roll_no, role, password_hash) VALUES
       ('stu-1', 'Aarav Mehta', 'AM', 'aarav.mehta@campus.edu', 'CS24B104', 'student', $1),
       ('tch-1', 'Prof. Nair', 'PN', 'nair.cs@campus.edu', 'FAC-CS-08', 'teacher', $1),
       ('adm-1', 'Campus Admin', 'CA', 'ops.admin@campus.edu', 'OPS-01', 'admin', $1)`,
      [hash]
    );
  }

  const { rows: lecCount } = await pool.query('SELECT COUNT(*)::int AS cnt FROM lectures');
  if (lecCount[0].cnt === 0) {
    await pool.query(`
      INSERT INTO lectures (id, code, title, day, time, room, instructor, status) VALUES
      ('lec-1', 'CS-302', 'Database Systems · B+ Trees & Indexing', 'Fri, Nov 13', '09:30 AM – 10:45 AM', 'Hall D-305', 'Prof. Nair', 'Room Changed'),
      ('lec-2', 'CS-204', 'Algorithms · Dynamic Programming on Trees', 'Fri, Nov 13', '11:15 AM – 12:30 PM', 'Lab C-102', 'Dr. Kulkarni', 'On Time'),
      ('lec-3', 'MATH-214', 'Linear Algebra · Eigenvalues & Diagonalization', 'Fri, Nov 13', '02:00 PM – 03:15 PM', 'Room A-204', 'Prof. Iyer', 'On Time'),
      ('lec-4', 'EC-210', 'Digital Logic · Sequential State Machines', 'Fri, Nov 13', '03:45 PM – 05:00 PM', 'Hall B-108', 'Dr. Menon', 'Completed')
    `);
  }

  const { rows: brCount } = await pool.query('SELECT COUNT(*)::int AS cnt FROM broadcasts');
  if (brCount[0].cnt === 0) {
    await pool.query(`
      INSERT INTO broadcasts (id, code, new_room, reason, requested_by, timestamp_label, delivered_count, acknowledged) VALUES
      ('br-1', 'CS-302', 'Hall D-305', 'AV maintenance in LH-101', 'Prof. Nair', '12 mins ago', 128, FALSE)
    `);
  }

  const { rows: asgCount } = await pool.query('SELECT COUNT(*)::int AS cnt FROM assignments');
  if (asgCount[0].cnt === 0) {
    await pool.query(`
      INSERT INTO assignments (id, code, title, due_label, urgency, status, submission_file, scan_status, grade, feedback) VALUES
      ('asg-1', 'CS-302', 'Query Optimizer Cost Model', 'Due in 4h', 'error', 'pending', NULL, 'idle', NULL, ''),
      ('asg-2', 'CS-204', 'DP on Trees Problem Set #4', 'Tomorrow, 11:59 PM', 'warning', 'pending', NULL, 'idle', NULL, ''),
      ('asg-3', 'MATH-214', 'Spectral Decomposition Worksheet', 'Submitted · Nov 11', 'success', 'submitted', 'spectral_solutions.pdf', 'verified', NULL, ''),
      ('asg-4', 'EC-210', 'FSM Verilog Simulation Lab', 'Graded · 94/100', 'success', 'graded', 'fsm_lab3.zip', 'verified', '94/100', 'Clean state minimization and testbench coverage.')
    `);
  }
}

module.exports = { pool, initPostgres };
