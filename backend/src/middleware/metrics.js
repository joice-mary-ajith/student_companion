const client = require('prom-client');

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'campuspulse_http_requests_total',
  help: 'Total HTTP requests processed by CampusPulse BFF',
  labelNames: ['method', 'route', 'status'],
  registers: [register],
});

const httpRequestDurationMs = new client.Histogram({
  name: 'campuspulse_http_request_duration_ms',
  help: 'HTTP request latency in milliseconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [5, 15, 40, 100, 250, 500, 1000],
  registers: [register],
});

let totalRequests = 0;
let recentAvgMs = 18;

function metricsMiddleware(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const route = req.route?.path || req.path;
    const labels = {
      method: req.method,
      route,
      status: String(res.statusCode),
    };
    httpRequestsTotal.inc(labels);
    httpRequestDurationMs.observe(labels, duration);
    totalRequests += 1;
    recentAvgMs = Math.round(recentAvgMs * 0.8 + duration * 0.2);
  });
  next();
}

function getPulseSnapshot() {
  return {
    uptimeSeconds: Math.round(process.uptime()),
    totalRequests,
    avgLatencyMs: recentAvgMs,
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
  };
}

module.exports = { register, metricsMiddleware, getPulseSnapshot };
