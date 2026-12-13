require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'campuspulse-hackathon-dev-secret',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  pgUrl:
    process.env.DATABASE_URL ||
    'postgresql://campuspulse:campuspulse_pass@localhost:5432/campuspulse',
  mongoUrl:
    process.env.MONGO_URL || 'mongodb://localhost:27017/campuspulse',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  rabbitUrl: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
};
