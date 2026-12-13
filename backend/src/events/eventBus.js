const { Server } = require('socket.io');
const amqp = require('amqplib');
const { rabbitUrl, corsOrigin } = require('../config/env');
const { pool } = require('../db/postgres');
const { invalidateKeys } = require('../services/cache');

const EXCHANGE = 'campus.events';
const QUEUE = 'campuspulse.realtime';

let io = null;
let channel = null;
let rabbitConnected = false;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: corsOrigin, methods: ['GET', 'POST'] },
  });

  io.on('connection', (socket) => {
    const role = socket.handshake.auth?.role || 'student';
    socket.join(`role:${role}`);
    socket.on('disconnect', () => {});
  });

  return io;
}

function dispatchRealtimeEvent(eventType, payload) {
  if (!io) return;
  if (eventType === 'timetable.updated') {
    invalidateKeys('timetable:All Subjects', `timetable:${payload.code}`);
    io.emit('timetable:alert', {
      title: `Room Changed · ${payload.code} → ${payload.newRoom}`,
      message: `${payload.reason || 'Schedule update'} (${payload.requestedBy || 'Ops'})`,
      payload,
    });
  } else if (eventType === 'quiz.graded') {
    invalidateKeys('quizzes:bank');
    io.emit('quiz:unlocked', {
      title: `Quiz Mastery Updated · ${payload.code}`,
      message: `${payload.chapter}: ${payload.mastery}% mastery`,
      payload,
    });
  } else if (eventType === 'assignment.graded') {
    io.emit('assignment:graded', {
      title: `Assignment Graded · ${payload.code}`,
      message: `Score: ${payload.grade}`,
      payload,
    });
  } else if (eventType === 'doubt.escalated') {
    io.to('role:teacher').to('role:admin').emit('doubt:escalated', {
      title: `TA Escalation · ${payload.code}`,
      message: payload.title,
      payload,
    });
  }
}

async function connectRabbit(logger) {
  try {
    const conn = await amqp.connect(rabbitUrl);
    conn.on('close', () => {
      rabbitConnected = false;
      channel = null;
      logger.warn('RabbitMQ connection closed; retrying in 5s');
      setTimeout(() => connectRabbit(logger), 5000);
    });
    conn.on('error', () => {});

    channel = await conn.createChannel();
    await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
    await channel.assertQueue(QUEUE, { durable: true });
    await channel.bindQueue(QUEUE, EXCHANGE, '#');

    channel.consume(QUEUE, (msg) => {
      if (!msg) return;
      try {
        const eventType = msg.fields.routingKey;
        const payload = JSON.parse(msg.content.toString());
        dispatchRealtimeEvent(eventType, payload);
        channel.ack(msg);
      } catch {
        channel.nack(msg, false, false);
      }
    });

    rabbitConnected = true;
    logger.info('RabbitMQ event bus connected');
  } catch (err) {
    rabbitConnected = false;
    logger.warn({ err: err.message }, 'RabbitMQ not ready yet; retrying in 5s');
    setTimeout(() => connectRabbit(logger), 5000);
  }
}

async function startEventBus(logger) {
  await connectRabbit(logger);

  // Outbox CDC Poller: reads unpublished PostgreSQL outbox_events and publishes to RabbitMQ
  setInterval(async () => {
    try {
      const { rows } = await pool.query(
        `SELECT id, event_type, payload FROM outbox_events WHERE published = FALSE ORDER BY id LIMIT 20`
      );
      for (const row of rows) {
        if (channel && rabbitConnected) {
          channel.publish(
            EXCHANGE,
            row.event_type,
            Buffer.from(JSON.stringify(row.payload)),
            { persistent: true }
          );
        } else {
          dispatchRealtimeEvent(row.event_type, row.payload);
        }
        await pool.query(`UPDATE outbox_events SET published = TRUE WHERE id = $1`, [row.id]);
      }
    } catch {}
  }, 1500);
}

function isRabbitConnected() {
  return rabbitConnected;
}

module.exports = { initSocket, startEventBus, isRabbitConnected };
