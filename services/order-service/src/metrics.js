// Prometheus metrics, exposed on GET /metrics
const client = require("prom-client");

const register = new client.Registry();
register.setDefaultLabels({ service: "order-service" });
client.collectDefaultMetrics({ register });

const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "How long each HTTP request took, in seconds",
  labelNames: ["method", "route", "status"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register],
});

const IGNORED = new Set(["/metrics", "/health", "/ready"]);

function measureRequests(req, res, next) {
  if (IGNORED.has(req.path)) return next();
  const stop = httpDuration.startTimer();
  res.on("finish", () => {
    // Use the route pattern (/api/menu/:id), not the real URL, to keep labels few.
    const route = req.route ? req.baseUrl + req.route.path : "unmatched";
    stop({ method: req.method, route, status: res.statusCode });
  });
  next();
}

async function metricsHandler(req, res) {
  res.set("Content-Type", register.contentType);
  res.send(await register.metrics());
}

module.exports = { measureRequests, metricsHandler };
