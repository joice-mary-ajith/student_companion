const http = require('http');
const express = require('express');
const cors = require('cors');
const pino = require('pino');
const pinoHttp = require('pino-http');
const { port, corsOrigin } = require('./config/env');
const { pool, initPostgres } = require('./db/postgres');
const { mongoose, initMongo } = require('./db/mongo');
const { redis, initRedis } = require('./services/cache');
const { initSocket, startEventBus, isRabbitConnected } = require('./events/eventBus');
const { register, metricsMiddleware, getPulseSnapshot } = require('./middleware/metrics');
const { requireAuth, requireRole } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const timetableRoutes = require('./routes/timetable');
const assignmentRoutes = require('./routes/assignments');
const quizRoutes = require('./routes/quizzes');
const doubtRoutes = require('./routes/doubts');

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
const app = express();
const server = http.createServer(app);

app.use(cors({ origin: corsOrigin, exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use(metricsMiddleware);
app.use(pinoHttp({ logger }));

app.get('/metrics', async (req, res) => {
  res.setHeader('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.get('/api/v1/admin/pulse', requireAuth, requireRole('admin', 'teacher'), (req, res) => {
  res.json({
    ...getPulseSnapshot(),
    rabbitmq: isRabbitConnected() ? 'up' : 'down',
  });
});

app.get('/health', async (req, res) => {
  let pgOk = false;
  try {
    await pool.query('SELECT 1');
    pgOk = true;
  } catch {}

  const mongoOk = mongoose.connection.readyState === 1;
  let redisOk = false;
  try {
    redisOk = (await redis.ping()) === 'PONG';
  } catch {}

  res.json({
    status: pgOk && mongoOk && redisOk ? 'ok' : 'degraded',
    service: 'campuspulse-bff',
    dependencies: {
      postgres: pgOk ? 'up' : 'down',
      mongodb: mongoOk ? 'up' : 'down',
      redis: redisOk ? 'up' : 'down',
      rabbitmq: isRabbitConnected() ? 'up' : 'down',
    },
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/assignments', assignmentRoutes);
app.use('/api/v1/quizzes', quizRoutes);
app.use('/api/v1/doubts', doubtRoutes);

async function start() {
  initSocket(server);
  await initPostgres();
  logger.info('PostgreSQL connected & seeded');

  await initMongo();
  logger.info('MongoDB connected & seeded');

  await initRedis();
  logger.info('Redis connected');

  await startEventBus(logger);

  server.listen(port, () => {
    logger.info({ port }, 'CampusPulse Express BFF listening (Polyglot + Redis + Socket.IO + CDC)');
  });
}

start().catch((err) => {
  logger.error({ err }, 'Failed to start CampusPulse BFF');
  process.exit(1);
});
