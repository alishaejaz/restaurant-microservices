const os = require("os");
const mongoose = require("mongoose");

const info = () => ({
  service: "order-service",
  version: process.env.APP_VERSION || "dev",
  host: os.hostname(), // the pod name, when running in Kubernetes
});

// Is the process alive?
exports.health = (req, res) => res.json({ status: "ok", ...info() });

// Can it serve traffic? Only when the database is connected.
exports.ready = (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ status: ok ? "ready" : "database not connected", ...info() });
};
